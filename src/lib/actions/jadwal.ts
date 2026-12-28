"use server";

import { revalidatePath } from "next/cache";
import { ambilSesi } from "@/lib/data";
import { hariIni, tambahHari, hariIso } from "@/lib/format";
import { bacaBulat } from "@/lib/cek";
import { redirect } from "next/navigation";
import type { HasilAksi } from "@/lib/types";

/** Simpan hari jualan rutin per minggu (1 = Senin ... 7 = Minggu). */
export async function simpanHariBuka(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase, user } = await ambilSesi();
  const hari = [...new Set(form.getAll("hari").map(Number))].filter((h) => Number.isInteger(h) && h >= 1 && h <= 7).sort();

  const { error } = await supabase.from("toko").update({ hari_buka: hari }).eq("id", user.id);
  if (error) return { ok: false, pesan: "Hari jualan gagal disimpan." };

  revalidatePath("/dashboard", "layout");
  return {
    ok: true,
    pesan: hari.length
      ? "Hari jualan rutin tersimpan."
      : "Tidak ada hari rutin. Pilih tanggal jualan di kalender di bawah.",
  };
}

/**
 * Atur satu tanggal di kalender.
 * buka = true/false -> simpan sebagai pengecualian; buka = null -> kembali ikut jadwal rutin.
 */
export async function aturTanggal(tanggal: string, buka: boolean | null): Promise<{ ok: boolean }> {
  const { supabase, user } = await ambilSesi();
  const hari = hariIni();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tanggal < hari || tanggal > tambahHari(hari, 90)) return { ok: false };

  const { error } =
    buka === null
      ? await supabase.from("jadwal_khusus").delete().eq("owner_id", user.id).eq("tanggal", tanggal)
      : await supabase.from("jadwal_khusus").upsert({ owner_id: user.id, tanggal, buka });

  revalidatePath("/dashboard", "layout");
  return { ok: !error };
}

function tanggalValid(t: string) {
  const h = hariIni();
  return /^\d{4}-\d{2}-\d{2}$/.test(t) && t >= h && t <= tambahHari(h, 90);
}

/** Buka atau liburkan satu tanggal dari halaman detail tanggal. */
export async function simpanStatusTanggal(form: FormData) {
  const { toko } = await ambilSesi();
  const tanggal = String(form.get("tanggal") ?? "");
  const buka = form.get("buka") === "1";
  if (!tanggalValid(tanggal)) return;
  const rutin = (toko.hari_buka ?? []).includes(hariIso(tanggal));
  await aturTanggal(tanggal, buka === rutin ? null : buka);
  redirect(`/dashboard/jadwal/${tanggal}?pesan=${buka ? "buka" : "libur"}`);
}

/** Simpan menu yang dijual dan kuota khusus untuk satu tanggal. */
export async function simpanMenuTanggal(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase, user } = await ambilSesi();
  const tanggal = String(form.get("tanggal") ?? "");
  if (!tanggalValid(tanggal)) return { ok: false, pesan: "Tanggal tidak valid." };

  const ids = form.getAll("produk_id").map(String);
  const hapus: string[] = [];
  const simpan: { owner_id: string; produk_id: string; tanggal: string; dijual: boolean; kuota: number | null }[] = [];

  for (const id of ids) {
    const dijual = form.get(`dijual_${id}`) === "on";
    const kuota = bacaBulat(String(form.get(`kuota_${id}`) ?? ""));
    if (Number.isNaN(kuota)) return { ok: false, pesan: "Kuota harus angka bulat, contoh 30. Kosongkan bila ikut kuota biasa." };
    if (dijual && kuota === null) hapus.push(id); // ikut pengaturan biasa
    else simpan.push({ owner_id: user.id, produk_id: id, tanggal, dijual, kuota: dijual ? kuota : null });
  }

  if (hapus.length) {
    const { error } = await supabase.from("menu_tanggal").delete().eq("tanggal", tanggal).in("produk_id", hapus);
    if (error) return { ok: false, pesan: "Menu gagal disimpan." };
  }
  if (simpan.length) {
    const { error } = await supabase.from("menu_tanggal").upsert(simpan);
    if (error) return { ok: false, pesan: "Menu gagal disimpan." };
  }

  revalidatePath("/dashboard", "layout");
  const jumlah = ids.length - simpan.filter((s) => !s.dijual).length;
  return { ok: true, pesan: `Menu tersimpan: ${jumlah} menu dijual pada tanggal ini.` };
}

/** Simpan batas waktu pemesanan: H-batas_hari pukul batas_jam (WIB). */
export async function simpanBatasPesan(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { supabase, user } = await ambilSesi();
  const hari = Number(form.get("batas_hari"));
  const jamTeks = String(form.get("batas_jam") ?? "").trim();
  if (!Number.isInteger(hari) || hari < 0 || hari > 7) return { ok: false, pesan: "Pilih batas hari yang tersedia." };
  if (jamTeks && !/^([01]\d|2[0-3]):[0-5]\d$/.test(jamTeks)) return { ok: false, pesan: "Jam tutup belum benar. Contoh: 20:00" };

  const { error } = await supabase
    .from("toko")
    .update({ batas_hari: hari, batas_jam: jamTeks || null })
    .eq("id", user.id);
  if (error) return { ok: false, pesan: "Batas pemesanan gagal disimpan." };

  revalidatePath("/dashboard", "layout");
  return { ok: true, pesan: "Batas pemesanan tersimpan." };
}
