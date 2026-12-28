import type { Metadata } from "next";
import { ambilSesi } from "@/lib/data";
import { JudulHalaman, Kartu } from "@/components/ui";
import { hariIni, tambahHari } from "@/lib/format";
import type { JadwalKhusus } from "@/lib/types";
import { FormHariBuka } from "./FormHariBuka";
import { FormBatasPesan } from "./FormBatasPesan";
import { KalenderJadwal } from "./KalenderJadwal";

export const metadata: Metadata = { title: "Jadwal jualan" };

const JUMLAH_HARI = 60;

export default async function HalamanJadwal() {
  const { supabase, toko } = await ambilSesi();
  const h = hariIni();
  const akhir = tambahHari(h, JUMLAH_HARI - 1);

  const [{ data: khusus }, { data: pesanan }, { data: menu }] = await Promise.all([
    supabase.from("jadwal_khusus").select("tanggal, buka").gte("tanggal", h).lte("tanggal", akhir),
    supabase.from("pesanan").select("tanggal_kirim").gte("tanggal_kirim", h).lte("tanggal_kirim", akhir).neq("status", "dibatalkan"),
    supabase.from("menu_tanggal").select("tanggal").gte("tanggal", h).lte("tanggal", akhir),
  ]);

  const peta: Record<string, boolean> = {};
  for (const j of (khusus ?? []) as JadwalKhusus[]) peta[j.tanggal] = j.buka;
  const jumlah: Record<string, number> = {};
  for (const p of pesanan ?? []) jumlah[p.tanggal_kirim] = (jumlah[p.tanggal_kirim] ?? 0) + 1;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <JudulHalaman
        judul="Jadwal jualan"
        keterangan="Atur kapan toko menerima pesanan. Tanggal libur tidak bisa dipilih pelanggan."
      />
      <Kartu>
        <h2 className="mb-4 text-xl font-extrabold">1. Hari jualan rutin</h2>
        <FormHariBuka awal={toko.hari_buka ?? [1, 2, 3, 4, 5, 6, 7]} />
      </Kartu>
      <Kartu>
        <h2 className="mb-4 text-xl font-extrabold">2. Batas waktu pemesanan</h2>
        <FormBatasPesan awalHari={toko.batas_hari ?? 0} awalJam={toko.batas_jam ?? null} />
      </Kartu>
      <Kartu>
        <h2 className="text-xl font-extrabold">3. Kalender jualan</h2>
        <p className="mb-4 mt-1 text-base text-stone-600">
          Ketuk tanggal untuk mengatur <strong>buka atau libur</strong>, <strong>menu yang dijual</strong>, dan
          <strong> kuota</strong> khusus tanggal itu. Tanggal yang tidak diatur mengikuti hari rutin, semua menu, dan kuota biasa.
        </p>
        <KalenderJadwal
          hariIni={h}
          jumlahHari={JUMLAH_HARI}
          hariBuka={toko.hari_buka ?? [1, 2, 3, 4, 5, 6, 7]}
          khusus={peta}
          menuKhusus={[...new Set((menu ?? []).map((m) => m.tanggal as string))]}
          pesananPerTanggal={jumlah}
        />
      </Kartu>
    </div>
  );
}
