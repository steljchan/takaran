import { CalendarDays, ClipboardList, Lock, ShoppingBasket, Calculator, MessageCircle } from "lucide-react";
import { Logo, LogoIkon } from "@/components/Logo";
import { TombolTautan } from "@/components/ui";

const fitur = [
  { ikon: ClipboardList, judul: "Pesanan rapi", isi: "Semua pesanan masuk ke satu tempat, tidak tercecer di chat." },
  { ikon: CalendarDays, judul: "Kuota harian", isi: "Tanggal yang sudah penuh otomatis tertutup untuk pelanggan." },
  { ikon: ShoppingBasket, judul: "Daftar belanja", isi: "Kebutuhan bahan utama dihitung dari pesanan yang masuk." },
  { ikon: Calculator, judul: "Untung per porsi", isi: "HPP dan margin terhitung otomatis dari harga bahan." },
  { ikon: MessageCircle, judul: "Kabari lewat WA", isi: "Satu tombol untuk mengirim status pesanan ke pelanggan." },
  { ikon: Lock, judul: "Resep tetap rahasia", isi: "Cukup bahan utama per adonan, dan hanya Anda yang bisa melihat." },
];

export default function Beranda() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <div className="flex gap-2">
          <TombolTautan href="/lacak" varian="hantu" className="hidden sm:inline-flex">Lacak pesanan</TombolTautan>
          <TombolTautan href="/masuk" varian="garis">Masuk</TombolTautan>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-6 sm:px-6 lg:grid-cols-2 lg:pt-14">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-coklat-100 px-3 py-1 text-sm font-semibold text-coklat-800">
              Untuk usaha katering, kue, dan frozen food rumahan
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-tinta sm:text-5xl">
              Buka PO tanpa pusing hitung pesanan dan belanjaan.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-stone-600">
              Pelanggan memesan lewat link toko Anda. Takaran merapikan pesanan, menjaga kuota harian,
              lalu menghitung bahan yang perlu dibeli dan untung per porsi.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <TombolTautan href="/daftar" varian="coklat">Buat toko gratis</TombolTautan>
              <TombolTautan href="/lacak" varian="garis">Lacak pesanan saya</TombolTautan>
            </div>
          </div>

          <div className="relative rounded-3xl bg-tinta p-6 text-white shadow-kartu sm:p-8">
            <div className="flex items-center gap-3">
              <LogoIkon ukuran={44} />
              <div>
                <p className="text-sm text-coklat-200">Rekap belanja</p>
                <p className="text-lg font-bold">Untuk pesanan besok</p>
              </div>
            </div>
            <ul className="mt-6 space-y-3 text-base">
              {[
                ["Beras", "7,5 kg", "beli 2,5 kg"],
                ["Ayam", "6,25 kg", "beli 4,25 kg"],
                ["Kotak nasi", "80 pcs", "beli 50 pcs"],
              ].map(([nama, butuh, beli]) => (
                <li key={nama} className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="font-semibold">{nama}</span>
                  <span className="text-right">
                    <span className="block text-coklat-200">butuh {butuh}</span>
                    <span className="block font-bold">{beli}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-coklat-200">Contoh tampilan dari data pesanan nyata di dashboard.</p>
          </div>
        </section>

        <section className="bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Yang bisa dibantu Takaran</h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {fitur.map(({ ikon: Ikon, judul, isi }) => (
                <div key={judul} className="rounded-2xl border border-coklat-100 bg-coklat-50 p-5">
                  <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-coklat-700 text-white">
                    <Ikon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="text-lg font-bold">{judul}</h3>
                  <p className="mt-1 text-base text-stone-600">{isi}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-coklat-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-stone-500 sm:flex-row sm:px-6">
          <Logo ukuran={28} />
          <p>Takaran &middot; IT Competition 2026 &middot; Ekonomi dan Kewirausahaan</p>
        </div>
      </footer>
    </div>
  );
}
