"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { menuKelola, menuUtama } from "./menu";

function aktif(path: string, href: string) {
  return href === "/dashboard" ? path === href : path.startsWith(href);
}

export function NavSamping() {
  const path = usePathname();
  const tautan = (m: (typeof menuUtama)[number]) => {
    const Ikon = m.ikon;
    const a = aktif(path, m.href);
    return (
      <Link
        key={m.href}
        href={m.href}
        className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-base font-semibold transition-colors ${
          a ? "bg-white text-tinta" : "text-coklat-100 hover:bg-white/10"
        }`}
        aria-current={a ? "page" : undefined}
      >
        <Ikon className="h-5 w-5" aria-hidden /> {m.label}
      </Link>
    );
  };
  return (
    <nav className="space-y-1" aria-label="Menu dashboard">
      {menuUtama.map(tautan)}
      <p className="px-4 pb-1 pt-5 text-xs font-bold uppercase tracking-wider text-coklat-300">Kelola</p>
      {menuKelola.map(tautan)}
    </nav>
  );
}

export function NavBawah() {
  const path = usePathname();
  const lainnyaAktif = menuKelola.some((m) => path.startsWith(m.href)) || path.startsWith("/dashboard/lainnya");
  const item = [...menuUtama, { href: "/dashboard/lainnya", label: "Lainnya", ikon: Menu }];
  return (
    <nav
      className="tanpa-cetak fixed inset-x-0 bottom-0 z-30 border-t border-coklat-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Menu bawah"
    >
      <ul className="grid grid-cols-5">
        {item.map((m) => {
          const Ikon = m.ikon;
          const a = m.href === "/dashboard/lainnya" ? lainnyaAktif : aktif(path, m.href);
          return (
            <li key={m.href}>
              <Link
                href={m.href}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                  a ? "text-coklat-700" : "text-stone-500"
                }`}
                aria-current={a ? "page" : undefined}
              >
                <span className={`inline-flex h-8 w-12 items-center justify-center rounded-full ${a ? "bg-coklat-100" : ""}`}>
                  <Ikon className="h-5 w-5" aria-hidden />
                </span>
                {m.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
