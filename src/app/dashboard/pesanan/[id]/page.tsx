import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MessageCircle, Phone, Trash2, Check, XCircle } from "lucide-react";
import { ambilSesi, urlDasar } from "@/lib/data";
import { hapusPesanan, ubahStatus } from "@/lib/actions/penjual";
import { Kartu, LencanaStatus, gayaTombol } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import {
  LABEL_METODE, LABEL_STATUS, URUTAN_STATUS, pesanStatusWa, rupiah, tampilWa, tanggalPanjang, tautanWa,
} from "@/lib/format";
import type { Pesanan } from "@/lib/types";

export const metadata: Metadata = { title: "Detail pesanan" };

export default async function DetailPesanan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, toko } = await ambilSesi();
  const { data } = await supabase
    .from("pesanan")
    .select("*, pesanan_item(id, produk_id, nama_produk, qty, harga)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const p = data as Pesanan;

  const pesanWa = pesanStatusWa({
    namaToko: toko.nama,
    namaPelanggan: p.nama_pelanggan,
    kode: p.kode,
    status: p.status,
    tanggal: p.tanggal_kirim,
    metode: p.metode,
    urlLacak: `${await urlDasar()}/lacak/${p.kode}`,
  });
  const indeks = URUTAN_STATUS.indexOf(p.status);

  let sisaKuota: { nama: string; sisa: number }[] = [];
  if (p.status === "dibatalkan") {
    const { data: kuota } = await supabase.rpc("sisa_kuota", { p_slug: toko.slug, p_tanggal: p.tanggal_kirim });
    const peta = new Map(((kuota ?? []) as { produk_id: string; sisa: number }[]).map((k) => [k.produk_id, k.sisa]));
    sisaKuota = (p.pesanan_item ?? [])
      .filter((i) => i.produk_id && peta.has(i.produk_id))
      .map((i) => ({ nama: i.nama_produk, sisa: peta.get(i.produk_id!)! }));
  }
  const berikutnya = indeks >= 0 && indeks < URUTAN_STATUS.length - 1 ? URUTAN_STATUS[indeks + 1] : null;

  return (
    <div className="space-y-5">
      <Link href="/dashboard/pesanan" className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-coklat-700">
        <ArrowLeft className="h-5 w-5" aria-hidden /> Kembali ke pesanan
      </Link>

      {p.status === "dibatalkan" && (
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-lg font-extrabold text-red-900">
            <XCircle className="h-6 w-6" aria-hidden />
            Dibatalkan {p.dibatalkan_oleh === "pelanggan" ? "oleh pelanggan" : p.dibatalkan_oleh === "penjual" ? "oleh penjual" : ""}
          </p>
          {p.dibatalkan_pada && (
            <p className="mt-1 text-base text-red-900">
              {new Date(p.dibatalkan_pada).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })}
            </p>
          )}
          {p.alasan_batal && <p className="mt-2 rounded-xl bg-white px-4 py-3 text-base">Alasan: {p.alasan_batal}</p>}
          {sisaKuota.length > 0 && (
            <div className="mt-3">
              <p className="text-base font-bold text-red-900">Sisa kuota {tanggalPanjang(p.tanggal_kirim)} sekarang:</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {sisaKuota.map((k) => (
                  <li key={k.nama} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3">
                    <span className="min-w-0 font-semibold">{k.nama}</span>
                    <span className="shrink-0 whitespace-nowrap text-lg font-extrabold">{k.sisa} porsi</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-red-900">Kuota ini sudah otomatis terbuka lagi untuk pelanggan lain.</p>
            </div>
          )}
        </div>
      )}

      <Kartu>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-stone-500">{p.kode}</p>
            <h1 className="text-2xl font-extrabold">{p.nama_pelanggan}</h1>
          </div>
          <LencanaStatus status={p.status} />
        </div>
        <dl className="mt-4 grid gap-3 text-base sm:grid-cols-2">
          <div><dt className="text-sm text-stone-500">Tanggal</dt><dd className="font-semibold">{tanggalPanjang(p.tanggal_kirim)}</dd></div>
          <div><dt className="text-sm text-stone-500">Cara terima</dt><dd className="font-semibold">{LABEL_METODE[p.metode]}</dd></div>
          <div><dt className="text-sm text-stone-500">WhatsApp</dt><dd className="font-semibold">{tampilWa(p.no_wa)}</dd></div>
          {p.alamat && <div><dt className="text-sm text-stone-500">Alamat</dt><dd className="font-semibold">{p.alamat}</dd></div>}
          {p.catatan && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-stone-500">Catatan pelanggan</dt>
              <dd className="rounded-xl bg-coklat-50 px-4 py-3 font-medium">{p.catatan}</dd>
            </div>
          )}
        </dl>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <a href={tautanWa(p.no_wa, pesanWa)} target="_blank" rel="noopener noreferrer" className={`${gayaTombol("coklat")} w-full`}>
            <MessageCircle className="h-5 w-5" aria-hidden /> Kabari pelanggan
          </a>
          <a href={`tel:+${p.no_wa}`} className={`${gayaTombol("garis")} w-full`}>
            <Phone className="h-5 w-5" aria-hidden /> Telepon
          </a>
        </div>
        <p className="mt-2 text-sm text-stone-500">Pesan WhatsApp otomatis menyesuaikan status pesanan saat ini.</p>
      </Kartu>

      <Kartu>
        <h2 className="mb-3 text-xl font-extrabold">Ubah status</h2>
        {berikutnya && (
          <form action={ubahStatus} className="mb-4">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="status" value={berikutnya} />
            <TombolKirim lebar teksProses="Mengubah...">
              <Check className="h-5 w-5" aria-hidden /> Tandai &quot;{LABEL_STATUS[berikutnya]}&quot;
            </TombolKirim>
          </form>
        )}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {[...URUTAN_STATUS, "dibatalkan" as const].map((s) => (
            <form key={s} action={ubahStatus}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="status" value={s} />
              <button
                disabled={s === p.status}
                className={`min-h-12 w-full rounded-xl border-2 px-2 text-sm font-semibold ${
                  s === p.status ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white hover:bg-coklat-50"
                }`}
              >
                {LABEL_STATUS[s]}
              </button>
            </form>
          ))}
        </div>
      </Kartu>

      <Kartu>
        <h2 className="mb-3 text-xl font-extrabold">Rincian pesanan</h2>
        <ul className="divide-y divide-coklat-100 text-base">
          {(p.pesanan_item ?? []).map((i) => (
            <li key={i.id} className="flex items-start justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block font-semibold">{i.nama_produk}</span>
                <span className="block text-sm text-stone-500">{i.qty} &times; {rupiah(i.harga)}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap font-bold">{rupiah(i.qty * i.harga)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t-2 border-tinta pt-3 text-xl font-extrabold">
          <span>Total</span><span>{rupiah(p.total)}</span>
        </div>
      </Kartu>

      <details className="rounded-2xl border-2 border-red-200 bg-white p-4">
        <summary className="cursor-pointer text-base font-semibold text-red-700">Hapus pesanan ini</summary>
        <p className="mt-2 text-base text-stone-600">Pesanan yang dihapus tidak bisa dikembalikan. Bila pelanggan membatalkan, sebaiknya pilih status &quot;Dibatalkan&quot;.</p>
        <form action={hapusPesanan} className="mt-3">
          <input type="hidden" name="id" value={p.id} />
          <TombolKirim varian="bahaya" teksProses="Menghapus...">
            <Trash2 className="h-5 w-5" aria-hidden /> Ya, hapus permanen
          </TombolKirim>
        </form>
      </details>
    </div>
  );
}
