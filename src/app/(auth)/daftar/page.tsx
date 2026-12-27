import Link from "next/link";
import type { Metadata } from "next";
import { FormDaftar } from "./FormDaftar";

export const metadata: Metadata = { title: "Daftar" };

export default function HalamanDaftar() {
  return (
    <>
      <h1 className="text-2xl font-extrabold">Buat toko gratis</h1>
      <p className="mb-6 mt-1 text-base text-stone-600">Hanya butuh 1 menit. Link toko langsung jadi.</p>
      <FormDaftar />
      <p className="mt-6 text-center text-base text-stone-600">
        Sudah punya toko?{" "}
        <Link href="/masuk" className="font-semibold text-coklat-700 underline underline-offset-4">
          Masuk
        </Link>
      </p>
    </>
  );
}
