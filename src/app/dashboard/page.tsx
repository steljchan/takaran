import Link from "next/link";
import { ArrowRight, ClipboardList, Wallet, CalendarClock, Inbox, XCircle } from "lucide-react";
import { ambilSesi, urlDasar } from "@/lib/data";
import { Kartu, Kosong, LencanaStatus, Notif, TombolTautan } from "@/components/ui";
import { TautanToko } from "@/components/dashboard/TautanToko";
import { akhirBulan, awalBulan, hariIni, rupiah, tambahHari, tanggalPendek } from "@/lib/format";
import type { Pesanan } from "@/lib/types";

export default async function BerandaDashboard({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const { supabase, toko } = await ambilSesi();
  const { pesan } = await searchParams;
  const hari = hariIni();

  const [{ data: mendatang }, { data: bulanIni }, { count: jumlahProduk }, { count: perluDiproses }, { data: notifBaru }] = await Promise.all([
    supabase
      .from("pesanan")
      .select("id, kode, nama_pelanggan, tanggal_kirim, status, total, metode")
      .gte("tanggal_kirim", hari)
      .lte("tanggal_kirim", tambahHari(hari, 6))
      .neq("status", "dibatalkan")
      .order("tanggal_kirim")
      .limit(8),
    supabase
      .from("pesanan")
      .select("total, pesanan_item(nama_produk, qty)")
      .gte("tanggal_kirim", awalBulan(hari))
      .lte("tanggal_kirim", akhirBulan(hari))
      .neq("status", "dibatalkan"),
    supabase.from("produk").select("id", { count: "exact", head: true }),
    supabase.from("pesanan").select("id", { count: "exact", head: true }).eq("status", "diterima"),
    supabase.from("notifikasi").select("id, judul, isi").eq("dibaca", false).order("dibuat_pada", { ascending: false }).limit(3),
  ]);

  const pendapatan = (bulanIni ?? []).reduce((s, p) => s + p.total, 0);
  const terlaris = new Map<string, number>();
  for (const p of bulanIni ?? []) for (const i of p.pesanan_item as { nama_produk: string; qty: number }[]) {
    terlaris.set(i.nama_produk, (terlaris.get(i.nama_produk) ?? 0) + i.qty);
  }
  const top = [...terlaris.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const pesananBesok = (mendatang ?? []).filter((p) => p.tanggal_kirim === tambahHari(hari, 1)).length;
  const urlToko = `${await urlDasar()}/toko/${toko.slug}`;

  const statistik = [
    { label: "Perlu dikonfirmasi", nilai: String(perluDiproses ?? 0), ikon: Inbox, href: "/dashboard/pesanan?status=diterima" },
    { label: "Pesanan besok", nilai: String(pesananBesok), ikon: CalendarClock, href: "/dashboard/produksi" },
    { label: "Pendapatan bulan ini", nilai: rupiah(pendapatan), ikon: Wallet, href: "/dashboard/pesanan" },
    { label: "Pesanan bulan ini", nilai: String(bulanIni?.length ?? 0), ikon: ClipboardList, href: "/dashboard/pesanan" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-base text-stone-600">Selamat datang,</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{toko.nama}</h1>
      </div>

      {pesan === "selamat-datang" && <Notif ok>Toko Anda sudah jadi! Tambahkan produk, lalu bagikan link toko ke pelanggan.</Notif>}

      {(notifBaru ?? []).length > 0 && (
        <div className="space-y-2">
          {(notifBaru ?? []).map((n) => (
            <a
              key={n.id}
              href={`/dashboard/notifikasi/buka?id=${n.id}`}
              className="flex items-start gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4"
            >
              <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-600" aria-hidden />
              <span>
                <span className="block text-base font-bold text-red-900">{n.judul}</span>
                <span className="mt-0.5 block text-base text-red-900">{n.isi}</span>
                <span className="mt-1 block text-sm font-semibold text-red-700 underline underline-offset-4">Lihat rekap pesanan</span>
              </span>
            </a>
          ))}
        </div>
      )}

      {(jumlahProduk ?? 0) === 0 && (
        <Kartu className="border-2 border-coklat-200">
          <h2 className="text-xl font-extrabold">Mulai dalam 4 langkah</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-base text-stone-700">
            <li>Tambahkan produk yang dijual beserta kuota hariannya.</li>
            <li>Atur jadwal jualan: setiap hari, hari tertentu, atau tanggal pilihan.</li>
            <li>(Opsional) Isi bahan utama dan takaran per adonan.</li>
            <li>Bagikan link toko ke status atau grup WhatsApp.</li>
          </ol>
          <div className="mt-5">
            <TombolTautan href="/dashboard/produk/baru" varian="coklat">Tambah produk pertama</TombolTautan>
          </div>
        </Kartu>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statistik.map(({ label, nilai, ikon: Ikon, href }) => (
          <Link key={label} href={href} className="min-w-0 rounded-2xl border border-coklat-100 bg-white p-3 shadow-kartu hover:border-coklat-300 sm:p-4">
            <Ikon className="h-6 w-6 text-coklat-700" aria-hidden />
            <p
              className={`mt-3 whitespace-nowrap font-extrabold leading-tight ${
                nilai.length > 12 ? "text-sm sm:text-lg xl:text-xl" : nilai.length > 9 ? "text-[15px] min-[380px]:text-lg sm:text-xl xl:text-2xl" : "text-2xl"
              }`}
            >
              {nilai}
            </p>
            <p className="mt-1 text-sm font-medium text-stone-600">{label}</p>
          </Link>
        ))}
      </div>

      <TautanToko url={urlToko} namaToko={toko.nama} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <Kartu>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Pesanan 7 hari ke depan</h2>
            <Link href="/dashboard/pesanan" className="inline-flex items-center gap-1 text-base font-semibold text-coklat-700">
              Semua <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          {(mendatang ?? []).length === 0 ? (
            <Kosong judul="Belum ada pesanan" keterangan="Bagikan link toko agar pelanggan bisa mulai memesan." />
          ) : (
            <ul className="divide-y divide-coklat-100">
              {(mendatang as Pesanan[]).map((p) => (
                <li key={p.id}>
                  <Link href={`/dashboard/pesanan/${p.id}`} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold">{p.nama_pelanggan}</p>
                      <p className="text-sm text-stone-500">{tanggalPendek(p.tanggal_kirim)} &middot; {rupiah(p.total)}</p>
                    </div>
                    <LencanaStatus status={p.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Kartu>

        <Kartu>
          <h2 className="mb-3 text-xl font-extrabold">Terlaris bulan ini</h2>
          {top.length === 0 ? (
            <p className="text-base text-stone-500">Belum ada data.</p>
          ) : (
            <ol className="space-y-3">
              {top.map(([nama, qty], i) => (
                <li key={nama} className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coklat-100 font-bold text-coklat-800">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-base font-semibold">{nama}</span>
                  <span className="text-base font-bold">{qty}</span>
                </li>
              ))}
            </ol>
          )}
        </Kartu>
      </div>
    </div>
  );
}
