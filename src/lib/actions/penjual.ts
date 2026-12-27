"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/data";
import { normalisasiWa } from "@/lib/format";
import type { HasilAksi, StatusPesanan } from "@/lib/types";
import { DAFTAR_SATUAN, bacaAngka, bacaBulat, bacaRupiah, cariMirip, namaSudahAda, rapikanNama } from "@/lib/cek";

const STATUS_VALID: StatusPesanan[] = ["diterima", "diproses", "siap", "selesai", "dibatalkan"];
const UKURAN_FOTO_MAKS = 3 * 1024 * 1024; // 3 MB

function teks(form: FormData, kunci: string) {
  return String(form.get(kunci) ?? "").trim();
}

function bilangan(form: FormData, kunci: string): number {
  const mentah = teks(form, kunci);
  if (mentah === "") return NaN;
  const bersih = mentah.includes(",") ? mentah.replace(/\./g, "").replace(",", ".") : mentah;
  return Number(bersih);
}

export async function ubahStatus(form: FormData) {
  const { supabase } = await ambilSesi();
  const id = teks(form, "id");
  const status = teks(form, "status") as StatusPesanan;
  if (!STATUS_VALID.includes(status)) return;

  const perubahan =
    status === "dibatalkan"
      ? { status, dibatalkan_oleh: "penjual", dibatalkan_pada: new Date().toISOString() }
      : { status, dibatalkan_oleh: null, dibatalkan_pada: null };
  await supabase.from("pesanan").update(perubahan).eq("id", id);
  revalidatePath("/dashboard", "layout");
}

export async function hapusPesanan(form: FormData) {
  const { supabase } = await ambilSesi();
  await supabase.from("pesanan").delete().eq("id", teks(form, "id"));
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/pesanan?pesan=terhapus");
}

async function unggahFoto(file: File | null, userId: string, supabase: Awaited<ReturnType<typeof ambilSesi>>["supabase"]) {
  if (!file || file.size === 0) return { url: null as string | null };
  if (!file.type.startsWith("image/")) return { galat: "File foto harus berupa gambar (JPG atau PNG)." };
  if (file.size > UKURAN_FOTO_MAKS) return { galat: "Ukuran foto maksimal 3 MB." };

  const ekstensi = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const jalur = `${userId}/${crypto.randomUUID()}.${ekstensi}`;
  const { error } = await supabase.storage.from("foto-produk").upload(jalur, file, { contentType: file.type });
  if (error) return { galat: "Foto gagal diunggah. Coba foto lain." };
  return { url: supabase.storage.from("foto-produk").getPublicUrl(jalur).data.publicUrl };
}

export async function simpanProduk(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase, user } = await ambilSesi();
  const id = teks(form, "id");

  const data = {
    nama: rapikanNama(teks(form, "nama")),
    deskripsi: teks(form, "deskripsi") || null,
    harga: bacaRupiah(teks(form, "harga")) ?? NaN,
    kapasitas_harian: bacaBulat(teks(form, "kapasitas_harian")) ?? NaN,
    hasil_per_adonan: bacaBulat(teks(form, "hasil_per_adonan")) ?? 1,
    biaya_lain_per_adonan: bacaRupiah(teks(form, "biaya_lain_per_adonan")) ?? 0,
    aktif: form.get("aktif") === "on",
  };

  if (data.nama.length < 2) return { ok: false, pesan: "Nama produk minimal 2 huruf." };
  if (!Number.isInteger(data.harga) || data.harga < 0 || data.harga > 100_000_000)
    return { ok: false, pesan: "Harga harus angka bulat tanpa titik, contoh 25000." };
  if (!Number.isInteger(data.kapasitas_harian) || data.kapasitas_harian < 1)
    return { ok: false, pesan: "Kapasitas harian minimal 1." };
  if (!Number.isInteger(data.hasil_per_adonan) || data.hasil_per_adonan < 1)
    return { ok: false, pesan: "Hasil per adonan minimal 1." };
  if (!Number.isInteger(data.biaya_lain_per_adonan) || data.biaya_lain_per_adonan < 0)
    return { ok: false, pesan: "Biaya lain harus angka bulat, contoh 20000." };

  const foto = await unggahFoto(form.get("foto") as File | null, user.id, supabase);
  if ("galat" in foto) return { ok: false, pesan: foto.galat! };
  const isian = foto.url ? { ...data, foto_url: foto.url } : data;

  const { data: tersimpan, error } = id
    ? await supabase.from("produk").update(isian).eq("id", id).select("id").single()
    : await supabase.from("produk").insert(isian).select("id").single();

  if (error || !tersimpan) return { ok: false, pesan: "Produk gagal disimpan." };

  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/produk/${tersimpan.id}?pesan=tersimpan`);
}

export async function hapusProduk(form: FormData) {
  const { supabase } = await ambilSesi();
  await supabase.from("produk").delete().eq("id", teks(form, "id"));
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/produk?pesan=terhapus");
}

export async function simpanTakaran(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase } = await ambilSesi();
  const produkId = teks(form, "produk_id");
  const bahanIds = form.getAll("bahan_id").map(String);

  const baris: { produk_id: string; bahan_id: string; jumlah_per_adonan: number }[] = [];
  for (const bahanId of bahanIds) {
    const nilai = bacaAngka(teks(form, `jumlah_${bahanId}`));
    if (nilai === null || nilai === 0) continue;
    if (Number.isNaN(nilai)) return { ok: false, pesan: "Ada takaran yang bukan angka. Contoh yang benar: 1,5 atau 10." };
    if (nilai > 100_000) return { ok: false, pesan: "Ada takaran yang terlalu besar. Periksa lagi angka nolnya." };
    baris.push({ produk_id: produkId, bahan_id: bahanId, jumlah_per_adonan: nilai });
  }

  const { error: galatHapus } = await supabase.from("takaran").delete().eq("produk_id", produkId);
  if (galatHapus) return { ok: false, pesan: "Takaran gagal disimpan." };
  if (baris.length > 0) {
    const { error } = await supabase.from("takaran").insert(baris);
    if (error) return { ok: false, pesan: "Takaran gagal disimpan." };
  }

  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/produk?pesan=${baris.length ? "takaran" : "takaran-kosong"}`);
}


export async function simpanBahan(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase } = await ambilSesi();
  const id = teks(form, "id");
  const harga = bacaRupiah(teks(form, "harga_per_satuan"));
  const stok = bacaAngka(teks(form, "stok"));
  const data = {
    nama: rapikanNama(teks(form, "nama")),
    satuan: teks(form, "satuan"),
    harga_per_satuan: harga ?? NaN,
    stok: stok ?? 0,
  };

  if (data.nama.length < 2) return { ok: false, pesan: "Nama bahan minimal 2 huruf." };
  if (!(DAFTAR_SATUAN as readonly string[]).includes(data.satuan)) return { ok: false, pesan: "Pilih satuan dari daftar." };
  if (Number.isNaN(data.harga_per_satuan) || data.harga_per_satuan < 0 || data.harga_per_satuan > 100_000_000)
    return { ok: false, pesan: "Harga per satuan harus angka, contoh 14000." };
  if (Number.isNaN(data.stok) || data.stok < 0) return { ok: false, pesan: "Stok harus angka, contoh 2,5." };

  const { data: lain } = await supabase.from("bahan").select("id, nama");
  const namaLain = (lain ?? []).filter((b) => b.id !== id).map((b) => b.nama as string);
  if (namaSudahAda(data.nama, namaLain)) return { ok: false, pesan: `Bahan "${data.nama}" sudah ada.` };
  const mirip = cariMirip(data.nama, namaLain);
  if (mirip && form.get("yakin_beda") !== "on") {
    return { ok: false, pesan: `"${data.nama}" mirip dengan "${mirip}" yang sudah ada. Salah ketik? Bila memang bahan berbeda, centang "Ya, ini bahan berbeda".` };
  }

  const { error } = id
    ? await supabase.from("bahan").update(data).eq("id", id)
    : await supabase.from("bahan").insert(data);

  if (error) {
    if (error.code === "23505") return { ok: false, pesan: `Bahan "${data.nama}" sudah ada.` };
    return { ok: false, pesan: "Bahan gagal disimpan." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, pesan: id ? "Bahan diperbarui." : `Bahan "${data.nama}" ditambahkan.` };
}

export async function hapusBahan(form: FormData) {
  const { supabase } = await ambilSesi();
  await supabase.from("bahan").delete().eq("id", teks(form, "id"));
  revalidatePath("/dashboard", "layout");
}

export async function tambahStokDariBelanja(form: FormData) {
  const { supabase } = await ambilSesi();
  const ids = form.getAll("bahan_id").map(String);
  for (const id of ids) {
    const beli = bilangan(form, `beli_${id}`);
    if (Number.isNaN(beli) || beli <= 0) continue;
    const { data } = await supabase.from("bahan").select("stok").eq("id", id).single();
    if (data) await supabase.from("bahan").update({ stok: Number(data.stok) + beli }).eq("id", id);
  }
  revalidatePath("/dashboard", "layout");
}

export async function simpanToko(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase, user } = await ambilSesi();
  const nama = teks(form, "nama");
  const noWa = normalisasiWa(teks(form, "no_wa"));
  const slug = teks(form, "slug").toLowerCase();
  const alamat = teks(form, "alamat") || null;

  if (nama.length < 2) return { ok: false, pesan: "Nama toko minimal 2 huruf." };
  if (!noWa) return { ok: false, pesan: "Nomor WhatsApp belum benar. Contoh: 081234567890" };
  if (!/^[a-z0-9-]{3,40}$/.test(slug))
    return { ok: false, pesan: "Alamat link hanya boleh huruf kecil, angka, dan tanda minus (3-40 karakter)." };

  const { error } = await supabase.from("toko").update({ nama, no_wa: noWa, slug, alamat }).eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { ok: false, pesan: "Alamat link itu sudah dipakai toko lain." };
    return { ok: false, pesan: "Pengaturan gagal disimpan." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, pesan: "Pengaturan toko tersimpan." };
}

