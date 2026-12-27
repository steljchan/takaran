import Link from "next/link";
import type { Metadata } from "next";
import { ShoppingBasket } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { JudulHalaman, Kosong, TombolTautan } from "@/components/ui";
import { PilihRentang, bacaRentang } from "@/components/dashboard/PilihRentang";
import { hariIni, tambahHari, tanggalPanjang } from "@/lib/format";
import type { RekapProduksi } from "@/lib/types";

export const metadata: Metadata = { title: "Produksi" };

export default async function HalamanProduksi({ searchParams }: { searchParams: Promise<{ mulai?: string; selesai?: string }> }) {
  const { supabase } = await ambilSesi();
  const h = hariIni();
  const { mulai, selesai } = bacaRentang(await searchParams, h, tambahHari(h, 6));

  const { data } = await supabase.rpc("rekap_produksi", { p_mulai: mulai, p_selesai: selesai });
  const rekap = (data ?? []) as RekapProduksi[];

  const perHari = new Map<string, RekapProduksi[]>();
  for (const r of rekap) perHari.set(r.tanggal, [...(perHari.get(r.tanggal) ?? []), r]);

  return (
    <div>
      <JudulHalaman
        judul="Kalender produksi"
        keterangan="Berapa porsi dan berapa adonan yang perlu dibuat setiap hari."
        aksi={
          <TombolTautan href={`/dashboard/belanja?mulai=${mulai}&selesai=${selesai}`} varian="coklat">
            <ShoppingBasket className="h-5 w-5" aria-hidden /> Lihat daftar belanja
          </TombolTautan>
        }
      />
      <PilihRentang dasar="/dashboard/produksi" mulai={mulai} selesai={selesai} />

      {perHari.size === 0 ? (
        <Kosong judul="Tidak ada produksi" keterangan="Belum ada pesanan aktif pada rentang tanggal ini." />
      ) : (
        <div className="space-y-4">
          {[...perHari.entries()].map(([tanggal, baris]) => {
            const totalPorsi = baris.reduce((s, r) => s + r.total_porsi, 0);
            return (
              <section key={tanggal} className="overflow-hidden rounded-2xl border border-coklat-100 bg-white shadow-kartu">
                <header className="flex flex-wrap items-center justify-between gap-2 bg-tinta px-4 py-3 text-white sm:px-5">
                  <h2 className="text-lg font-extrabold">
                    {tanggalPanjang(tanggal)}
                    {tanggal === h && <span className="ml-2 rounded-full bg-coklat-500 px-2 py-0.5 text-xs">Hari ini</span>}
                  </h2>
                  <Link href={`/dashboard/pesanan?status=semua&tanggal=${tanggal}`} className="text-sm font-semibold text-coklat-200 underline underline-offset-4">
                    {totalPorsi} porsi &middot; lihat pesanan
                  </Link>
                </header>
                <ul className="divide-y divide-coklat-100">
                  {baris.map((r) => {
                    const persen = Math.min(100, Math.round((r.total_porsi / r.kapasitas_harian) * 100));
                    return (
                      <li key={r.produk_id} className="grid grid-cols-1 gap-2 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
                        <div>
                          <p className="text-base font-bold">{r.nama_produk}</p>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="h-3 flex-1 overflow-hidden rounded-full bg-coklat-100" aria-hidden>
                              <div
                                className={`h-full rounded-full ${persen >= 100 ? "bg-red-600" : persen >= 80 ? "bg-amber-500" : "bg-coklat-600"}`}
                                style={{ width: `${persen}%` }}
                              />
                            </div>
                            <span className="w-28 text-right text-sm font-semibold text-stone-600">
                              {r.total_porsi}/{r.kapasitas_harian} kuota
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2 sm:justify-end">
                          <span className="rounded-xl bg-coklat-50 px-3 py-2 text-center">
                            <span className="block text-xl font-extrabold">{r.total_porsi}</span>
                            <span className="block text-xs font-semibold text-stone-500">porsi</span>
                          </span>
                          <span className="rounded-xl bg-coklat-700 px-3 py-2 text-center text-white">
                            <span className="block text-xl font-extrabold">{r.jumlah_adonan}</span>
                            <span className="block text-xs font-semibold text-coklat-100">adonan &times;{r.hasil_per_adonan}</span>
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
