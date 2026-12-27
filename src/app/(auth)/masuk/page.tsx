import Link from "next/link";
import type { Metadata } from "next";
import { FormMasuk } from "./FormMasuk";
import { Notif } from "@/components/ui";

export const metadata: Metadata = { title: "Masuk" };

export default async function HalamanMasuk({ searchParams }: { searchParams: Promise<{ lanjut?: string; galat?: string }> }) {
  const { lanjut, galat } = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-extrabold">Masuk ke toko Anda</h1>
      <p className="mb-6 mt-1 text-base text-stone-600">Kelola pesanan, produksi, dan belanja bahan.</p>
      {galat === "akun" && (
        <div className="mb-4">
          <Notif ok={false}>Data toko untuk akun ini tidak ditemukan. Silakan daftar ulang dengan email lain.</Notif>
        </div>
      )}
      <FormMasuk lanjut={lanjut ?? "/dashboard"} />
      <p className="mt-6 text-center text-base text-stone-600">
        Belum punya toko?{" "}
        <Link href="/daftar" className="font-semibold text-coklat-700 underline underline-offset-4">
          Daftar gratis
        </Link>
      </p>
    </>
  );
}
