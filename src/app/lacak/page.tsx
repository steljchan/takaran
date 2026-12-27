import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Input, Label } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { cariPesanan } from "@/lib/actions/publik";

export const metadata: Metadata = { title: "Lacak pesanan" };

export default function HalamanLacak() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="mb-7"><Logo ukuran={44} /></div>
      <div className="w-full max-w-md rounded-3xl border border-coklat-100 bg-white p-6 shadow-kartu sm:p-8">
        <h1 className="text-2xl font-extrabold">Lacak pesanan</h1>
        <p className="mb-6 mt-1 text-base text-stone-600">Masukkan kode pesanan yang Anda terima setelah memesan.</p>
        <form action={cariPesanan} className="space-y-4">
          <div>
            <Label htmlFor="kode">Kode pesanan</Label>
            <Input id="kode" name="kode" required placeholder="PO-1228-K7MD" className="uppercase tracking-wider" autoCapitalize="characters" />
          </div>
          <TombolKirim lebar teksProses="Mencari...">
            <Search className="h-5 w-5" aria-hidden /> Cek status
          </TombolKirim>
        </form>
      </div>
    </div>
  );
}
