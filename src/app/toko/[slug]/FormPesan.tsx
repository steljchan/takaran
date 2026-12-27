"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { Minus, Plus, CalendarDays, ShoppingBag, User, Loader2 } from "lucide-react";
import { buatPesanan, cekKuota } from "@/lib/actions/publik";
import { rupiah, tanggalPanjang, tambahHari } from "@/lib/format";

const TAMPIL_AWAL = 14;

function labelTanggal(t: string, hariIni: string) {
  const [y, m, d] = t.split("-").map(Number);
  const tgl = new Date(Date.UTC(y, m - 1, d));
  const atas = t === hariIni ? "Hari ini" : t === tambahHari(hariIni, 1) ? "Besok" : tgl.toLocaleDateString("id-ID", { weekday: "short", timeZone: "UTC" });
  const bawah = tgl.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
  return { atas, bawah };
}
import type { TokoPublik } from "@/lib/types";
import { Input, Label, Notif, Textarea } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { LogoIkon } from "@/components/Logo";

function JudulLangkah({ nomor, ikon: Ikon, children }: { nomor: number; ikon: typeof CalendarDays; children: string }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-xl font-extrabold">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-coklat-700 text-base text-white">
        {nomor}
      </span>
      <Ikon className="h-5 w-5 text-coklat-700" aria-hidden />
      {children}
    </h2>
  );
}

export function FormPesan({ toko, tanggalBuka, hariIni }: { toko: TokoPublik; tanggalBuka: string[]; hariIni: string }) {
  const [hasil, aksi] = useActionState(buatPesanan, null);
  const [tanggal, setTanggal] = useState("");
  const [kuota, setKuota] = useState<Record<string, number>>({});
  const [memuatKuota, mulai] = useTransition();
  const [jumlah, setJumlah] = useState<Record<string, number>>({});
  const [metode, setMetode] = useState<"ambil" | "antar">("ambil");
  const [semuaTanggal, setSemuaTanggal] = useState(false);

  useEffect(() => {
    if (!tanggal) return;
    mulai(async () => {
      const sisa = await cekKuota(toko.slug, tanggal);
      setKuota(sisa);
      setJumlah((lama) => {
        const baru: Record<string, number> = {};
        for (const [id, q] of Object.entries(lama)) {
          const batas = sisa[id] ?? 0;
          if (Math.min(q, batas) > 0) baru[id] = Math.min(q, batas);
        }
        return baru;
      });
    });
  }, [tanggal, toko.slug]);

  const kuotaSiap = tanggal !== "" && !memuatKuota;
  const menuTampil = kuotaSiap ? toko.produk.filter((p) => p.id in kuota) : toko.produk;

  const item = useMemo(
    () => Object.entries(jumlah).filter(([, q]) => q > 0).map(([produk_id, qty]) => ({ produk_id, qty })),
    [jumlah],
  );
  const total = item.reduce((s, i) => s + i.qty * (toko.produk.find((p) => p.id === i.produk_id)?.harga ?? 0), 0);
  const totalPorsi = item.reduce((s, i) => s + i.qty, 0);

  function ubah(id: string, nilai: number) {
    const batas = kuota[id] ?? 0;
    const q = Math.max(0, Math.min(Math.floor(nilai) || 0, batas));
    setJumlah((lama) => ({ ...lama, [id]: q }));
  }

  if (toko.produk.length === 0) {
    return <Notif ok={false}>Toko ini belum menampilkan menu. Silakan hubungi penjual lewat WhatsApp.</Notif>;
  }

  return (
    <form action={aksi} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
      <input type="hidden" name="slug" value={toko.slug} />
      <input type="hidden" name="item" value={JSON.stringify(item)} />

      <div className="space-y-6">
        {/* tanggal */}
        <section className="rounded-2xl border border-coklat-100 bg-white p-5 shadow-kartu">
          <JudulLangkah nomor={1} ikon={CalendarDays}>Pilih tanggal</JudulLangkah>
          <input type="hidden" name="tanggal" value={tanggal} />
          {tanggalBuka.length === 0 ? (
            <p className="rounded-xl bg-coklat-50 px-4 py-3 text-base text-coklat-900">
              Penjual belum membuka jadwal pesanan dalam waktu dekat. Silakan tanya lewat tombol WhatsApp di atas.
            </p>
          ) : (
            <>
              <p className="mb-3 text-base text-stone-600">Hanya tanggal penjual buka yang ditampilkan.</p>
              <div className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-5 lg:grid-cols-7" role="radiogroup" aria-label="Tanggal pesanan">
                {(semuaTanggal ? tanggalBuka : tanggalBuka.slice(0, TAMPIL_AWAL)).map((t) => {
                  const { atas, bawah } = labelTanggal(t, hariIni);
                  const dipilih = tanggal === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={dipilih}
                      onClick={() => setTanggal(t)}
                      className={`flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-1 leading-tight ${
                        dipilih ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white hover:bg-coklat-50"
                      }`}
                    >
                      <span className={`text-sm font-semibold ${dipilih ? "text-coklat-200" : "text-stone-500"}`}>{atas}</span>
                      <span className="text-base font-bold">{bawah}</span>
                    </button>
                  );
                })}
              </div>
              {!semuaTanggal && tanggalBuka.length > TAMPIL_AWAL && (
                <button type="button" onClick={() => setSemuaTanggal(true)} className="mt-3 text-base font-semibold text-coklat-700 underline underline-offset-4">
                  Tampilkan {tanggalBuka.length - TAMPIL_AWAL} tanggal lainnya
                </button>
              )}
              {tanggal && (
                <p className="mt-3 text-base font-semibold text-coklat-700">
                  {tanggalPanjang(tanggal)}
                  {memuatKuota && <Loader2 className="ml-2 inline h-4 w-4 animate-spin" aria-label="Memuat kuota" />}
                </p>
              )}
            </>
          )}
        </section>

        {/* menu */}
        <section className="rounded-2xl border border-coklat-100 bg-white p-5 shadow-kartu">
          <JudulLangkah nomor={2} ikon={ShoppingBag}>Pilih menu</JudulLangkah>
          {!tanggal && (
            <p className="mb-4 rounded-xl bg-coklat-50 px-4 py-3 text-base text-coklat-800">
              Pilih tanggal dulu supaya menu dan sisa kuotanya terlihat.
            </p>
          )}
          {kuotaSiap && menuTampil.length === 0 && (
            <p className="mb-4 rounded-xl bg-coklat-50 px-4 py-3 text-base text-coklat-900">
              Belum ada menu yang dijual pada tanggal ini. Pilih tanggal lain.
            </p>
          )}
          {kuotaSiap && menuTampil.length > 0 && menuTampil.length < toko.produk.length && (
            <p className="mb-4 text-base text-stone-600">Menu yang dijual pada {tanggalPanjang(tanggal)}:</p>
          )}
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {menuTampil.map((p) => {
              const sisa = kuota[p.id];
              const q = jumlah[p.id] ?? 0;
              const penuh = tanggal !== "" && !memuatKuota && (sisa ?? 0) === 0;
              const nonaktif = !tanggal || memuatKuota || penuh;
              return (
                <li
                  key={p.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border-2 ${q > 0 ? "border-coklat-600" : "border-coklat-100"} bg-white`}
                >
                  <div className={`w-full bg-coklat-100 ${p.foto_url ? "aspect-[4/3]" : "h-20"}`}>
                    {p.foto_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.foto_url} alt={p.nama} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <LogoIkon ukuran={40} className="opacity-80" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-lg font-bold leading-snug">{p.nama}</h3>
                    {p.deskripsi && <p className="mt-1 text-base text-stone-600">{p.deskripsi}</p>}
                    <p className="mt-2 text-xl font-extrabold text-coklat-700">{rupiah(p.harga)}</p>
                    <p className="mt-1 text-sm font-medium text-stone-500">
                      {!tanggal ? "Sisa kuota tampil setelah memilih tanggal" : penuh ? "Penuh untuk tanggal ini" : sisa !== undefined ? `Sisa ${sisa} porsi` : "Memuat..."}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => ubah(p.id, q - 1)}
                        disabled={nonaktif || q === 0}
                        aria-label={`Kurangi ${p.nama}`}
                        className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-tinta text-tinta disabled:opacity-30"
                      >
                        <Minus className="h-5 w-5" />
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        aria-label={`Jumlah ${p.nama}`}
                        min={0}
                        max={sisa ?? 0}
                        value={q}
                        disabled={nonaktif}
                        onChange={(e) => ubah(p.id, Number(e.target.value))}
                        className="h-12 w-20 rounded-xl border-2 border-coklat-200 text-center text-lg font-bold disabled:bg-stone-100"
                      />
                      <button
                        type="button"
                        onClick={() => ubah(p.id, q + 1)}
                        disabled={nonaktif || q >= (sisa ?? 0)}
                        aria-label={`Tambah ${p.nama}`}
                        className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-tinta text-white disabled:opacity-30"
                      >
                        <Plus className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* data pemesan */}
        <section className="rounded-2xl border border-coklat-100 bg-white p-5 shadow-kartu">
          <JudulLangkah nomor={3} ikon={User}>Data pemesan</JudulLangkah>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="nama">Nama</Label>
              <Input id="nama" name="nama" required autoComplete="name" placeholder="Nama Anda" />
            </div>
            <div>
              <Label htmlFor="no_wa">Nomor WhatsApp</Label>
              <Input id="no_wa" name="no_wa" required inputMode="tel" autoComplete="tel" placeholder="081234567890" />
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="mb-2 text-base font-semibold">Cara terima pesanan</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["ambil", "antar"] as const).map((m) => (
                <label
                  key={m}
                  className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 px-3 text-center text-base font-semibold leading-tight ${
                    metode === m ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="metode"
                    value={m}
                    checked={metode === m}
                    onChange={() => setMetode(m)}
                    className="sr-only"
                  />
                  {m === "ambil" ? "Ambil sendiri" : "Diantar"}
                </label>
              ))}
            </div>
          </fieldset>

          {metode === "antar" && (
            <div className="mt-4">
              <Label htmlFor="alamat">Alamat pengantaran</Label>
              <Textarea id="alamat" name="alamat" required placeholder="Jalan, nomor rumah, patokan" />
            </div>
          )}
          <div className="mt-4">
            <Label htmlFor="catatan" bantuan="Opsional. Contoh: sambal dipisah, jam 10 pagi.">Catatan</Label>
            <Textarea id="catatan" name="catatan" />
          </div>
        </section>
      </div>

      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-coklat-200 bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,.08)] lg:sticky lg:inset-x-auto lg:bottom-auto lg:top-6 lg:rounded-2xl lg:border lg:shadow-kartu">
        <div className="mx-auto max-w-6xl lg:max-w-none">
          <h2 className="hidden text-lg font-extrabold lg:block">Ringkasan pesanan</h2>
          <ul className="hidden space-y-2 py-3 text-base lg:block">
            {item.length === 0 && <li className="text-stone-500">Belum ada menu dipilih.</li>}
            {item.map((i) => {
              const p = toko.produk.find((x) => x.id === i.produk_id)!;
              return (
                <li key={i.produk_id} className="flex justify-between gap-3">
                  <span>{i.qty} &times; {p.nama}</span>
                  <span className="font-semibold">{rupiah(i.qty * p.harga)}</span>
                </li>
              );
            })}
          </ul>
          {hasil && !hasil.ok && <div className="mb-3"><Notif ok={false}>{hasil.pesan}</Notif></div>}
          <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-stretch">
            <div className="lg:flex lg:items-center lg:justify-between lg:border-t lg:border-coklat-100 lg:pt-3">
              <p className="text-sm text-stone-500">{totalPorsi} porsi &middot; Total</p>
              <p className="text-2xl font-extrabold">{rupiah(total)}</p>
            </div>
            <TombolKirim varian="coklat" teksProses="Mengirim..." disabled={item.length === 0} className="lg:w-full">
              Kirim pesanan
            </TombolKirim>
          </div>
        </div>
      </aside>
    </form>
  );
}
