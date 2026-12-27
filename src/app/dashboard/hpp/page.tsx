import Link from "next/link";
import type { Metadata } from "next";
import { ambilSesi } from "@/lib/data";
import { JudulHalaman, Kartu, Kosong } from "@/components/ui";
import { rupiah } from "@/lib/format";
import type { HppProduk } from "@/lib/types";

export const metadata: Metadata = { title: "HPP & untung" };

function warnaMargin(m: number) {
  if (m < 15) return "bg-red-100 text-red-800";
  if (m < 30) return "bg-amber-100 text-amber-900";
  return "bg-emerald-100 text-emerald-900";
}

export default async function HalamanHpp() {
  const { supabase } = await ambilSesi();
  const { data } = await supabase.rpc("hpp_produk");
  const daftar = (data ?? []) as HppProduk[];

  return (
    <div>
      <JudulHalaman
        judul="HPP & untung per porsi"
        keterangan="Dihitung dari takaran bahan utama, harga bahan, dan biaya lain per adonan. Ubah harga bahan, angka di sini ikut berubah."
      />
      {daftar.length === 0 ? (
        <Kosong judul="Belum ada produk" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {daftar.map((h) => {
            const lengkap = h.jumlah_bahan > 0 || h.biaya_lain_per_adonan > 0;
            return (
              <Kartu key={h.produk_id}>
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/dashboard/produk/${h.produk_id}`} className="text-lg font-bold underline-offset-4 hover:underline">{h.nama}</Link>
                  {lengkap && <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${warnaMargin(Number(h.margin_persen))}`}>{Number(h.margin_persen).toLocaleString("id-ID")}%</span>}
                </div>
                {lengkap ? (
                  <>
                    <dl className="mt-4 divide-y divide-coklat-100 overflow-hidden rounded-xl border border-coklat-100 text-base">
                      <div className="flex items-center justify-between gap-3 px-4 py-2.5"><dt className="text-stone-600">Harga jual</dt><dd className="font-bold">{rupiah(h.harga)}</dd></div>
                      <div className="flex items-center justify-between gap-3 px-4 py-2.5"><dt className="text-stone-600">HPP per porsi</dt><dd className="font-bold">{rupiah(h.hpp_per_porsi)}</dd></div>
                      <div className="flex items-center justify-between gap-3 bg-tinta px-4 py-3 text-white"><dt className="font-semibold text-coklat-200">Untung per porsi</dt><dd className="text-lg font-extrabold">{rupiah(h.untung_per_porsi)}</dd></div>
                    </dl>
                    <p className="mt-3 text-sm text-stone-600">
                      1 adonan = {h.hasil_per_adonan} porsi &middot; bahan utama {rupiah(h.biaya_bahan_per_adonan)} + biaya lain {rupiah(h.biaya_lain_per_adonan)}
                    </p>
                    {Number(h.untung_per_porsi) < 0 && (
                      <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">Harga jual di bawah HPP. Pertimbangkan menaikkan harga.</p>
                    )}
                  </>
                ) : (
                  <p className="mt-3 text-base text-stone-600">
                    Isi takaran bahan utama atau biaya lain per adonan untuk melihat HPP.{" "}
                    <Link href={`/dashboard/produk/${h.produk_id}`} className="font-semibold text-coklat-700 underline underline-offset-4">Atur</Link>
                  </p>
                )}
              </Kartu>
            );
          })}
        </div>
      )}
      <p className="mt-6 text-sm text-stone-500">Warna margin: merah di bawah 15%, kuning 15-30%, hijau di atas 30%.</p>
    </div>
  );
}
