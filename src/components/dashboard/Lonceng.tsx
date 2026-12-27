"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { jumlahBelumDibaca } from "@/lib/actions/notifikasi";

export function Lonceng({ awal, terang = false }: { awal: number; terang?: boolean }) {
  const [jumlah, setJumlah] = useState(awal);
  const path = usePathname();

  useEffect(() => setJumlah(awal), [awal]);
  useEffect(() => {
    let aktif = true;
    const perbarui = () => jumlahBelumDibaca().then((n) => aktif && setJumlah(n)).catch(() => {});
    perbarui();
    const t = setInterval(perbarui, 30_000);
    return () => {
      aktif = false;
      clearInterval(t);
    };
  }, [path]);

  return (
    <Link
      href="/dashboard/notifikasi"
      aria-label={jumlah ? `Notifikasi, ${jumlah} belum dibaca` : "Notifikasi"}
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 ${
        terang ? "border-white/20 text-white hover:bg-white/10" : "border-coklat-200 text-tinta"
      }`}
    >
      <Bell className="h-5 w-5" aria-hidden />
      {jumlah > 0 && (
        <span className="absolute right-0.5 top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white">
          {jumlah > 9 ? "9+" : jumlah}
        </span>
      )}
    </Link>
  );
}
