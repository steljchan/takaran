import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, MapPin, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { hariIni, tampilWa, tautanWa, teksBatasPesan } from "@/lib/format";
import type { TokoPublik } from "@/lib/types";
import { FormPesan } from "./FormPesan";

async function ambilToko(slug: string): Promise<TokoPublik | null> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("toko_publik", { p_slug: slug });
  return (data as TokoPublik | null) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const toko = await ambilToko((await params).slug);
  return { title: toko ? `Pesan di ${toko.nama}` : "Toko tidak ditemukan" };
}

export default async function HalamanToko({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const toko = await ambilToko(slug);
  if (!toko) notFound();

  const supabase = await createClient();
  const { data: buka } = await supabase.rpc("tanggal_buka", { p_slug: slug, p_hari: 60 });
  const tanggalBuka = ((buka ?? []) as { tanggal: string }[]).map((b) => String(b.tanggal).slice(0, 10));
  const batas = teksBatasPesan(toko.batas_hari, toko.batas_jam);

  return (
    <div className="min-h-dvh pb-36 lg:pb-10">
      <header className="bg-tinta text-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <Logo terang ukuran={32} />
            <a
              href={tautanWa(toko.no_wa, `Halo ${toko.nama}, saya mau tanya tentang pesanan.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20"
            >
              <MessageCircle className="h-5 w-5" aria-hidden /> Tanya via WA
            </a>
          </div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">{toko.nama}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-coklat-200">
            <span>WA {tampilWa(toko.no_wa)}</span>
            {toko.alamat && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" aria-hidden /> {toko.alamat}
              </span>
            )}
            {batas && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4" aria-hidden /> Pesanan ditutup {batas}
              </span>
            )}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <FormPesan toko={toko} tanggalBuka={tanggalBuka} hariIni={hariIni()} />
      </main>
    </div>
  );
}
