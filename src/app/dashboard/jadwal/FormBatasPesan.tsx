"use client";

import { useActionState, useState } from "react";
import { Save } from "lucide-react";
import { simpanBatasPesan } from "@/lib/actions/jadwal";
import { KotakContoh, Notif } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { teksBatasPesan } from "@/lib/format";

const PILIHAN_HARI = [
  { nilai: 0, label: "Hari-H" },
  { nilai: 1, label: "H-1" },
  { nilai: 2, label: "H-2" },
  { nilai: 3, label: "H-3" },
];

export function FormBatasPesan({ awalHari, awalJam }: { awalHari: number; awalJam: string | null }) {
  const [hasil, aksi] = useActionState(simpanBatasPesan, null);
  const [hari, setHari] = useState(awalHari);
  const [jam, setJam] = useState(awalJam ? awalJam.slice(0, 5) : "");
  const ringkas = teksBatasPesan(hari, jam || null);

  return (
    <form action={aksi} className="space-y-4">
      {hasil && <Notif ok={hasil.ok}>{hasil.pesan}</Notif>}
      <KotakContoh>
        Belanja bahan sehari sebelumnya &rarr; pilih <strong>H-1</strong> pukul <strong>20:00</strong>. Pesanan untuk Sabtu
        akan ditutup Jumat pukul 20.00. Bisa menerima pesanan dadakan &rarr; pilih <strong>Hari-H</strong> dan kosongkan jam.
      </KotakContoh>

      <fieldset>
        <legend className="mb-2 text-base font-semibold">Pesanan ditutup paling lambat</legend>
        <div className="flex flex-wrap gap-2">
          {PILIHAN_HARI.map((p) => (
            <label
              key={p.nilai}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 px-4 text-base font-semibold ${
                hari === p.nilai ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white"
              }`}
            >
              <input
                type="radio"
                name="batas_hari"
                value={p.nilai}
                checked={hari === p.nilai}
                onChange={() => setHari(p.nilai)}
                className="sr-only"
              />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="batas_jam" className="mb-1 block text-base font-semibold">
          Pukul <span className="font-normal text-stone-500">(opsional, WIB)</span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id="batas_jam"
            name="batas_jam"
            type="time"
            value={jam}
            onChange={(e) => setJam(e.target.value)}
            className="min-h-12 w-40 rounded-xl border-2 border-coklat-200 bg-white px-3 text-base"
          />
          {jam && (
            <button type="button" onClick={() => setJam("")} className="min-h-11 rounded-xl px-3 text-base font-semibold text-coklat-700 hover:bg-coklat-50">
              Kosongkan
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-stone-500">Kosong = sampai pukul 23.59.</p>
      </div>

      <p className="text-base text-stone-700">
        {ringkas
          ? `Pelanggan bisa memesan sampai ${ringkas} dari tanggal pesanan.`
          : "Pelanggan bisa memesan sampai hari-H pukul 23.59, selama kuota masih ada."}
      </p>

      <div className="border-t-2 border-dashed border-coklat-200 pt-4">
        <TombolKirim varian="utama" lebar>
          <Save className="h-5 w-5" aria-hidden /> Simpan batas pemesanan
        </TombolKirim>
      </div>
    </form>
  );
}
