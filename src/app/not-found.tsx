import { Logo } from "@/components/Logo";
import { TombolTautan } from "@/components/ui";

export default function TidakDitemukan() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <Logo ukuran={44} />
      <h1 className="text-2xl font-extrabold">Halaman tidak ditemukan</h1>
      <p className="text-base text-stone-600">Periksa lagi alamat link-nya, atau kembali ke beranda.</p>
      <TombolTautan href="/" varian="garis">Ke beranda</TombolTautan>
    </div>
  );
}
