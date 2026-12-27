import type { Metadata } from "next";
import Link from "next/link";
import { Check, MessageCircle, Copy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { Kartu, LencanaStatus, Notif, TombolTautan } from "@/components/ui";
import { LABEL_METODE, LABEL_STATUS, URUTAN_STATUS, rupiah, tanggalPanjang, tautanWa } from "@/lib/format";
import type { HasilLacak } from "@/lib/types";
import { TombolSalin } from "./TombolSalin";
import { FormBatal } from "./FormBatal";

export const metadata: Metadata = { title: "Status pesanan" };
export const dynamic = "force-dynamic";

export default async function HalamanStatus({
  params,
  searchParams,
}: {
  params: Promise<{ kode: string }>;
  searchParams: Promise<{ baru?: string; batal?: string }>;
}) {
  const { kode } = await params;
  const { baru, batal } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.rpc("lacak_pesanan", { p_kode: decodeURIComponent(kode) });
  const p = data as HasilLacak | null;

  if (!p) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 px-4 text-center">
        <Logo ukuran={44} />
        <Notif ok={false}>Kode pesanan &quot;{decodeURIComponent(kode)}&quot; tidak ditemukan. Periksa lagi hurufnya.</Notif>
        <TombolTautan href="/lacak" varian="garis">Coba kode lain</TombolTautan>
      </div>
    );
  }

  const indeksSekarang = URUTAN_STATUS.indexOf(p.status);
  const pesanKonfirmasi =
    `Halo ${p.toko.nama}, saya ${p.nama_pelanggan} baru saja memesan dengan kode *${p.kode}* ` +
    `untuk ${tanggalPanjang(p.tanggal_kirim)}. Total ${rupiah(p.total)}. Terima kasih!`;

  return (
    <div className="min-h-dvh">
      <header className="bg-tinta text-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <Logo terang ukuran={32} />
          <Link href={`/toko/${p.toko.slug}`} className="text-sm font-semibold text-coklat-200 underline underline-offset-4">
            {p.toko.nama}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        {baru && (
          <Kartu className="border-2 border-emerald-200 bg-emerald-50">
            <p className="text-lg font-extrabold text-emerald-900">Pesanan berhasil dikirim!</p>
            <p className="mt-1 text-base text-emerald-900">
              Simpan kode di bawah untuk mengecek status. Kirim konfirmasi ke penjual agar pesanan cepat diproses.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <a
                href={tautanWa(p.toko.no_wa, pesanKonfirmasi)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-5 w-5" aria-hidden /> Konfirmasi via WhatsApp
              </a>
              <TombolSalin teks={p.kode}><Copy className="h-5 w-5" aria-hidden /> Salin kode</TombolSalin>
            </div>
          </Kartu>
        )}

        <Kartu>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-stone-500">Kode pesanan</p>
              <p className="text-2xl font-extrabold tracking-wider">{p.kode}</p>
            </div>
            <LencanaStatus status={p.status} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-base">
            <div><dt className="text-sm text-stone-500">Atas nama</dt><dd className="font-semibold">{p.nama_pelanggan}</dd></div>
            <div><dt className="text-sm text-stone-500">Cara terima</dt><dd className="font-semibold">{LABEL_METODE[p.metode]}</dd></div>
            <div className="col-span-2"><dt className="text-sm text-stone-500">Tanggal</dt><dd className="font-semibold">{tanggalPanjang(p.tanggal_kirim)}</dd></div>
          </dl>
        </Kartu>

        {batal && p.status === "dibatalkan" && (
          <Notif ok>Pesanan berhasil dibatalkan. Penjual sudah menerima pemberitahuan.</Notif>
        )}

        {p.status === "dibatalkan" ? (
          <Notif ok={false}>
            Pesanan ini dibatalkan{p.dibatalkan_oleh === "pelanggan" ? " oleh pemesan" : p.dibatalkan_oleh === "penjual" ? " oleh penjual" : ""}.
            Hubungi penjual bila ada pertanyaan.
          </Notif>
        ) : (
          <Kartu>
            <h2 className="mb-4 text-lg font-extrabold">Perjalanan pesanan</h2>
            <ol className="space-y-4">
              {URUTAN_STATUS.map((s, i) => {
                const selesai = i <= indeksSekarang;
                return (
                  <li key={s} className="flex items-center gap-4">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                        selesai ? "border-coklat-700 bg-coklat-700 text-white" : "border-coklat-200 bg-white text-stone-400"
                      }`}
                    >
                      {selesai ? <Check className="h-5 w-5" aria-hidden /> : i + 1}
                    </span>
                    <span className={`text-base ${i === indeksSekarang ? "font-extrabold" : selesai ? "font-semibold" : "text-stone-500"}`}>
                      {LABEL_STATUS[s]}
                      {i === indeksSekarang && <span className="ml-2 text-sm font-semibold text-coklat-700">(sekarang)</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Kartu>
        )}

        <Kartu>
          <h2 className="mb-3 text-lg font-extrabold">Rincian</h2>
          <ul className="divide-y divide-coklat-100 text-base">
            {p.item.map((it, i) => (
              <li key={i} className="flex items-start justify-between gap-3 py-2.5">
                <span className="min-w-0">
                  <span className="block font-semibold">{it.nama}</span>
                  <span className="block text-sm text-stone-500">{it.qty} &times; {rupiah(it.harga)}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap font-bold">{rupiah(it.qty * it.harga)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t-2 border-tinta pt-3 text-lg font-extrabold">
            <span>Total</span><span>{rupiah(p.total)}</span>
          </div>
        </Kartu>

        {p.status !== "dibatalkan" && (
          <Kartu>
            <h2 className="text-lg font-extrabold">Ingin membatalkan?</h2>
            {p.bisa_batal ? (
              <>
                <p className="mb-4 mt-1 text-base text-stone-600">
                  Pesanan masih bisa Anda batalkan sendiri sampai sehari sebelum tanggal pesanan, selama penjual belum memprosesnya.
                </p>
                <FormBatal kode={p.kode} />
              </>
            ) : (
              <p className="mt-1 text-base text-stone-600">
                Pesanan sudah diproses penjual atau sudah memasuki hari-H, jadi tidak bisa dibatalkan sendiri.
                Silakan hubungi penjual lewat WhatsApp di bawah.
              </p>
            )}
          </Kartu>
        )}

        <a
          href={tautanWa(p.toko.no_wa, `Halo ${p.toko.nama}, saya mau tanya pesanan ${p.kode}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-tinta bg-white font-semibold"
        >
          <MessageCircle className="h-5 w-5" aria-hidden /> Tanya penjual
        </a>
      </main>
    </div>
  );
}
