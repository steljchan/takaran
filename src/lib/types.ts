export type StatusPesanan = "diterima" | "diproses" | "siap" | "selesai" | "dibatalkan";
export type MetodePesanan = "ambil" | "antar";

export interface Toko {
  id: string;
  slug: string;
  nama: string;
  no_wa: string;
  alamat: string | null;
  hari_buka: number[];
  /** PO ditutup H-batas_hari (0 = hari-H). */
  batas_hari: number;
  /** Jam tutup "HH:MM:SS" (WIB); null = sampai akhir hari. */
  batas_jam: string | null;
}

/** Pengaturan menu per tanggal: dijual=false tidak dijual; kuota null = kuota biasa. */
export interface MenuTanggal {
  produk_id: string;
  tanggal: string;
  dijual: boolean;
  kuota: number | null;
}

/** Pengecualian jadwal per tanggal: buka=false libur, buka=true buka khusus. */
export interface JadwalKhusus {
  tanggal: string;
  buka: boolean;
}

export interface Produk {
  id: string;
  nama: string;
  deskripsi: string | null;
  harga: number;
  foto_url: string | null;
  kapasitas_harian: number;
  hasil_per_adonan: number;
  biaya_lain_per_adonan: number;
  aktif: boolean;
}

export interface Bahan {
  id: string;
  nama: string;
  satuan: string;
  harga_per_satuan: number;
  stok: number;
}

export interface Takaran {
  produk_id: string;
  bahan_id: string;
  jumlah_per_adonan: number;
}

export interface PesananItem {
  id: string;
  produk_id: string | null;
  nama_produk: string;
  qty: number;
  harga: number;
}

export interface Pesanan {
  id: string;
  kode: string;
  nama_pelanggan: string;
  no_wa: string;
  tanggal_kirim: string;
  metode: MetodePesanan;
  alamat: string | null;
  catatan: string | null;
  status: StatusPesanan;
  total: number;
  dibuat_pada: string;
  dibatalkan_oleh?: "pelanggan" | "penjual" | null;
  dibatalkan_pada?: string | null;
  alasan_batal?: string | null;
  pesanan_item?: PesananItem[];
}

export interface Notifikasi {
  id: string;
  pesanan_id: string | null;
  jenis: string;
  judul: string;
  isi: string;
  dibaca: boolean;
  dibuat_pada: string;
}

export interface ProdukPublik {
  id: string;
  nama: string;
  deskripsi: string | null;
  harga: number;
  foto_url: string | null;
  kapasitas_harian: number;
}

export interface TokoPublik {
  nama: string;
  slug: string;
  no_wa: string;
  alamat: string | null;
  batas_hari?: number;
  batas_jam?: string | null;
  produk: ProdukPublik[];
}

export interface HasilLacak {
  kode: string;
  nama_pelanggan: string;
  tanggal_kirim: string;
  metode: MetodePesanan;
  status: StatusPesanan;
  total: number;
  dibuat_pada: string;
  bisa_batal: boolean;
  dibatalkan_oleh: "pelanggan" | "penjual" | null;
  toko: { nama: string; slug: string; no_wa: string };
  item: { nama: string; qty: number; harga: number }[];
}

export interface RekapProduksi {
  tanggal: string;
  produk_id: string;
  nama_produk: string;
  total_porsi: number;
  kapasitas_harian: number;
  hasil_per_adonan: number;
  jumlah_adonan: number;
}

export interface RekapBahan {
  bahan_id: string;
  nama: string;
  satuan: string;
  kebutuhan: number;
  stok: number;
  harus_beli: number;
  harga_per_satuan: number;
  perkiraan_biaya: number;
}

export interface HppProduk {
  produk_id: string;
  nama: string;
  harga: number;
  hasil_per_adonan: number;
  biaya_bahan_per_adonan: number;
  biaya_lain_per_adonan: number;
  hpp_per_porsi: number;
  untung_per_porsi: number;
  margin_persen: number;
  jumlah_bahan: number;
}

/** Hasil Server Action yang dipakai bersama useActionState. */
export type HasilAksi = { ok: boolean; pesan: string } | null;
