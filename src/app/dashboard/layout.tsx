import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";
import { NavBawah, NavSamping } from "@/components/dashboard/Navigasi";
import { ambilSesi } from "@/lib/data";
import { keluar } from "@/lib/actions/auth";
import { Lonceng } from "@/components/dashboard/Lonceng";

export default async function LayoutDashboard({ children }: { children: React.ReactNode }) {
  const { toko, supabase } = await ambilSesi();
  const { count: belumDibaca } = await supabase
    .from("notifikasi")
    .select("id", { count: "exact", head: true })
    .eq("dibaca", false);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[272px_1fr]">
      {/* Samping (laptop) */}
      <aside className="tanpa-cetak sticky top-0 hidden h-dvh flex-col bg-tinta p-5 lg:flex">
        <div className="flex items-start justify-between gap-2">
          <Logo href="/dashboard" terang subjudul={toko.nama} />
          <Lonceng awal={belumDibaca ?? 0} terang />
        </div>
          <div className="tanpa-scrollbar mt-8 flex-1 overflow-y-auto">
          <NavSamping />
        </div>
        <div className="space-y-1 border-t border-white/10 pt-4">
          <a
            href={`/toko/${toko.slug}`}
            target="_blank"
            className="flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-coklat-100 hover:bg-white/10"
          >
            <ExternalLink className="h-4 w-4" aria-hidden /> Lihat halaman toko
          </a>
          <form action={keluar}>
            <button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-semibold text-coklat-100 hover:bg-white/10">
              <LogOut className="h-4 w-4" aria-hidden /> Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Atas (HP) */}
      <div className="min-w-0">
        <header className="tanpa-cetak sticky top-0 z-20 flex items-center justify-between border-b border-coklat-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <Logo href="/dashboard" ukuran={32} subjudul={toko.nama} />
          <div className="flex items-center gap-2">
          <Lonceng awal={belumDibaca ?? 0} />
          <a
            href={`/toko/${toko.slug}`}
            target="_blank"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-coklat-200 px-3 text-sm font-semibold"
          >
            <ExternalLink className="h-4 w-4" aria-hidden /> Toko
          </a>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 sm:px-6 lg:pb-12 lg:pt-8">{children}</main>
      </div>

      <NavBawah />
    </div>
  );
}
