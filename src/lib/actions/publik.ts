"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalisasiWa, pesanGalat } from "@/lib/format";
import type { HasilAksi } from "@/lib/types";

export async function cekKuota(slug: string, tanggal: string): Promise<Record<string, number>> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return {};
  const supabase = await createClient();
  const { data } = await supabase.rpc("sisa_kuota", { p_slug: slug, p_tanggal: tanggal });
  const hasil: Record<string, number> = {};
  for (const baris of (data ?? []) as { produk_id: string; sisa: number }[]) hasil[baris.produk_id] = baris.sisa;
  return hasil;
}

export async function buatPesanan(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const slug = String(form.get("slug") ?? "");
  const nama = String(form.get("nama") ?? "").trim();
  const noWa = normalisasiWa(String(form.get("no_wa") ?? ""));
  const tanggal = String(form.get("tanggal") ?? "");
  const metode = form.get("metode") === "antar" ? "antar" : "ambil";
  const alamat = String(form.get("alamat") ?? "").trim();
  const catatan = String(form.get("catatan") ?? "").trim();

  let item: { produk_id: string; qty: number }[] = [];
  try {
    item = JSON.parse(String(form.get("item") ?? "[]"));
  } catch {
    return { ok: false, pesan: "Data keranjang rusak. Muat ulang halaman." };
  }
  item = item.filter((i) => typeof i.produk_id === "string" && Number.isInteger(i.qty) && i.qty > 0);

  if (item.length === 0) return { ok: false, pesan: "Pilih minimal satu produk dulu." };
  if (!tanggal) return { ok: false, pesan: "Pilih tanggal ambil atau kirim." };
  if (nama.length < 2) return { ok: false, pesan: "Nama pemesan wajib diisi." };
  if (!noWa) return { ok: false, pesan: "Nomor WhatsApp belum benar. Contoh: 081234567890" };
  if (metode === "antar" && !alamat) return { ok: false, pesan: "Alamat wajib diisi untuk pesanan yang diantar." };

  const supabase = await createClient();
  const { data: kode, error } = await supabase.rpc("buat_pesanan", {
    p_slug: slug,
    p_nama: nama,
    p_no_wa: noWa,
    p_tanggal: tanggal,
    p_metode: metode,
    p_alamat: alamat,
    p_catatan: catatan,
    p_items: item,
  });

  if (error || !kode) return { ok: false, pesan: pesanGalat(error?.message) };
  redirect(`/lacak/${kode}?baru=1`);
}

export async function cariPesanan(form: FormData) {
  const kode = String(form.get("kode") ?? "").trim().toUpperCase();
  if (!kode) redirect("/lacak");
  redirect(`/lacak/${encodeURIComponent(kode)}`);
}

export async function batalkanPesanan(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const kode = String(form.get("kode") ?? "");
  const digit = String(form.get("digit") ?? "").replace(/\D/g, "");
  const alasan = String(form.get("alasan") ?? "").trim();
  if (digit.length !== 4) return { ok: false, pesan: "Masukkan 4 digit terakhir nomor WhatsApp yang dipakai saat memesan." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("batalkan_pesanan", { p_kode: kode, p_digit: digit, p_alasan: alasan });
  if (error || !data) return { ok: false, pesan: "Terjadi kesalahan. Coba lagi sebentar." };

  const hasil = data as { ok: boolean; galat?: string; sisa_percobaan?: number };
  if (!hasil.ok) {
    const pesan: Record<string, string> = {
      PESANAN_TIDAK_DITEMUKAN: "Pesanan tidak ditemukan.",
      SUDAH_DIBATALKAN: "Pesanan ini sudah dibatalkan.",
      TERKUNCI: "Terlalu banyak percobaan salah. Silakan hubungi penjual lewat WhatsApp untuk membatalkan.",
      TIDAK_BISA_DIBATALKAN: "Pesanan sudah diproses atau sudah hari-H, jadi tidak bisa dibatalkan sendiri. Silakan hubungi penjual.",
      VERIFIKASI_GAGAL: `4 digit nomor WhatsApp tidak cocok. Sisa percobaan: ${hasil.sisa_percobaan ?? 0}.`,
    };
    return { ok: false, pesan: pesan[hasil.galat ?? ""] ?? "Pesanan tidak bisa dibatalkan." };
  }
  redirect(`/lacak/${encodeURIComponent(kode)}?batal=1`);
}
