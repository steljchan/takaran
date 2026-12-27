import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { JudulHalaman, Kartu } from "@/components/ui";
import { FormProduk } from "../FormProduk";

export const metadata: Metadata = { title: "Tambah produk" };

export default async function ProdukBaru() {
  const { supabase } = await ambilSesi();
  const { data } = await supabase.from("produk").select("nama");
  const daftarNama = (data ?? []).map((p) => p.nama as string);
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/dashboard/produk" className="mb-3 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-coklat-700">
        <ArrowLeft className="h-5 w-5" aria-hidden /> Kembali
      </Link>
      <JudulHalaman judul="Tambah produk" keterangan="Takaran bahan bisa diisi setelah produk disimpan." />
      <Kartu><FormProduk daftarNama={daftarNama} /></Kartu>
    </div>
  );
}
