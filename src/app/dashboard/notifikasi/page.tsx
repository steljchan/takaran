import type { Metadata } from "next";
import { BellOff, XCircle } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { tandaiSemuaDibaca } from "@/lib/actions/notifikasi";
import { JudulHalaman, Kosong } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import type { Notifikasi } from "@/lib/types";

export const metadata: Metadata = { title: "Notifikasi" };

function waktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
  });
}

export default async function HalamanNotifikasi() {
  const { supabase } = await ambilSesi();
  const { data } = await supabase.from("notifikasi").select("*").order("dibuat_pada", { ascending: false }).limit(50);
  const daftar = (data ?? []) as Notifikasi[];
  const adaBaru = daftar.some((n) => !n.dibaca);

  return (
    <div>
      <JudulHalaman
        judul="Notifikasi"
        keterangan="Pemberitahuan saat pelanggan membatalkan pesanan. Ketuk untuk melihat rekap pesanannya."
        aksi={adaBaru ? (
          <form action={tandaiSemuaDibaca}>
            <TombolKirim varian="garis" teksProses="Menandai...">Tandai semua dibaca</TombolKirim>
          </form>
        ) : undefined}
      />
      {daftar.length === 0 ? (
        <Kosong judul="Belum ada notifikasi" keterangan="Bila ada pelanggan yang membatalkan pesanan, pemberitahuannya muncul di sini." />
      ) : (
        <ul className="space-y-3">
          {daftar.map((n) => (
            <li key={n.id}>
              <a
                href={`/dashboard/notifikasi/buka?id=${n.id}`}
                className={`flex gap-3 rounded-2xl border p-4 shadow-kartu ${
                  n.dibaca ? "border-coklat-100 bg-white" : "border-2 border-red-200 bg-red-50"
                }`}
              >
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${n.dibaca ? "bg-stone-100 text-stone-500" : "bg-red-600 text-white"}`}>
                  {n.jenis === "pembatalan" ? <XCircle className="h-5 w-5" aria-hidden /> : <BellOff className="h-5 w-5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-bold">{n.judul}</span>
                    <span className="text-sm text-stone-500">{waktu(n.dibuat_pada)}</span>
                  </span>
                  <span className="mt-1 block text-base text-stone-700">{n.isi}</span>
                  {!n.dibaca && <span className="mt-2 inline-block text-sm font-semibold text-red-700">Baru &middot; ketuk untuk lihat rekap</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
