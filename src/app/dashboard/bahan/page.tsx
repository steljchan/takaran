import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { JudulHalaman, Kartu, Kosong } from "@/components/ui";
import type { Bahan } from "@/lib/types";
import { FormBahan } from "./FormBahan";
import { BarisBahan } from "./BarisBahan";

export const metadata: Metadata = { title: "Bahan utama" };

export default async function HalamanBahan() {
  const { supabase } = await ambilSesi();
  const { data } = await supabase.from("bahan").select("*").order("nama");
  const daftar = (data ?? []) as Bahan[];
  const daftarNama = daftar.map((b) => b.nama);

  return (
    <div>
      <JudulHalaman judul="Bahan utama" keterangan="Cukup 3-5 bahan yang paling mahal atau paling sering kurang. Bukan resep lengkap." />
      <div className="mb-5 flex gap-3 rounded-2xl bg-tinta p-4 text-base text-white">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-coklat-200" aria-hidden />
        <p>Harga, stok, dan takaran hanya bisa dilihat akun Anda. Pelanggan dan penjual lain tidak dapat mengaksesnya.</p>
      </div>

      <Kartu className="mb-6">
        <h2 className="mb-3 text-xl font-extrabold">Tambah bahan</h2>
        <FormBahan daftarNama={daftarNama} />
      </Kartu>

      {daftar.length === 0 ? (
        <Kosong judul="Belum ada bahan" keterangan="Contoh bahan utama nasi kotak: beras, ayam, kotak nasi." />
      ) : (
        <ul className="space-y-3">{daftar.map((b) => <BarisBahan key={b.id} bahan={b} daftarNama={daftarNama} />)}</ul>
      )}
    </div>
  );
}
