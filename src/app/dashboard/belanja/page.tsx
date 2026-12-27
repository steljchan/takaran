import Link from "next/link";
import type { Metadata } from "next";
import { MessageCircle, AlertTriangle, PackagePlus } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { tambahStokDariBelanja } from "@/lib/actions/penjual";
import { JudulHalaman, Kartu, Kosong, TombolTautan, gayaTombol } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { PilihRentang, bacaRentang } from "@/components/dashboard/PilihRentang";
import { angka, hariIni, rupiah, tambahHari, tanggalPendek } from "@/lib/format";
import type { RekapBahan, RekapProduksi } from "@/lib/types";
import { TombolCetak } from "./TombolCetak";

export const metadata: Metadata = { title: "Daftar belanja" };

export default async function HalamanBelanja({ searchParams }: { searchParams: Promise<{ mulai?: string; selesai?: string }> }) {
  const { supabase, toko } = await ambilSesi();
  const besok = tambahHari(hariIni(), 1);
  const { mulai, selesai } = bacaRentang(await searchParams, besok, besok);

  const [{ data: bahanData }, { data: produksiData }, { data: takaranData }, { count: jumlahBahan }] = await Promise.all([
    supabase.rpc("rekap_bahan", { p_mulai: mulai, p_selesai: selesai }),
    supabase.rpc("rekap_produksi", { p_mulai: mulai, p_selesai: selesai }),
    supabase.from("takaran").select("produk_id"),
    supabase.from("bahan").select("id", { count: "exact", head: true }),
  ]);

  const rekap = (bahanData ?? []) as RekapBahan[];
  const produksi = (produksiData ?? []) as RekapProduksi[];
  const punyaTakaran = new Set((takaranData ?? []).map((t) => t.produk_id));

  // Gabungkan adonan per produk untuk seluruh rentang.
  const adonan = new Map<string, { nama: string; porsi: number; adonan: number; takaran: boolean }>();
  for (const r of produksi) {
    const lama = adonan.get(r.produk_id) ?? { nama: r.nama_produk, porsi: 0, adonan: 0, takaran: punyaTakaran.has(r.produk_id) };
    adonan.set(r.produk_id, { ...lama, porsi: lama.porsi + r.total_porsi, adonan: lama.adonan + r.jumlah_adonan });
  }
  const tanpaTakaran = [...adonan.values()].filter((a) => !a.takaran);
  const harusBeli = rekap.filter((r) => Number(r.harus_beli) > 0);
  const totalBiaya = rekap.reduce((s, r) => s + Number(r.perkiraan_biaya), 0);
  const labelRentang = mulai === selesai ? tanggalPendek(mulai) : `${tanggalPendek(mulai)} - ${tanggalPendek(selesai)}`;

  const teksWa =
    `*Daftar belanja ${toko.nama}*\nUntuk pesanan ${labelRentang}\n\n` +
    (harusBeli.length
      ? harusBeli.map((r) => `- ${r.nama}: ${angka(r.harus_beli)} ${r.satuan}`).join("\n")
      : "Stok sudah cukup, tidak perlu belanja.") +
    (totalBiaya > 0 ? `\n\nPerkiraan biaya: ${rupiah(totalBiaya)}` : "");

  return (
    <div>
      <JudulHalaman
        judul="Daftar belanja"
        keterangan={`Bahan utama yang dibutuhkan untuk pesanan ${labelRentang}.`}
        aksi={
          <>
            <a href={`https://wa.me/?text=${encodeURIComponent(teksWa)}`} target="_blank" rel="noopener noreferrer" className={`${gayaTombol("coklat")} tanpa-cetak`}>
              <MessageCircle className="h-5 w-5" aria-hidden /> Kirim ke WA
            </a>
            <span className="tanpa-cetak"><TombolCetak /></span>
          </>
        }
      />
      <PilihRentang dasar="/dashboard/belanja" mulai={mulai} selesai={selesai} />

      {adonan.size === 0 ? (
        <Kosong judul="Tidak ada pesanan" keterangan="Belum ada pesanan aktif pada tanggal ini, jadi belum perlu belanja." />
      ) : (
        <div className="space-y-5">
          <Kartu>
            <h2 className="mb-3 text-xl font-extrabold">Rekap adonan</h2>
            <ul className="divide-y divide-coklat-100">
              {[...adonan.entries()].map(([id, a]) => (
                <li key={id} className="flex items-center justify-between gap-3 py-3 text-base">
                  <span className="min-w-0 font-semibold">{a.nama}</span>
                  <span className="shrink-0 text-right leading-tight">
                    <span className="block whitespace-nowrap font-extrabold">{a.adonan} adonan</span>
                    <span className="block whitespace-nowrap text-sm text-stone-500">{a.porsi} porsi</span>
                  </span>
                </li>
              ))}
            </ul>
          </Kartu>

          {tanpaTakaran.length > 0 && (
            <div className="flex gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-base text-amber-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <p>
                Produk berikut belum punya takaran, jadi bahannya belum ikut dihitung:{" "}
                <strong>{tanpaTakaran.map((a) => a.nama).join(", ")}</strong>.{" "}
                <Link href="/dashboard/produk" className="tanpa-cetak font-semibold underline underline-offset-4">Isi takaran (opsional)</Link>
              </p>
            </div>
          )}

          {rekap.length === 0 ? (
            <Kosong
              judul="Bahan belum bisa dihitung"
              keterangan={(jumlahBahan ?? 0) === 0 ? "Tambahkan bahan utama dan takaran per adonan untuk menghitung belanja otomatis." : "Isi takaran bahan utama pada produk yang dipesan."}
              aksi={<TombolTautan href={(jumlahBahan ?? 0) === 0 ? "/dashboard/bahan" : "/dashboard/produk"} varian="garis">Atur sekarang</TombolTautan>}
            />
          ) : (
            <form action={tambahStokDariBelanja}>
              {/* HP: kartu per bahan agar kolom "harus beli" selalu terlihat */}
              <ul className="space-y-3 sm:hidden">
                {rekap.map((r) => (
                  <li key={r.bahan_id} className="rounded-2xl border border-coklat-100 bg-white p-4 shadow-kartu">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-lg font-bold">{r.nama}</p>
                      {Number(r.harus_beli) > 0 ? (
                        <span className="rounded-lg bg-tinta px-3 py-1 text-base font-extrabold text-white">Beli {angka(r.harus_beli)} {r.satuan}</span>
                      ) : (
                        <span className="rounded-lg bg-emerald-100 px-3 py-1 text-base font-bold text-emerald-800">Stok cukup</span>
                      )}
                    </div>
                    <p className="mt-2 text-base text-stone-600">
                      Butuh {angka(r.kebutuhan)} {r.satuan} &middot; stok {angka(r.stok)} {r.satuan}
                      {Number(r.perkiraan_biaya) > 0 && <> &middot; <strong className="text-tinta">{rupiah(r.perkiraan_biaya)}</strong></>}
                    </p>
                  </li>
                ))}
                <li className="flex items-center justify-between rounded-2xl bg-tinta px-4 py-4 text-white">
                  <span className="text-base font-semibold">Perkiraan total belanja</span>
                  <span className="text-xl font-extrabold">{rupiah(totalBiaya)}</span>
                </li>
              </ul>

              <Kartu className="hidden p-0 sm:block sm:p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-base">
                    <thead className="bg-coklat-50 text-sm text-stone-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Bahan</th>
                        <th className="px-4 py-3 text-right font-semibold">Butuh</th>
                        <th className="px-4 py-3 text-right font-semibold">Stok</th>
                        <th className="px-4 py-3 text-right font-semibold">Harus beli</th>
                        <th className="px-4 py-3 text-right font-semibold">Perkiraan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-coklat-100">
                      {rekap.map((r) => (
                        <tr key={r.bahan_id} className={Number(r.harus_beli) > 0 ? "" : "text-stone-500"}>
                          <td className="px-4 py-3 font-bold">{r.nama}</td>
                          <td className="px-4 py-3 text-right">{angka(r.kebutuhan)} {r.satuan}</td>
                          <td className="px-4 py-3 text-right">{angka(r.stok)} {r.satuan}</td>
                          <td className="px-4 py-3 text-right">
                            {Number(r.harus_beli) > 0 ? (
                              <span className="inline-block rounded-lg bg-tinta px-2.5 py-1 font-extrabold text-white">{angka(r.harus_beli)} {r.satuan}</span>
                            ) : (
                              <span className="font-semibold text-emerald-700">Cukup</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold">{Number(r.perkiraan_biaya) > 0 ? rupiah(r.perkiraan_biaya) : "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-tinta">
                        <td colSpan={4} className="px-4 py-3 text-right text-base font-bold">Perkiraan total belanja</td>
                        <td className="px-4 py-3 text-right text-lg font-extrabold">{rupiah(totalBiaya)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Kartu>

              {harusBeli.length > 0 && (
                <Kartu className="tanpa-cetak mt-5">
                  <h2 className="text-xl font-extrabold">Sudah belanja?</h2>
                  <p className="mb-4 mt-1 text-base text-stone-600">Sesuaikan jumlah yang benar-benar dibeli, lalu tambahkan ke stok.</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {harusBeli.map((r) => (
                      <label key={r.bahan_id} className="flex items-center justify-between gap-3 rounded-xl bg-coklat-50 px-4 py-2">
                        <input type="hidden" name="bahan_id" value={r.bahan_id} />
                        <span className="font-semibold">{r.nama}</span>
                        <span className="flex items-center gap-2">
                          <input
                            type="number"
                            name={`beli_${r.bahan_id}`}
                            defaultValue={Number(r.harus_beli)}
                            min={0}
                            step="any"
                            inputMode="decimal"
                            className="h-11 w-24 rounded-lg border-2 border-coklat-200 px-2 text-right font-bold"
                          />
                          <span className="w-10 text-sm text-stone-600">{r.satuan}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <TombolKirim className="mt-4" teksProses="Menambah stok...">
                    <PackagePlus className="h-5 w-5" aria-hidden /> Tambahkan ke stok
                  </TombolKirim>
                </Kartu>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
