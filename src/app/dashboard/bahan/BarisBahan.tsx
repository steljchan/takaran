"use client";

import { useCallback, useState } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { hapusBahan } from "@/lib/actions/penjual";
import { angka, rupiah } from "@/lib/format";
import type { Bahan } from "@/lib/types";
import { FormBahan } from "./FormBahan";

export function BarisBahan({ bahan, daftarNama }: { bahan: Bahan; daftarNama: string[] }) {
  const [ubah, setUbah] = useState(false);
  const tutup = useCallback(() => setUbah(false), []);

  if (ubah) {
    return (
      <li className="rounded-2xl border-2 border-coklat-300 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-base font-bold">Ubah {bahan.nama}</p>
          <button type="button" onClick={tutup} className="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-coklat-100" aria-label="Batal">
            <X className="h-5 w-5" />
          </button>
        </div>
        <FormBahan bahan={bahan} daftarNama={daftarNama} onSelesai={tutup} />
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 rounded-2xl border border-coklat-100 bg-white p-4 shadow-kartu">
      <div className="min-w-0 flex-1">
        <p className="text-lg font-bold">{bahan.nama}</p>
        <p className="text-base text-stone-600">Harga {rupiah(bahan.harga_per_satuan)}/{bahan.satuan}</p>
        <p className="text-base text-stone-600">Stok <strong className="text-tinta">{angka(bahan.stok)} {bahan.satuan}</strong></p>
      </div>
      <button type="button" onClick={() => setUbah(true)} className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-coklat-200" aria-label={`Ubah ${bahan.nama}`}>
        <Pencil className="h-5 w-5" />
      </button>
      <form
        action={hapusBahan}
        onSubmit={(e) => {
          if (!confirm(`Hapus bahan "${bahan.nama}"? Takaran yang memakai bahan ini juga terhapus.`)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={bahan.id} />
        <button className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-red-200 text-red-700" aria-label={`Hapus ${bahan.nama}`}>
          <Trash2 className="h-5 w-5" />
        </button>
      </form>
    </li>
  );
}
