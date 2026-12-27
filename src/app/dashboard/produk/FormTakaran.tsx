"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { simpanTakaran } from "@/lib/actions/penjual";
import { KotakContoh, Notif, Peringatan } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { bacaAngka, cekTakaran } from "@/lib/cek";
import type { Bahan, Takaran } from "@/lib/types";

const fmt = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 3 });

export function FormTakaran({
  produkId,
  hasilPerAdonan,
  bahan,
  takaran,
}: {
  produkId: string;
  hasilPerAdonan: number;
  bahan: Bahan[];
  takaran: Takaran[];
}) {
  const [hasil, aksi] = useActionState(simpanTakaran, null);
  const [isian, setIsian] = useState<Record<string, string>>(() =>
    Object.fromEntries(takaran.map((t) => [t.bahan_id, fmt(Number(t.jumlah_per_adonan)).replace(/\./g, "")])),
  );

  const adaGalat = bahan.some((b) => Number.isNaN(bacaAngka(isian[b.id] ?? "")));

  return (
    <div className="space-y-4">
      <div className="flex gap-3 rounded-xl bg-coklat-50 p-4 text-base text-coklat-900">
        <Lock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p>
          Isi berapa banyak <strong>bahan utama</strong> yang dipakai untuk <strong>1 adonan ({hasilPerAdonan} porsi)</strong>.
          Bumbu dan resep rahasia tidak perlu ditulis. Data ini hanya bisa dilihat akun Anda.
        </p>
      </div>

      <KotakContoh>
        <p>Nasi kotak, 1 adonan = 10 porsi:</p>
        <ul className="mt-1 list-disc pl-5">
          <li>Beras <strong>1</strong> kg &rarr; artinya 0,1 kg per porsi</li>
          <li>Ayam <strong>1,25</strong> kg (pakai koma untuk desimal)</li>
          <li>Kotak nasi <strong>10</strong> pcs</li>
        </ul>
        <p className="mt-1 text-sm text-stone-500">Bahan yang tidak dipakai produk ini biarkan kosong.</p>
      </KotakContoh>

      {bahan.length === 0 ? (
        <p className="text-base text-stone-600">
          Belum ada bahan utama.{" "}
          <Link href="/dashboard/bahan" className="font-semibold text-coklat-700 underline underline-offset-4">Tambah bahan dulu</Link>.
        </p>
      ) : (
        <form action={aksi} className="space-y-4">
          <input type="hidden" name="produk_id" value={produkId} />
          {hasil && <Notif ok={hasil.ok}>{hasil.pesan}</Notif>}
          <ul className="divide-y divide-coklat-100 rounded-2xl border border-coklat-100">
            {bahan.map((b) => {
              const teks = isian[b.id] ?? "";
              const nilai = bacaAngka(teks);
              const tidakValid = Number.isNaN(nilai);
              const peringatan = nilai ? cekTakaran(nilai, hasilPerAdonan, b.satuan) : null;
              return (
                <li key={b.id} className="px-4 py-3">
                  <input type="hidden" name="bahan_id" value={b.id} />
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor={`jumlah_${b.id}`} className="text-base font-semibold">{b.nama}</label>
                    <span className="flex items-center gap-2">
                      <input
                        id={`jumlah_${b.id}`}
                        name={`jumlah_${b.id}`}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={teks}
                        onChange={(e) => setIsian((l) => ({ ...l, [b.id]: e.target.value }))}
                        placeholder="kosong"
                        aria-invalid={tidakValid}
                        className={`h-12 w-24 rounded-xl border-2 px-3 text-right text-base font-bold focus:outline-none ${
                          tidakValid ? "border-red-500" : peringatan ? "border-amber-400" : "border-coklat-200 focus:border-coklat-600"
                        }`}
                      />
                      <span className="w-14 text-sm font-medium text-stone-600">{b.satuan}</span>
                    </span>
                  </div>
                  {nilai !== null && !tidakValid && nilai > 0 && (
                    <p className="mt-1 text-right text-sm text-stone-500">= {fmt(nilai / hasilPerAdonan)} {b.satuan} per porsi</p>
                  )}
                  {tidakValid && <Peringatan galat>Hanya angka. Contoh: 1,5 atau 10 (tanpa huruf atau satuan).</Peringatan>}
                  {peringatan && <Peringatan>{peringatan}</Peringatan>}
                </li>
              );
            })}
          </ul>
          <TombolKirim lebar disabled={adaGalat}>Simpan takaran</TombolKirim>
          {adaGalat && <p className="text-center text-sm text-red-700">Perbaiki isian yang ditandai merah dulu.</p>}
        </form>
      )}
    </div>
  );
}
