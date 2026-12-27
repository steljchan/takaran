import Link from "next/link";
import { Input } from "@/components/ui";
import { hariIni, tambahHari } from "@/lib/format";

export function PilihRentang({ dasar, mulai, selesai }: { dasar: string; mulai: string; selesai: string }) {
  const h = hariIni();
  const pilihan = [
    { label: "Hari ini", m: h, s: h },
    { label: "Besok", m: tambahHari(h, 1), s: tambahHari(h, 1) },
    { label: "7 hari", m: h, s: tambahHari(h, 6) },
    { label: "14 hari", m: h, s: tambahHari(h, 13) },
  ];
  return (
    <div className="tanpa-cetak mb-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        {pilihan.map((p) => {
          const aktif = p.m === mulai && p.s === selesai;
          return (
            <Link
              key={p.label}
              href={`${dasar}?mulai=${p.m}&selesai=${p.s}`}
              className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 text-base font-semibold ${
                aktif ? "border-tinta bg-tinta text-white" : "border-coklat-200 bg-white"
              }`}
            >
              {p.label}
            </Link>
          );
        })}
      </div>
      <form className="grid grid-cols-2 gap-2 sm:flex sm:items-end">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Dari</span>
          <Input type="date" name="mulai" defaultValue={mulai} required />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Sampai</span>
          <Input type="date" name="selesai" defaultValue={selesai} required />
        </label>
        <button className="col-span-2 min-h-12 rounded-xl bg-tinta px-5 font-semibold text-white sm:col-span-1">Tampilkan</button>
      </form>
    </div>
  );
}

/** Validasi rentang dari query string; batasi maksimal 62 hari. */
export function bacaRentang(q: { mulai?: string; selesai?: string }, bawaanMulai: string, bawaanSelesai: string) {
  const valid = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
  let mulai = valid(q.mulai) ? q.mulai! : bawaanMulai;
  let selesai = valid(q.selesai) ? q.selesai! : bawaanSelesai;
  if (selesai < mulai) [mulai, selesai] = [selesai, mulai];
  if (selesai > tambahHari(mulai, 62)) selesai = tambahHari(mulai, 62);
  return { mulai, selesai };
}
