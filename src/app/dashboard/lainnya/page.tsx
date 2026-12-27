import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, ExternalLink, LogOut } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { keluar } from "@/lib/actions/auth";
import { menuKelola } from "@/components/dashboard/menu";
import { JudulHalaman } from "@/components/ui";

export const metadata: Metadata = { title: "Menu lainnya" };

export default async function HalamanLainnya() {
  const { toko } = await ambilSesi();
  return (
    <div>
      <JudulHalaman judul="Menu lainnya" />
      <ul className="overflow-hidden rounded-2xl border border-coklat-100 bg-white shadow-kartu">
        {menuKelola.map(({ href, label, ikon: Ikon }) => (
          <li key={href} className="border-b border-coklat-100 last:border-0">
            <Link href={href} className="flex min-h-16 items-center gap-4 px-4 text-lg font-semibold">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-coklat-100 text-coklat-800">
                <Ikon className="h-5 w-5" aria-hidden />
              </span>
              <span className="flex-1">{label}</span>
              <ChevronRight className="h-5 w-5 text-stone-400" aria-hidden />
            </Link>
          </li>
        ))}
        <li className="border-b border-coklat-100">
          <a href={`/toko/${toko.slug}`} target="_blank" className="flex min-h-16 items-center gap-4 px-4 text-lg font-semibold">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-coklat-100 text-coklat-800">
              <ExternalLink className="h-5 w-5" aria-hidden />
            </span>
            <span className="flex-1">Lihat halaman toko</span>
          </a>
        </li>
        <li>
          <form action={keluar}>
            <button className="flex min-h-16 w-full items-center gap-4 px-4 text-left text-lg font-semibold text-red-700">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <LogOut className="h-5 w-5" aria-hidden />
              </span>
              Keluar
            </button>
          </form>
        </li>
      </ul>
    </div>
  );
}
