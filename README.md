# Takaran

**Sistem manajemen pre-order dan perencanaan bahan baku untuk UMKM kuliner rumahan.**
Pelanggan memesan lewat link toko. Takaran merapikan pesanan, menjaga kuota produksi harian,
mengikuti jadwal jualan penjual, menghitung jumlah adonan dan bahan utama yang perlu dibeli,
serta menghitung HPP dan untung per porsi.

Resep penjual tetap rahasia: cukup bahan utama per adonan, dan datanya hanya bisa dibaca akun penjual.

## Fitur

| Pelanggan (tanpa login) | Penjual (dashboard) |
| --- | --- |
| Halaman toko yang hanya menampilkan tanggal penjual buka | Beranda: ringkasan pesanan, pendapatan, terlaris, link toko |
| Form pre-order 3 langkah (tanggal, menu, data) | Kelola pesanan + tombol "Kabari pelanggan" via WhatsApp |
| Hanya menu yang dijual pada tanggal itu, dengan sisa kuotanya | Jadwal jualan: hari rutin + kalender libur/buka, menu & kuota per tanggal |
| Lacak pesanan dengan kode | Kalender produksi: porsi & jumlah adonan per hari |
| Konfirmasi pesanan ke penjual via WhatsApp | Daftar belanja bahan utama + kirim ke WA / cetak + tambah ke stok |
| Batalkan pesanan sendiri (status Diterima, paling lambat H-1) | Produk, bahan utama, takaran per adonan (opsional) |
| | Notifikasi pembatalan + sisa kuota terbaru |
| | HPP & margin per produk |
| | Contoh pengisian + pengecekan salah ketik di setiap form |

## Tech

- **Next.js 15** (App Router, Server Components, Server Actions) + **TypeScript**
- **Tailwind CSS** (palet cokelat, hitam, putih; tombol min. 48 px agar nyaman di HP)
- **Supabase**: PostgreSQL, Auth, Storage, Row Level Security, fungsi RPC
- Ikon **lucide-react**, hosting **Vercel**

## Arsitektur

```
Browser (HP / laptop)
   │
   ▼
Next.js di Vercel
 ├─ src/app/            halaman (publik: /, /toko/[slug], /lacak; penjual: /dashboard/*)
 ├─ src/lib/actions/    Server Actions (validasi input, panggil Supabase)
 ├─ src/middleware.ts   segarkan sesi & lindungi /dashboard
   │
   ▼
Supabase
 ├─ Tabel: toko, produk, bahan, takaran, pesanan, pesanan_item, notifikasi, jadwal_khusus, menu_tanggal (semua dengan RLS)
 ├─ RPC publik  : toko_publik, tanggal_buka, sisa_kuota, buat_pesanan, lacak_pesanan, batalkan_pesanan
 └─ RPC penjual : rekap_produksi, rekap_bahan, hpp_produk
```

Logika penting ada di database agar aman dan konsisten:

- `buat_pesanan` menolak tanggal libur dan menu yang tidak dijual, memvalidasi kuota per tanggal secara atomik (`pg_advisory_xact_lock` per toko + tanggal), menghitung total dari harga di database, dan membuat kode unik seperti `PO-1228-K7MD`.
- `toko_buka` menentukan apakah toko buka pada suatu tanggal: pengecualian di `jadwal_khusus` didahulukan, selain itu mengikuti `hari_buka` rutin.
- `kuota_tanggal` menentukan apakah sebuah menu dijual pada suatu tanggal dan berapa kuotanya: pengaturan di `menu_tanggal` didahulukan, selain itu kuota biasa produk.
- `batalkan_pesanan` hanya mengizinkan pembatalan bila status masih Diterima dan paling lambat H-1, dengan verifikasi 4 digit terakhir nomor WhatsApp, lalu membuat notifikasi untuk penjual.
- `rekap_produksi` membulatkan adonan **ke atas per hari** (50 kue, 40 per adonan = 2 adonan).
- `rekap_bahan` = jumlah adonan × takaran bahan utama, dikurangi stok.
- `hpp_produk` = (biaya bahan utama per adonan + biaya lain per adonan) ÷ hasil per adonan.

## Struktur folder

```
src/
  app/
    page.tsx                 beranda
    (auth)/masuk, daftar     login & pendaftaran
    toko/[slug]/             halaman pesan pelanggan
    lacak/, lacak/[kode]/    lacak pesanan
    dashboard/               beranda, pesanan, produksi, belanja, jadwal, produk, bahan, hpp,
                             notifikasi, pengaturan, lainnya
    keluar/                  keluar dari sesi
  components/                Logo, komponen UI, navigasi dashboard
  lib/
    actions/                 auth.ts, publik.ts, penjual.ts, jadwal.ts, notifikasi.ts
    supabase/                klien server & middleware
    cek.ts                   pengecekan salah ketik
    format.ts                rupiah, tanggal WIB, WhatsApp, label status
    types.ts                 tipe data
supabase/
  takaran.sql              seluruh skema database dalam satu file: tabel, RLS,
                           jadwal, menu & kuota per tanggal, pesanan, pembatalan,
                           notifikasi, rekap, HPP, izin akses, penyimpanan foto
```

## Cara menjalankan (lokal)

Butuh Node.js 18.18+ dan akun Supabase gratis.

1. **Buat proyek Supabase** di https://supabase.com (region disarankan: Southeast Asia / Singapore).
2. Buka **SQL Editor**, tempel seluruh isi `supabase/takaran.sql`, lalu klik **Run** sekali.
3. Buka **Authentication > Sign In / Providers > Email**, matikan **Confirm email** agar akun bisa langsung login.
4. Buat file `.env.local` di folder proyek (sejajar dengan `package.json`), salin isi `.env.example`, lalu isi:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<id-proyek>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key atau anon key>
   ```
   Nilainya ada di **Project Settings > Data API** (Project URL) dan **Project Settings > API Keys** (publishable key). Jangan memakai *secret key* / *service_role*.
5. Instal dan jalankan:
   ```bash
   npm install
   npm run dev
   ```
6. Buka http://localhost:3000, klik **Buat toko gratis**, lalu atur jadwal jualan, bahan utama, produk, dan takaran dari menu dashboard. Bagikan link toko untuk mulai menerima pesanan.

## Akun demo untuk juri

Toko contoh: **Nara Rice Bowl**, penjual rice bowl rumahan yang buka Senin–Jumat.

| | |
| --- | --- |
| Website | https://takaran-psi.vercel.app |
| Email | `demo.juri@takaran.id` |
| Kata sandi | `NaraDemo2026` |
| Halaman toko (pelanggan, tanpa login) | https://takaran-psi.vercel.app/toko/nara-rice-bowl |

Mohon tidak mengganti kata sandi atau menghapus data agar akun tetap bisa dipakai juri lain.

## Keamanan data

- RLS aktif di semua tabel: penjual hanya bisa membaca dan mengubah baris dengan `owner_id` miliknya.
- Pelanggan tidak punya akses tabel sama sekali; hanya fungsi RPC yang mengembalikan nama produk, foto, harga, tanggal buka, sisa kuota, dan status pesanan.
- Takaran, harga bahan, stok, dan HPP tidak pernah dikirim ke halaman publik.
- Pembatalan oleh pelanggan diverifikasi dengan 4 digit terakhir nomor WhatsApp dan dikunci setelah 5 kali salah.
- Foto produk disimpan di folder per penjual (`foto-produk/<user_id>/...`) dengan kebijakan Storage.
