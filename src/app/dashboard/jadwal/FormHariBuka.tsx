"use client";

import { useActionState, useState } from "react";
import { simpanHariBuka } from "@/lib/actions/jadwal";
import { KotakContoh, Notif } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { NAMA_HARI } from "@/lib/format";
import { Check, Save } from "lucide-react";

const PILIHAN_CEPAT = [
  { label: "Setiap hari", hari: [1, 2, 3, 4, 5, 6, 7] },
  { label: "Senin–Sabtu", hari: [1, 2, 3, 4, 5, 6] },
  { label: "Sabtu–Minggu", hari: [6, 7] },
  { label: "Tidak tentu", hari: [] as number[] },
];

export function FormHariBuka({ awal }: { awal: number[] }) {
  const [hasil, aksi] = useActionState(simpanHariBuka, null);
  const [hari, setHari] = useState<number[]>(awal);
  const sama = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));

  return (
    <form action={aksi} className="space-y-4">
      {hasil && <Notif ok={hasil.ok}>{hasil.pesan}</Notif>}
      <KotakContoh>
        Jualan setiap hari &rarr; pilih <strong>Setiap hari</strong>. Hanya akhir pekan &rarr; <strong>Sabtu–Minggu</strong>.
        Jualan tidak tentu (misalnya hari ini, lusa, minggu depan) &rarr; pilih <strong>Tidak tentu</strong>, lalu ketuk
        tanggal jualan di kalender.
      </KotakContoh>

      <div className="flex flex-wrap gap-2">
        {PILIHAN_CEPAT.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setHari(p.hari)}
            className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 text-base font-semibold ${
              sama(hari, p.hari) ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <fieldset>
        <legend className="mb-1 text-base font-semibold">Atau pilih hari satu per satu</legend>
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-coklat-700 text-white"><Check className="h-3.5 w-3.5" aria-hidden /></span>
            Coklat = buka
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-5 w-5 rounded-md border-2 border-coklat-200 bg-white" aria-hidden />
            Putih = libur
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {NAMA_HARI.map((nama, i) => {
            const h = i + 1;
            const aktif = hari.includes(h);
            return (
              <label
                key={h}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 px-2 text-center text-sm font-semibold ${
                  aktif ? "border-coklat-700 bg-coklat-700 text-white" : "border-coklat-200 bg-white text-stone-600"
                }`}
              >
                <input
                  type="checkbox"
                  name="hari"
                  value={h}
                  checked={aktif}
                  onChange={() => setHari((l) => (aktif ? l.filter((x) => x !== h) : [...l, h]))}
                  className="sr-only"
                />
                {nama}
              </label>
            );
          })}
        </div>
        <p className="mt-3 text-base text-stone-700">
          {hari.length === 7
            ? "Toko buka setiap hari."
            : hari.length === 0
              ? "Tidak ada hari rutin. Buka tanggal jualan lewat kalender di bawah."
              : `Toko buka: ${[...hari].sort().map((h) => NAMA_HARI[h - 1]).join(", ")}.`}
        </p>
      </fieldset>

      <div className="border-t-2 border-dashed border-coklat-200 pt-4">
        <TombolKirim varian="utama" lebar>
          <Save className="h-5 w-5" aria-hidden /> Simpan hari jualan
        </TombolKirim>
      </div>
    </form>
  );
}