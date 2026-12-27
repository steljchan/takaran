import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ChevronLeft, ChevronRight, CalendarCheck, CalendarX } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { simpanStatusTanggal } from "@/lib/actions/jadwal";
import { Kartu, Kosong, Notif, TombolTautan } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { hariIni, hariIso, NAMA_HARI, tambahHari, tanggalPanjang, tanggalPendek } from "@/lib/format";
import type { MenuTanggal, Produk } from "@/lib/types";
import { FormMenuTanggal, type BarisMenu } from "./FormMenuTanggal";

export const metadata: Metadata = { title: "Atur tanggal jualan" };

export default async function HalamanTanggal({
  params,
  searchParams,
}: {
  params: Promise<{ tanggal: string }>;
  searchParams: Promise<{ pesan?: string }>;
}) {
  const { tanggal } = await params;
  const { pesan } = await searchParams;
  const h = hariIni();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tanggal < h || tanggal > tambahHari(h, 90)) notFound();

  const { supabase, toko } = await ambilSesi();
  const [{ data: khusus }, { data: produk }, { data: menu }, { data: pesanan }] = await Promise.all([
    supabase.from("jadwal_khusus").select("buka").eq("tanggal", tanggal).maybeSingle(),
    supabase.from("produk").select("id, nama, foto_url, kapasitas_harian, aktif").eq("aktif", true).order("nama"),
    supabase.from("menu_tanggal").select("produk_id, tanggal, dijual, kuota").eq("tanggal", tanggal),
    supabase
      .from("pesanan")
      .select("id, pesanan_item(produk_id, qty)")
      .eq("tanggal_kirim", tanggal)
      .neq("status", "dibatalkan"),
  ]);

  const rutin = (toko.hari_buka ?? []).includes(hariIso(tanggal));
  const buka = khusus ? Boolean(khusus.buka) : rutin;
  const peta = new Map(((menu ?? []) as MenuTanggal[]).map((m) => [m.produk_id, m]));
  const terpakai = new Map<string, number>();
  for (const p of pesanan ?? []) for (const i of (p.pesanan_item ?? []) as { produk_id: string | null; qty: number }[]) {
    if (i.produk_id) terpakai.set(i.produk_id, (terpakai.get(i.produk_id) ?? 0) + i.qty);
  }

  const baris: BarisMenu[] = ((produk ?? []) as Pick<Produk, "id" | "nama" | "foto_url" | "kapasitas_harian">[]).map((p) => {
    const m = peta.get(p.id);
    return {
      id: p.id,
      nama: p.nama,
      foto_url: p.foto_url,
      kuotaBiasa: p.kapasitas_harian,
      dijual: m ? m.dijual : true,
      kuota: m?.kuota ?? null,
      terpakai: terpakai.get(p.id) ?? 0,
    };
  });

  const sebelum = tanggal > h ? tambahHari(tanggal, -1) : null;
  const sesudah = tanggal < tambahHari(h, 90) ? tambahHari(tanggal, 1) : null;
  const jumlahPesanan = (pesanan ?? []).length;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/dashboard/jadwal" className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-coklat-700">
        <ArrowLeft className="h-5 w-5" aria-hidden /> Kembali ke kalender
      </Link>

      <div className="flex items-center justify-between gap-2">
        {sebelum ? (
          <Link href={`/dashboard/jadwal/${sebelum}`} aria-label={`Ke ${tanggalPanjang(sebelum)}`} className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-coklat-200 bg-white">
            <ChevronLeft className="h-5 w-5" />
          </Link>
        ) : <span className="w-12" />}
        <div className="text-center">
          <h1 className="text-2xl font-extrabold leading-tight">{tanggalPanjang(tanggal)}</h1>
          <p className="text-sm text-stone-500">
            {tanggal === h ? "Hari ini · " : tanggal === tambahHari(h, 1) ? "Besok · " : ""}
            {jumlahPesanan} pesanan masuk
          </p>
        </div>
        {sesudah ? (
          <Link href={`/dashboard/jadwal/${sesudah}`} aria-label={`Ke ${tanggalPanjang(sesudah)}`} className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-coklat-200 bg-white">
            <ChevronRight className="h-5 w-5" />
          </Link>
        ) : <span className="w-12" />}
      </div>

      {pesan === "buka" && <Notif ok>Tanggal ini sekarang buka.</Notif>}
      {pesan === "libur" && <Notif ok>Tanggal ini sekarang libur. Pelanggan tidak bisa memilihnya.</Notif>}

      <Kartu>
        <h2 className="text-xl font-extrabold">Status tanggal</h2>
        <p className="mb-4 mt-1 text-base text-stone-600">
          Jadwal rutin hari {NAMA_HARI[hariIso(tanggal) - 1]}: <strong>{rutin ? "buka" : "libur"}</strong>.
        </p>
        <form action={simpanStatusTanggal} className="grid grid-cols-2 gap-3">
          <input type="hidden" name="tanggal" value={tanggal} />
          <TombolKirim
            name="buka"
            value="1"
            varian={buka ? "coklat" : "garis"}
            teksProses="Menyimpan..."
            aria-pressed={buka}
          >
            <CalendarCheck className="h-5 w-5" aria-hidden /> Buka
          </TombolKirim>
          <TombolKirim
            name="buka"
            value="0"
            varian={!buka ? "utama" : "garis"}
            teksProses="Menyimpan..."
            aria-pressed={!buka}
          >
            <CalendarX className="h-5 w-5" aria-hidden /> Libur
          </TombolKirim>
        </form>
        {!buka && jumlahPesanan > 0 && (
          <p className="mt-3 text-sm text-stone-600">Ada {jumlahPesanan} pesanan pada tanggal ini. Pesanan itu tetap ada dan tetap perlu diproses.</p>
        )}
      </Kartu>

      {buka && (
        <Kartu>
          <h2 className="text-xl font-extrabold">Menu &amp; kuota tanggal ini</h2>
          <p className="mb-4 mt-1 text-base text-stone-600">Pilih menu yang dijual dan atur kuotanya khusus untuk tanggal ini.</p>
          {baris.length === 0 ? (
            <Kosong
              judul="Belum ada produk aktif"
              keterangan="Tambahkan produk dulu, lalu atur menu tanggal ini."
              aksi={<TombolTautan href="/dashboard/produk/baru" varian="coklat">Tambah produk</TombolTautan>}
            />
          ) : (
            <FormMenuTanggal key={tanggal} tanggal={tanggal} menu={baris} />
          )}
        </Kartu>
      )}
    </div>
  );
}
