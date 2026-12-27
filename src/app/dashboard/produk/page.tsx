import Link from "next/link";
import type { Metadata } from "next";
import { Plus, EyeOff } from "lucide-react";
import { ambilSesi } from "@/lib/data";
import { JudulHalaman, Kosong, Notif, TombolTautan } from "@/components/ui";
import { LogoIkon } from "@/components/Logo";
import { rupiah } from "@/lib/format";
import type { Produk } from "@/lib/types";

export const metadata: Metadata = { title: "Produk" };

export default async function HalamanProduk({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const { supabase } = await ambilSesi();
  const { pesan } = await searchParams;
  const [{ data }, { data: takaran }] = await Promise.all([
    supabase.from("produk").select("*").order("nama"),
    supabase.from("takaran").select("produk_id"),
  ]);
  const daftar = (data ?? []) as Produk[];
  const jumlahTakaran = new Map<string, number>();
  for (const t of takaran ?? []) jumlahTakaran.set(t.produk_id, (jumlahTakaran.get(t.produk_id) ?? 0) + 1);

  return (
    <div>
      <JudulHalaman
        judul="Produk & takaran"
        keterangan="Atur menu, harga, kuota harian, dan (opsional) takaran bahan utama per adonan."
        aksi={<TombolTautan href="/dashboard/produk/baru" varian="coklat"><Plus className="h-5 w-5" aria-hidden /> Tambah produk</TombolTautan>}
      />
      {pesan === "terhapus" && <div className="mb-4"><Notif ok>Produk dihapus.</Notif></div>}
      {pesan === "takaran" && <div className="mb-4"><Notif ok>Takaran tersimpan.</Notif></div>}
      {pesan === "takaran-kosong" && <div className="mb-4"><Notif ok>Takaran dikosongkan. Produk tetap bisa dipesan.</Notif></div>}

      {daftar.length === 0 ? (
        <Kosong
          judul="Belum ada produk"
          keterangan="Tambahkan menu yang dijual agar pelanggan bisa mulai memesan."
          aksi={<TombolTautan href="/dashboard/produk/baru" varian="coklat">Tambah produk</TombolTautan>}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {daftar.map((p) => (
            <li key={p.id} className="min-w-0">
              <Link href={`/dashboard/produk/${p.id}`} className="flex min-w-0 gap-4 rounded-2xl border border-coklat-100 bg-white p-3 shadow-kartu hover:border-coklat-300">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-coklat-100 sm:h-24 sm:w-24">
                  {p.foto_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.foto_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center"><LogoIkon ukuran={40} /></div>
                  )}
                </div>
                <div className="min-w-0 flex-1 py-1">
                  <p className="line-clamp-2 text-lg font-bold leading-snug">{p.nama}</p>
                  <p className="text-lg font-extrabold text-coklat-700">{rupiah(p.harga)}</p>
                  <p className="mt-1 text-sm text-stone-600">Kuota {p.kapasitas_harian} porsi/hari</p>
                  <p className="text-sm text-stone-600">1 adonan = {p.hasil_per_adonan} porsi</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className={`rounded-full px-2.5 py-1 ${jumlahTakaran.get(p.id) ? "bg-emerald-100 text-emerald-900" : "bg-stone-100 text-stone-600"}`}>
                      {jumlahTakaran.get(p.id) ? `${jumlahTakaran.get(p.id)} bahan utama` : "Takaran belum diisi"}
                    </span>
                    {!p.aktif && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-stone-800 px-2.5 py-1 text-white">
                        <EyeOff className="h-3 w-3" aria-hidden /> Disembunyikan
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
