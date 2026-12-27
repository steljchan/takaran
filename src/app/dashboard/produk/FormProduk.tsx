"use client";

import { useActionState, useState } from "react";
import { simpanProduk } from "@/lib/actions/penjual";
import { Input, KotakContoh, Label, Notif, Peringatan, Textarea } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { bacaBulat, bacaRupiah, cariMirip, cekHargaJual, cekHasilAdonan, cekKapasitas, namaSudahAda, rapikanNama } from "@/lib/cek";
import type { Produk } from "@/lib/types";

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const BARIS = "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:grid-rows-[auto_auto_auto] sm:gap-y-0";
const KOLOM = "grid content-start sm:row-span-3 sm:grid-rows-subgrid";

export function FormProduk({
  produk,
  pesanAwal,
  daftarNama = [],
}: {
  produk?: Produk;
  pesanAwal?: string;
  daftarNama?: string[];
}) {
  const [hasil, aksi] = useActionState(simpanProduk, null);
  const [nama, setNama] = useState(produk?.nama ?? "");
  const [harga, setHarga] = useState(produk ? String(produk.harga) : "");
  const [kapasitas, setKapasitas] = useState(String(produk?.kapasitas_harian ?? 50));
  const [hasilAdonan, setHasilAdonan] = useState(String(produk?.hasil_per_adonan ?? 1));
  const [biayaLain, setBiayaLain] = useState(String(produk?.biaya_lain_per_adonan ?? 0));

  const namaLain = daftarNama.filter((n) => n !== produk?.nama);
  const ganda = nama.trim().length >= 2 && namaSudahAda(nama, namaLain);
  const mirip = !ganda ? cariMirip(nama, namaLain) : null;

  const nHarga = bacaRupiah(harga);
  const nKapasitas = bacaBulat(kapasitas);
  const nHasil = bacaBulat(hasilAdonan);
  const nBiaya = bacaRupiah(biayaLain);
  const salah = [nHarga, nKapasitas, nHasil, nBiaya].some((n) => Number.isNaN(n)) || nKapasitas === 0 || nHasil === 0;

  return (
    <form action={aksi} className="space-y-5">
      {produk && <input type="hidden" name="id" value={produk.id} />}
      {hasil && !hasil.ok && <Notif ok={false}>{hasil.pesan}</Notif>}
      {!hasil && pesanAwal && <Notif ok>{pesanAwal}</Notif>}

      <div>
        <Label htmlFor="nama">Nama produk</Label>
        <Input id="nama" name="nama" required value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Nasi Kotak Ayam Bakar" />
        {ganda && <Peringatan>Produk &quot;{rapikanNama(nama)}&quot; sudah ada. Yakin ingin membuat yang sama?</Peringatan>}
        {mirip && <Peringatan>Mirip dengan produk &quot;{mirip}&quot;. Salah ketik?</Peringatan>}
      </div>
      <div>
        <Label htmlFor="deskripsi" bantuan="Opsional. Tampil di halaman pelanggan.">Keterangan singkat</Label>
        <Textarea id="deskripsi" name="deskripsi" defaultValue={produk?.deskripsi ?? ""} placeholder="Contoh: Nasi putih, ayam bakar, sambal, lalapan" />
      </div>

      <div className={BARIS}>
        <div className={KOLOM}>
          <Label htmlFor="harga" bantuan="Contoh: 25.000 atau 25000">Harga jual per porsi (Rp)</Label>
          <Input id="harga" name="harga" inputMode="numeric" autoComplete="off" required value={harga} onChange={(e) => setHarga(e.target.value)} placeholder="25.000" aria-invalid={Number.isNaN(nHarga)} />
          <div>
          {nHarga !== null && !Number.isNaN(nHarga) && <p className="mt-1 text-sm text-stone-500">= {rp(nHarga)}</p>}
          {Number.isNaN(nHarga) && <Peringatan galat>Hanya angka, tanpa huruf. Contoh: 25.000</Peringatan>}
          {nHarga ? cekHargaJual(nHarga) && <Peringatan>{cekHargaJual(nHarga)}</Peringatan> : null}
          </div>
        </div>
        <div className={KOLOM}>
          <Label htmlFor="kapasitas_harian" bantuan="Batas pesanan per hari. Contoh: 100">Kuota per hari (porsi)</Label>
          <Input id="kapasitas_harian" name="kapasitas_harian" inputMode="numeric" autoComplete="off" required value={kapasitas} onChange={(e) => setKapasitas(e.target.value)} aria-invalid={Number.isNaN(nKapasitas)} />
          <div>
          {(Number.isNaN(nKapasitas) || nKapasitas === 0) && <Peringatan galat>Isi angka bulat minimal 1. Contoh: 100</Peringatan>}
          {nKapasitas ? cekKapasitas(nKapasitas) && <Peringatan>{cekKapasitas(nKapasitas)}</Peringatan> : null}
          </div>
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border-2 border-coklat-100 bg-coklat-50 p-4">
        <h3 className="text-base font-bold">Hitungan adonan <span className="font-medium text-stone-500">(untuk belanja & HPP)</span></h3>
        <KotakContoh>
          1 adonan bolu jadi <strong>40</strong> potong &rarr; hasil per adonan = 40.
          Bumbu, gas, dan kemasan untuk 1 adonan sekitar <strong>20.000</strong> &rarr; biaya lain = 20.000.
        </KotakContoh>
        <div className={BARIS}>
          <div className={KOLOM}>
            <Label htmlFor="hasil_per_adonan" bantuan="1 adonan jadi berapa porsi?">Hasil per 1 adonan (porsi)</Label>
            <Input id="hasil_per_adonan" name="hasil_per_adonan" inputMode="numeric" autoComplete="off" required value={hasilAdonan} onChange={(e) => setHasilAdonan(e.target.value)} aria-invalid={Number.isNaN(nHasil)} />
            <div>
            {(Number.isNaN(nHasil) || nHasil === 0) && <Peringatan galat>Isi angka bulat minimal 1. Contoh: 10</Peringatan>}
            {nHasil ? cekHasilAdonan(nHasil) && <Peringatan>{cekHasilAdonan(nHasil)}</Peringatan> : null}
            </div>
          </div>
          <div className={KOLOM}>
            <Label htmlFor="biaya_lain_per_adonan" bantuan="Bumbu, gas, dan kemasan dalam satu angka.">Biaya lain per adonan (Rp)</Label>
            <Input id="biaya_lain_per_adonan" name="biaya_lain_per_adonan" inputMode="numeric" autoComplete="off" value={biayaLain} onChange={(e) => setBiayaLain(e.target.value)} aria-invalid={Number.isNaN(nBiaya)} />
            <div>
            {nBiaya !== null && !Number.isNaN(nBiaya) && nBiaya > 0 && <p className="mt-1 text-sm text-stone-500">= {rp(nBiaya)} per adonan</p>}
            {Number.isNaN(nBiaya) && <Peringatan galat>Hanya angka. Contoh: 20.000</Peringatan>}
            </div>
          </div>
        </div>
      </section>

      <div>
        <Label htmlFor="foto" bantuan="Opsional. JPG atau PNG, maksimal 3 MB.">Foto produk</Label>
        <input
          id="foto"
          name="foto"
          type="file"
          accept="image/*"
          className="block w-full text-base file:mr-4 file:min-h-12 file:rounded-xl file:border-0 file:bg-tinta file:px-5 file:font-semibold file:text-white"
        />
      </div>

      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-coklat-100 bg-white px-4">
        <input type="checkbox" name="aktif" defaultChecked={produk?.aktif ?? true} className="h-6 w-6 accent-coklat-700" />
        <span className="text-base font-semibold">Tampilkan di halaman toko (bisa dipesan)</span>
      </label>

      <TombolKirim lebar varian="coklat" disabled={salah}>Simpan produk</TombolKirim>
      {salah && <p className="text-center text-sm text-red-700">Perbaiki isian yang ditandai merah dulu.</p>}
    </form>
  );
}
