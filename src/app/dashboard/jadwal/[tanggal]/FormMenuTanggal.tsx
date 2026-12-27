"use client";

import { useActionState, useState } from "react";
import { simpanMenuTanggal } from "@/lib/actions/jadwal";
import { KotakContoh, Notif, Peringatan } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { LogoIkon } from "@/components/Logo";
import { bacaBulat } from "@/lib/cek";

export interface BarisMenu {
  id: string;
  nama: string;
  foto_url: string | null;
  kuotaBiasa: number;
  dijual: boolean;
  kuota: number | null;
  terpakai: number;
}

export function FormMenuTanggal({ tanggal, menu }: { tanggal: string; menu: BarisMenu[] }) {
  const [hasil, aksi] = useActionState(simpanMenuTanggal, null);
  const [dijual, setDijual] = useState<Record<string, boolean>>(() => Object.fromEntries(menu.map((m) => [m.id, m.dijual])));
  const [kuota, setKuota] = useState<Record<string, string>>(() =>
    Object.fromEntries(menu.map((m) => [m.id, m.kuota === null ? "" : String(m.kuota)])),
  );

  const jumlahDijual = menu.filter((m) => dijual[m.id]).length;
  const adaGalat = menu.some((m) => Number.isNaN(bacaBulat(kuota[m.id] ?? "")));
  const semua = (nilai: boolean) => setDijual(Object.fromEntries(menu.map((m) => [m.id, nilai])));

  return (
    <form action={aksi} className="space-y-4">
      <input type="hidden" name="tanggal" value={tanggal} />
      {hasil && <Notif ok={hasil.ok}>{hasil.pesan}</Notif>}

      <KotakContoh>
        Besok hanya jual nasi kotak 30 porsi &rarr; centang <strong>Nasi Kotak</strong>, isi kuota <strong>30</strong>, dan
        hilangkan centang menu lain. Kuota yang dikosongkan mengikuti kuota biasa produk.
      </KotakContoh>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-semibold">{jumlahDijual} dari {menu.length} menu dijual</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => semua(true)} className="inline-flex min-h-11 items-center rounded-full border-2 border-coklat-200 bg-white px-4 text-sm font-semibold">
            Pilih semua
          </button>
          <button type="button" onClick={() => semua(false)} className="inline-flex min-h-11 items-center rounded-full border-2 border-coklat-200 bg-white px-4 text-sm font-semibold">
            Kosongkan
          </button>
        </div>
      </div>

      <ul className="space-y-3">
        {menu.map((m) => {
          const aktif = dijual[m.id];
          const teks = kuota[m.id] ?? "";
          const nilai = bacaBulat(teks);
          const efektif = nilai ?? m.kuotaBiasa;
          return (
            <li key={m.id} className={`rounded-2xl border-2 p-4 ${aktif ? "border-coklat-600 bg-white" : "border-coklat-100 bg-coklat-50"}`}>
              <input type="hidden" name="produk_id" value={m.id} />
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name={`dijual_${m.id}`}
                  checked={aktif}
                  onChange={(e) => setDijual((l) => ({ ...l, [m.id]: e.target.checked }))}
                  className="h-6 w-6 shrink-0 accent-coklat-700"
                />
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-coklat-100">
                  {m.foto_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.foto_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center"><LogoIkon ukuran={28} /></span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold leading-snug">{m.nama}</span>
                  <span className="block text-sm text-stone-500">
                    {aktif ? "Dijual" : "Tidak dijual"} &middot; sudah dipesan {m.terpakai} porsi
                  </span>
                </span>
              </label>

              {aktif && (
                <div className="mt-3 pl-9">
                  <label htmlFor={`kuota_${m.id}`} className="mb-1 block text-sm font-semibold">Kuota tanggal ini</label>
                  <div className="flex items-center gap-2">
                    <input
                      id={`kuota_${m.id}`}
                      name={`kuota_${m.id}`}
                      inputMode="numeric"
                      autoComplete="off"
                      value={teks}
                      onChange={(e) => setKuota((l) => ({ ...l, [m.id]: e.target.value }))}
                      placeholder={String(m.kuotaBiasa)}
                      aria-invalid={Number.isNaN(nilai)}
                      className={`h-12 w-24 shrink-0 rounded-xl border-2 px-3 text-right text-base font-bold focus:outline-none ${
                        Number.isNaN(nilai) ? "border-red-500" : "border-coklat-200 focus:border-coklat-600"
                      }`}
                    />
                    <span className="text-sm font-medium text-stone-600">porsi</span>
                  </div>
                  {teks === "" && <p className="mt-1 text-sm text-stone-500">Kosong = ikut kuota biasa ({m.kuotaBiasa} porsi).</p>}
                  <div>
                    {Number.isNaN(nilai) && <Peringatan galat>Hanya angka bulat. Contoh: 30</Peringatan>}
                    {!Number.isNaN(nilai) && efektif < m.terpakai && (
                      <Peringatan>
                        Sudah ada {m.terpakai} porsi dipesan, lebih dari kuota {efektif}. Pesanan lama tetap ada, tetapi tidak ada pesanan baru untuk menu ini.
                      </Peringatan>
                    )}
                  </div>
                </div>
              )}
              {!aktif && m.terpakai > 0 && (
                <div className="mt-2 pl-9">
                  <Peringatan>Sudah ada {m.terpakai} porsi dipesan. Pesanan itu tetap ada; hanya pesanan baru yang tidak diterima.</Peringatan>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {jumlahDijual === 0 && (
        <Peringatan>Tidak ada menu yang dijual. Pelanggan tidak bisa memesan apa pun untuk tanggal ini.</Peringatan>
      )}
      <TombolKirim lebar varian="coklat" disabled={adaGalat}>Simpan menu tanggal ini</TombolKirim>
    </form>
  );
}
