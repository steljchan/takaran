import Link from "next/link";
import { hariIso, tambahHari, tanggalPanjang } from "@/lib/format";

const SINGKAT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function KalenderJadwal({
  hariIni,
  jumlahHari,
  hariBuka,
  khusus,
  menuKhusus,
  pesananPerTanggal,
}: {
  hariIni: string;
  jumlahHari: number;
  hariBuka: number[];
  khusus: Record<string, boolean>;
  menuKhusus: string[];
  pesananPerTanggal: Record<string, number>;
}) {
  const tanggal = Array.from({ length: jumlahHari }, (_, i) => tambahHari(hariIni, i));
  const buka = (t: string) => (t in khusus ? khusus[t] : hariBuka.includes(hariIso(t)));
  const adaMenu = new Set(menuKhusus);

  const perBulan = new Map<string, string[]>();
  for (const t of tanggal) perBulan.set(t.slice(0, 7), [...(perBulan.get(t.slice(0, 7)) ?? []), t]);
  const bukaDuaMinggu = tanggal.slice(0, 14).filter(buka).length;

  return (
    <div className="space-y-5">
      <p className="rounded-xl bg-coklat-50 px-4 py-3 text-base">
        Dalam 14 hari ke depan toko buka <strong>{bukaDuaMinggu} hari</strong>.
        {bukaDuaMinggu === 0 && " Pelanggan belum bisa memesan sampai ada tanggal yang dibuka."}
      </p>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">
        <span className="inline-flex items-center gap-2"><span className="h-4 w-4 rounded bg-coklat-700" /> Buka</span>
        <span className="inline-flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-coklat-200 bg-white" /> Libur</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-500" /> Diubah dari jadwal rutin</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-sky-400" /> Menu / kuota khusus</span>
        <span className="inline-flex items-center gap-2"><span className="text-xs font-semibold text-tinta">3 psn</span> Jumlah pesanan</span>
      </div>

      {[...perBulan.entries()].map(([bulan, daftar]) => {
        const [y, m] = bulan.split("-").map(Number);
        const judul = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
        const kosongAwal = hariIso(daftar[0]) - 1;
        return (
          <section key={bulan}>
            <h3 className="mb-2 text-base font-bold capitalize">{judul}</h3>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {SINGKAT.map((h) => (
                <div key={h} className="pb-1 text-xs font-semibold text-stone-500">{h}</div>
              ))}
              {Array.from({ length: kosongAwal }, (_, i) => <div key={`k${i}`} />)}
              {daftar.map((t) => {
                const b = buka(t);
                const jumlah = pesananPerTanggal[t] ?? 0;
                return (
                  <Link
                    key={t}
                    href={`/dashboard/jadwal/${t}`}
                    aria-label={`${tanggalPanjang(t)}: ${b ? "buka" : "libur"}${jumlah ? `, ${jumlah} pesanan` : ""}. Ketuk untuk mengatur.`}
                    className={`relative flex aspect-square min-h-11 flex-col items-center justify-center rounded-xl border-2 text-base font-bold transition-colors ${
                      b ? "border-coklat-700 bg-coklat-700 text-white hover:bg-coklat-800" : "border-coklat-200 bg-white text-stone-400 hover:bg-coklat-50"
                    } ${t === hariIni ? "ring-2 ring-tinta ring-offset-2" : ""}`}
                  >
                    <span className="leading-none">{Number(t.slice(8))}</span>
                    {jumlah > 0 && (
                      <span className={`mt-0.5 text-[10px] font-semibold leading-none ${b ? "text-coklat-100" : "text-stone-500"}`} aria-hidden>
                        {jumlah} psn
                      </span>
                    )}
                    {t in khusus && <span className="absolute left-1 top-1 h-2 w-2 rounded-full bg-amber-500" aria-hidden />}
                    {adaMenu.has(t) && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-sky-400" aria-hidden />}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
