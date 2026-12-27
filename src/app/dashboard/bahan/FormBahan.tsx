"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { simpanBahan } from "@/lib/actions/penjual";
import { Input, KotakContoh, Notif, Peringatan, Select } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { DAFTAR_SATUAN, bacaAngka, bacaRupiah, cariMirip, cekHargaBahan, namaSudahAda, rapikanNama } from "@/lib/cek";
import type { Bahan } from "@/lib/types";

export function FormBahan({
  bahan,
  daftarNama,
  onSelesai,
}: {
  bahan?: Bahan;
  daftarNama: string[];
  onSelesai?: () => void;
}) {
  const [hasil, aksi] = useActionState(simpanBahan, null);
  const ref = useRef<HTMLFormElement>(null);
  const [nama, setNama] = useState(bahan?.nama ?? "");
  const [satuan, setSatuan] = useState(bahan?.satuan ?? "kg");
  const [harga, setHarga] = useState(bahan ? String(Math.round(Number(bahan.harga_per_satuan))) : "");
  const [stok, setStok] = useState(bahan ? String(Number(bahan.stok)).replace(".", ",") : "");
  const [yakin, setYakin] = useState(false);

  useEffect(() => {
    if (!hasil?.ok) return;
    if (!bahan) {
      ref.current?.reset();
      setNama(""); setHarga(""); setStok(""); setYakin(false);
    }
    onSelesai?.();
  }, [hasil, bahan, onSelesai]);

  const namaLain = daftarNama.filter((n) => n !== bahan?.nama);
  const ganda = nama.trim().length >= 2 && namaSudahAda(nama, namaLain);
  const mirip = !ganda ? cariMirip(nama, namaLain) : null;
  const nilaiHarga = bacaRupiah(harga);
  const nilaiStok = bacaAngka(stok);
  const peringatanHarga = nilaiHarga ? cekHargaBahan(nilaiHarga, satuan) : null;
  const blok = ganda || (mirip !== null && !yakin) || Number.isNaN(nilaiHarga) || Number.isNaN(nilaiStok);
  const id = bahan?.id ?? "baru";

  return (
    <form ref={ref} action={aksi} className="space-y-4">
      {bahan && <input type="hidden" name="id" value={bahan.id} />}
      {hasil && <Notif ok={hasil.ok}>{hasil.pesan}</Notif>}

      {!bahan && (
        <KotakContoh>
          Beras &middot; satuan <strong>kg</strong> &middot; harga <strong>14.000</strong> per kg &middot; stok <strong>5</strong>.
          <span className="block text-sm text-stone-500">Harga boleh ditulis dengan titik (14.000). Stok boleh pakai koma (2,5).</span>
        </KotakContoh>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`nama_${id}`} className="mb-1 block text-sm font-semibold">Nama bahan</label>
          <Input id={`nama_${id}`} name="nama" required value={nama} onChange={(e) => { setNama(e.target.value); setYakin(false); }} placeholder="Contoh: Beras" />
          {nama && rapikanNama(nama) !== nama.trim() && !ganda && !mirip && (
            <p className="mt-1 text-sm text-stone-500">Akan disimpan sebagai &quot;{rapikanNama(nama)}&quot;.</p>
          )}
          {ganda && <Peringatan galat>Bahan &quot;{rapikanNama(nama)}&quot; sudah ada di daftar.</Peringatan>}
          {mirip && (
            <Peringatan>
              Mirip dengan &quot;{mirip}&quot; yang sudah ada. Salah ketik?
              <label className="mt-2 flex items-center gap-2">
                <input type="checkbox" name="yakin_beda" checked={yakin} onChange={(e) => setYakin(e.target.checked)} className="h-5 w-5 accent-coklat-700" />
                Ya, ini bahan berbeda
              </label>
            </Peringatan>
          )}
        </div>
        <div>
          <label htmlFor={`satuan_${id}`} className="mb-1 block text-sm font-semibold">Satuan</label>
          <Select id={`satuan_${id}`} name="satuan" value={satuan} onChange={(e) => setSatuan(e.target.value)}>
            {DAFTAR_SATUAN.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor={`harga_${id}`} className="mb-1 block text-sm font-semibold">Harga per {satuan} (Rp)</label>
          <Input id={`harga_${id}`} name="harga_per_satuan" inputMode="numeric" autoComplete="off" required value={harga} onChange={(e) => setHarga(e.target.value)} placeholder="14.000" aria-invalid={Number.isNaN(nilaiHarga)} />
          {nilaiHarga !== null && !Number.isNaN(nilaiHarga) && <p className="mt-1 text-sm text-stone-500">= Rp{nilaiHarga.toLocaleString("id-ID")} per {satuan}</p>}
          {Number.isNaN(nilaiHarga) && <Peringatan galat>Hanya angka. Contoh: 14000 atau 14.000.</Peringatan>}
          {peringatanHarga && <Peringatan>{peringatanHarga}</Peringatan>}
        </div>
        <div>
          <label htmlFor={`stok_${id}`} className="mb-1 block text-sm font-semibold">Stok sekarang ({satuan})</label>
          <Input id={`stok_${id}`} name="stok" inputMode="decimal" autoComplete="off" value={stok} onChange={(e) => setStok(e.target.value)} placeholder="0" aria-invalid={Number.isNaN(nilaiStok)} />
          {Number.isNaN(nilaiStok) && <Peringatan galat>Hanya angka. Contoh: 5 atau 2,5.</Peringatan>}
        </div>
      </div>
      <TombolKirim varian={bahan ? "utama" : "coklat"} disabled={blok}>{bahan ? "Simpan perubahan" : "Tambah bahan"}</TombolKirim>
    </form>
  );
}
