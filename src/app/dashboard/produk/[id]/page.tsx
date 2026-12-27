import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Trash2, Plus, CheckCircle2, Scale } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { hapusProduk } from "@/lib/actions/penjual";
import { JudulHalaman, Kartu, TombolTautan, gayaTombol } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import type { Bahan, Produk, Takaran } from "@/lib/types";
import { FormProduk } from "../FormProduk";
import { FormTakaran } from "../FormTakaran";

export const metadata: Metadata = { title: "Ubah produk" };

export default async function UbahProduk({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pesan?: string }>;
}) {
  const { id } = await params;
  const { pesan } = await searchParams;
  const { supabase } = await ambilSesi();

  const [{ data: produk }, { data: bahan }, { data: takaran }, { data: semuaProduk }] = await Promise.all([
    supabase.from("produk").select("*").eq("id", id).maybeSingle(),
    supabase.from("bahan").select("*").order("nama"),
    supabase.from("takaran").select("*").eq("produk_id", id),
    supabase.from("produk").select("nama"),
  ]);
  if (!produk) notFound();
  const p = produk as Produk;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/dashboard/produk" className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-coklat-700">
        <ArrowLeft className="h-5 w-5" aria-hidden /> Kembali ke produk
      </Link>
      <JudulHalaman judul={p.nama} />

      {pesan === "tersimpan" && (
        <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-lg font-extrabold text-emerald-900">
            <CheckCircle2 className="h-6 w-6" aria-hidden /> Produk tersimpan
          </p>
          <p className="mt-1 text-base text-emerald-900">Lanjutkan dengan salah satu pilihan ini:</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <a href="#takaran" className={`${gayaTombol("coklat")} whitespace-nowrap`}>
              <Scale className="h-5 w-5" aria-hidden /> Isi takaran
            </a>
            <TombolTautan href="/dashboard/produk/baru" varian="garis" className="whitespace-nowrap">
              <Plus className="h-5 w-5" aria-hidden /> Tambah produk lain
            </TombolTautan>
            <TombolTautan href="/dashboard/produk" varian="hantu">Selesai</TombolTautan>
          </div>
        </div>
      )}

      <Kartu>
        <h2 className="mb-4 text-xl font-extrabold">Data produk</h2>
        <FormProduk produk={p} daftarNama={(semuaProduk ?? []).map((x) => x.nama as string)} />
      </Kartu>

      <Kartu className="scroll-mt-24">
        <h2 id="takaran" className="mb-4 scroll-mt-24 text-xl font-extrabold">Takaran bahan utama <span className="text-base font-semibold text-stone-500">(opsional)</span></h2>
        <FormTakaran produkId={p.id} hasilPerAdonan={p.hasil_per_adonan} bahan={(bahan ?? []) as Bahan[]} takaran={(takaran ?? []) as Takaran[]} />
      </Kartu>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <TombolTautan href="/dashboard/produk/baru" varian="garis">
          <Plus className="h-5 w-5" aria-hidden /> Tambah produk lain
        </TombolTautan>
        <TombolTautan href="/dashboard/produk" varian="hantu">
          <ArrowLeft className="h-5 w-5" aria-hidden /> Kembali ke daftar produk
        </TombolTautan>
      </div>

      <details className="rounded-2xl border-2 border-red-200 bg-white p-4">
        <summary className="cursor-pointer text-base font-semibold text-red-700">Hapus produk</summary>
        <p className="mt-2 text-base text-stone-600">
          Riwayat pesanan tetap tersimpan. Bila hanya ingin berhenti menjual sementara, cukup hilangkan centang &quot;Tampilkan di halaman toko&quot;.
        </p>
        <form action={hapusProduk} className="mt-3">
          <input type="hidden" name="id" value={p.id} />
          <TombolKirim varian="bahaya" teksProses="Menghapus..."><Trash2 className="h-5 w-5" aria-hidden /> Ya, hapus produk</TombolKirim>
        </form>
      </details>
    </div>
  );
}