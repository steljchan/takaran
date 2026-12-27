export const DAFTAR_SATUAN = ["kg", "gram", "liter", "ml", "pcs", "butir", "ikat", "bungkus", "lembar", "sachet"] as const;
export type Satuan = (typeof DAFTAR_SATUAN)[number];

export function rapikanNama(nama: string): string {
  const bersih = nama.replace(/\s+/g, " ").trim();
  return bersih.charAt(0).toUpperCase() + bersih.slice(1);
}

export function bacaAngka(teks: string): number | null {
  const t = teks.trim();
  if (t === "") return null;
  if (!/^\d+([.,]\d+)?$/.test(t)) return NaN;
  return Number(t.replace(",", "."));
}

export function jarakEdit(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[x.length][y.length];
}

export function cariMirip(nama: string, daftar: string[]): string | null {
  const n = rapikanNama(nama).toLowerCase();
  if (n.length < 3) return null;
  for (const lain of daftar) {
    const l = lain.toLowerCase();
    if (l === n) continue; 
    const batas = n.length <= 5 ? 1 : 2;
    if (jarakEdit(n, l) <= batas) return lain;
  }
  return null;
}

export function namaSudahAda(nama: string, daftar: string[]): boolean {
  const n = rapikanNama(nama).toLowerCase();
  return daftar.some((d) => d.toLowerCase() === n);
}

const BATAS_PER_PORSI: Record<string, number> = {
  kg: 1, gram: 1000, liter: 1, ml: 1000, pcs: 5, butir: 5, ikat: 2, bungkus: 5, lembar: 10, sachet: 5,
};

export function cekTakaran(jumlahPerAdonan: number, hasilPerAdonan: number, satuan: string): string | null {
  if (!(jumlahPerAdonan > 0) || !(hasilPerAdonan > 0)) return null;
  const perPorsi = jumlahPerAdonan / hasilPerAdonan;
  const batas = BATAS_PER_PORSI[satuan];
  if (batas && perPorsi > batas) {
    return `Itu berarti ${angkaId(perPorsi)} ${satuan} untuk 1 porsi. Apakah ada nol berlebih atau koma yang terlewat?`;
  }
  if ((satuan === "gram" || satuan === "ml") && jumlahPerAdonan < 1) {
    return `Kurang dari 1 ${satuan} per adonan. Mungkin maksudnya dalam ${satuan === "gram" ? "kg" : "liter"}?`;
  }
  return null;
}

export function cekHargaJual(harga: number): string | null {
  if (!(harga > 0)) return null;
  if (harga < 500) return `${rupiahId(harga)} terlihat terlalu murah. Apakah kurang angka nol?`;
  if (harga > 2_000_000) return `${rupiahId(harga)} per porsi terlihat sangat mahal. Apakah kelebihan angka nol?`;
  return null;
}

export function cekHargaBahan(harga: number, satuan: string): string | null {
  if (!(harga > 0)) return null;
  if ((satuan === "gram" || satuan === "ml") && harga > 1000) {
    return `${rupiahId(harga)} per ${satuan} terlihat mahal. Mungkin itu harga per ${satuan === "gram" ? "kg" : "liter"}? Ganti satuannya.`;
  }
  if ((satuan === "kg" || satuan === "liter") && harga < 1000) {
    return `${rupiahId(harga)} per ${satuan} terlihat terlalu murah. Apakah kurang angka nol?`;
  }
  if (harga > 5_000_000) return `${rupiahId(harga)} per ${satuan} terlihat sangat mahal. Apakah kelebihan angka nol?`;
  return null;
}

export function cekKapasitas(kapasitas: number): string | null {
  if (kapasitas > 2000) return `Kuota ${angkaId(kapasitas)} porsi per hari sangat besar untuk usaha rumahan. Sudah benar?`;
  return null;
}

export function cekHasilAdonan(hasil: number): string | null {
  if (hasil > 500) return `1 adonan jadi ${angkaId(hasil)} porsi? Periksa lagi, mungkin kelebihan angka nol.`;
  return null;
}

function angkaId(n: number) {
  return n.toLocaleString("id-ID", { maximumFractionDigits: 3 });
}
function rupiahId(n: number) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function bacaRupiah(teks: string): number | null {
  const t = teks.trim().replace(/^rp\.?\s*/i, "");
  if (t === "") return null;
  if (!/^[\d.\s]+$/.test(t)) return NaN;
  return Number(t.replace(/[.\s]/g, ""));
}

export function bacaBulat(teks: string): number | null {
  const t = teks.trim().replace(/\./g, "");
  if (t === "") return null;
  if (!/^\d+$/.test(t)) return NaN;
  return Number(t);
}
