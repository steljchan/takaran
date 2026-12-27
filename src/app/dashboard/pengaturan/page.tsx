import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { ambilSesi, urlDasar } from "@/lib/data";
import { keluar } from "@/lib/actions/auth";
import { JudulHalaman, Kartu } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { FormToko } from "./FormToko";

export const metadata: Metadata = { title: "Pengaturan toko" };

export default async function HalamanPengaturan() {
  const { toko, user } = await ambilSesi();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <JudulHalaman judul="Pengaturan toko" keterangan={`Masuk sebagai ${user.email}`} />
      <Kartu><FormToko toko={toko} urlDasar={await urlDasar()} /></Kartu>
      <form action={keluar}>
        <TombolKirim varian="garis" lebar teksProses="Keluar..."><LogOut className="h-5 w-5" aria-hidden /> Keluar dari akun</TombolKirim>
      </form>
    </div>
  );
}
