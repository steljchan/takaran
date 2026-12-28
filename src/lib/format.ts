import type { MetodePesanan, StatusPesanan } from "./types";

const ZONA = "Asia/Jakarta";

export function rupiah(n: number | string | null | undefined): string {
  const angka = Number(n ?? 0);
  return "Rp" + Math.round(angka).toLocaleString("id-ID");
}

export function angka(n: number | string | null | undefined, maksDesimal = 2): string {
  return Number(n ?? 0).toLocaleString("id-ID", { maximumFractionDigits: maksDesimal });
}

/** "2026-12-28" -> "Senin, 28 Desember 2026" */
export function tanggalPanjang(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

/** "2026-12-28" -> "Sen, 28 Des" */
export function tanggalPendek(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("id-ID", {
    weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  });
}

/** Tanggal hari ini di WIB dalam format YYYY-MM-DD. */
export function hariIni(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(new Date());
}

/** Hari ISO dari "YYYY-MM-DD": 1 = Senin ... 7 = Minggu. */
export function hariIso(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const h = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return h === 0 ? 7 : h;
}

export const NAMA_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export function tambahHari(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export function awalBulan(iso: string): string {
  return iso.slice(0, 8) + "01";
}

export function akhirBulan(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/** Terima 08xx / +62xx / 62xx, kembalikan 62xx (format wa.me). */
export function normalisasiWa(input: string): string | null {
  const digit = input.replace(/\D/g, "");
  let wa = digit;
  if (wa.startsWith("0")) wa = "62" + wa.slice(1);
  else if (wa.startsWith("8")) wa = "62" + wa;
  return /^62\d{8,14}$/.test(wa) ? wa : null;
}

export function tampilWa(wa: string): string {
  return wa.startsWith("62") ? "0" + wa.slice(2) : wa;
}

export function tautanWa(noWa: string, pesan: string): string {
  return `https://wa.me/${noWa}?text=${encodeURIComponent(pesan)}`;
}

export const LABEL_STATUS: Record<StatusPesanan, string> = {
  diterima: "Diterima",
  diproses: "Diproses",
  siap: "Siap / Dikirim",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

export const URUTAN_STATUS: StatusPesanan[] = ["diterima", "diproses", "siap", "selesai"];

export const LABEL_METODE: Record<MetodePesanan, string> = {
  ambil: "Ambil sendiri",
  antar: "Diantar",
};

export function pesanStatusWa(opsi: {
  namaToko: string; namaPelanggan: string; kode: string; status: StatusPesanan;
  tanggal: string; metode: MetodePesanan; urlLacak: string;
}): string {
  const sapa = `Halo Kak ${opsi.namaPelanggan.split(" ")[0]}, ini dari *${opsi.namaToko}*.`;
  const isi: Record<StatusPesanan, string> = {
    diterima: `Pesanan *${opsi.kode}* sudah kami terima untuk ${tanggalPanjang(opsi.tanggal)}. Terima kasih!`,
    diproses: `Pesanan *${opsi.kode}* sedang kami siapkan untuk ${tanggalPanjang(opsi.tanggal)}.`,
    siap: opsi.metode === "antar"
      ? `Pesanan *${opsi.kode}* sedang dalam perjalanan ke alamat Kakak.`
      : `Pesanan *${opsi.kode}* sudah siap diambil.`,
    selesai: `Pesanan *${opsi.kode}* sudah selesai. Terima kasih sudah memesan, ditunggu pesanan berikutnya!`,
    dibatalkan: `Mohon maaf, pesanan *${opsi.kode}* dibatalkan. Silakan balas pesan ini bila ada pertanyaan.`,
  };
  return `${sapa}\n\n${isi[opsi.status]}\n\nCek status pesanan: ${opsi.urlLacak}`;
}

/** Ubah kode galat dari fungsi database menjadi kalimat yang mudah dipahami. */
export function pesanGalat(message: string | undefined): string {
  const m = message ?? "";
  if (m.includes("PRODUK_TIDAK_DIJUAL")) {
    const nama = m.split(":")[1]?.trim() ?? "";
    return `Maaf, "${nama}" tidak dijual pada tanggal itu. Hapus dari pesanan atau pilih tanggal lain.`;
  }
  if (m.includes("KUOTA_PENUH")) {
    const [, nama, sisa] = m.split(":");
    return `Maaf, kuota "${nama}" untuk tanggal itu tinggal ${sisa?.trim() ?? 0}. Kurangi jumlahnya atau pilih tanggal lain.`;
  }
  const peta: Record<string, string> = {
    TOKO_TIDAK_DITEMUKAN: "Toko tidak ditemukan.",
    TANGGAL_LEWAT: "Tanggal sudah lewat. Pilih tanggal hari ini atau setelahnya.",
    TANGGAL_TERLALU_JAUH: "Pesanan hanya bisa untuk 90 hari ke depan.",
    KERANJANG_KOSONG: "Pilih minimal satu produk dulu.",
    TOKO_TUTUP: "Toko tidak menerima pesanan pada tanggal itu. Pilih tanggal lain.",
    PO_DITUTUP: "Pemesanan untuk tanggal itu sudah ditutup. Pilih tanggal lain.",
    ALAMAT_WAJIB: "Alamat wajib diisi untuk pesanan yang diantar.",
    JUMLAH_TIDAK_VALID: "Jumlah pesanan tidak valid.",
    PRODUK_TIDAK_TERSEDIA: "Ada produk yang sudah tidak tersedia. Muat ulang halaman.",
  };
  for (const kunci of Object.keys(peta)) if (m.includes(kunci)) return peta[kunci];
  return "Terjadi kesalahan. Coba lagi sebentar.";
}

/** Kalimat batas pemesanan, contoh: "H-1 pukul 20.00". null bila tanpa batas (sampai hari-H pukul 23.59). */
export function teksBatasPesan(batasHari: number | null | undefined, batasJam: string | null | undefined): string | null {
  const h = batasHari ?? 0;
  const jam = batasJam ? batasJam.slice(0, 5).replace(":", ".") : null;
  if (h === 0 && !jam) return null;
  return `${h === 0 ? "hari-H" : `H-${h}`} pukul ${jam ?? "23.59"}`;
}
