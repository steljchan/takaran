import Link from "next/link";
import type { Metadata } from "next";
import { Search, Truck, Store } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { Input, JudulHalaman, Kosong, LencanaStatus, Notif } from "@/components/ui";
import { LABEL_STATUS, rupiah, tanggalPendek } from "@/lib/format";
import type { Pesanan, StatusPesanan } from "@/lib/types";

export const metadata: Metadata = { title: "Pesanan" };

const FILTER: { nilai: string; label: string }[] = [
  { nilai: "aktif", label: "Aktif" },
  { nilai: "diterima", label: LABEL_STATUS.diterima },
  { nilai: "diproses", label: LABEL_STATUS.diproses },
  { nilai: "siap", label: LABEL_STATUS.siap },
  { nilai: "selesai", label: LABEL_STATUS.selesai },
  { nilai: "dibatalkan", label: LABEL_STATUS.dibatalkan },
  { nilai: "semua", label: "Semua" },
];

export default async function HalamanPesanan({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; tanggal?: string; q?: string; pesan?: string }>;
}) {
  const { supabase } = await ambilSesi();
  const { status = "aktif", tanggal, q, pesan } = await searchParams;

  let kueri = supabase
    .from("pesanan")
    .select("id, kode, nama_pelanggan, tanggal_kirim, metode, status, total, pesanan_item(nama_produk, qty)")
    .order("tanggal_kirim", { ascending: status !== "selesai" && status !== "semua" })
    .order("dibuat_pada", { ascending: false })
    .limit(100);

  if (status === "aktif") kueri = kueri.in("status", ["diterima", "diproses", "siap"]);
  else if (status !== "semua") kueri = kueri.eq("status", status as StatusPesanan);
  if (tanggal && /^\d{4}-\d{2}-\d{2}$/.test(tanggal)) kueri = kueri.eq("tanggal_kirim", tanggal);
  if (q) {
    const aman = q.replace(/[%,()]/g, " ").trim();
    if (aman) kueri = kueri.or(`nama_pelanggan.ilike.%${aman}%,kode.ilike.%${aman}%`);
  }

  const { data } = await kueri;
  const daftar = (data ?? []) as Pesanan[];

  const tautanFilter = (nilai: string) => {
    const p = new URLSearchParams();
    p.set("status", nilai);
    if (tanggal) p.set("tanggal", tanggal);
    if (q) p.set("q", q);
    return `/dashboard/pesanan?${p.toString()}`;
  };

  return (
    <div>
      <JudulHalaman judul="Pesanan" keterangan="Ketuk pesanan untuk mengubah status atau mengabari pelanggan." />
      {pesan === "terhapus" && <div className="mb-4"><Notif ok>Pesanan dihapus.</Notif></div>}

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTER.map((f) => (
          <Link
            key={f.nilai}
            href={tautanFilter(f.nilai)}
            className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 text-base font-semibold ${
              status === f.nilai ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white text-tinta"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_200px_auto]">
        <input type="hidden" name="status" value={status} />
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari nama atau kode" className="pl-12" aria-label="Cari pesanan" />
        </div>
        <Input name="tanggal" type="date" defaultValue={tanggal} aria-label="Filter tanggal" />
        <div className="flex gap-2">
          <button className="min-h-12 flex-1 rounded-xl bg-tinta px-5 font-semibold text-white sm:flex-none">Cari</button>
          {(q || tanggal) && (
            <Link href={tautanFilter(status).split("&")[0]} className="inline-flex min-h-12 items-center rounded-xl border-2 border-coklat-200 px-4 font-semibold">
              Reset
            </Link>
          )}
        </div>
      </form>

      {daftar.length === 0 ? (
        <Kosong judul="Tidak ada pesanan" keterangan="Coba ganti filter, atau bagikan link toko ke pelanggan." />
      ) : (
        <ul className="space-y-3">
          {daftar.map((p) => (
            <li key={p.id}>
              <Link
                href={`/dashboard/pesanan/${p.id}`}
                className="block rounded-2xl border border-coklat-100 bg-white p-4 shadow-kartu hover:border-coklat-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold">{p.nama_pelanggan}</p>
                    <p className="text-sm font-medium text-stone-500">{p.kode}</p>
                  </div>
                  <LencanaStatus status={p.status} />
                </div>
                <p className="mt-2 line-clamp-2 text-base text-stone-700">
                  {(p.pesanan_item ?? []).map((i) => `${i.qty} ${i.nama_produk}`).join(", ")}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-base">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    {p.metode === "antar" ? <Truck className="h-5 w-5" aria-hidden /> : <Store className="h-5 w-5" aria-hidden />}
                    {tanggalPendek(p.tanggal_kirim)}
                  </span>
                  <span className="text-lg font-extrabold">{rupiah(p.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
