-- TAKARAN - Skema database lengkap
-- Aplikasi pre-order untuk UMKM kuliner rumahan.
--
-- Cara pakai: buka Supabase > SQL Editor, tempel seluruh isi file ini,
-- lalu klik Run SEKALI pada proyek yang masih kosong.
--
-- Isi file:
--   1. Tabel
--   2. Row Level Security (setiap penjual hanya melihat datanya sendiri)
--   3. Pendaftaran akun -> toko dibuat otomatis
--   4. Fungsi bantu (tanggal WIB, jadwal buka, kuota per tanggal)
--   5. Fungsi publik untuk pelanggan tanpa login
--      (etalase, tanggal buka, sisa kuota, buat/lacak/batalkan pesanan)
--   6. Fungsi penjual (rekap produksi, rekap bahan, HPP)
--   7. Izin akses Data API
--   8. Penyimpanan foto produk

-- 1. TABEL

create table public.toko (
  id           uuid primary key references auth.users (id) on delete cascade,
  slug         text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  nama         text not null check (char_length(nama) between 2 and 80),
  no_wa        text not null check (no_wa ~ '^62[0-9]{8,14}$'),
  alamat       text,
  -- Hari jualan rutin per minggu (1 = Senin ... 7 = Minggu). Kosong = jualan tidak tentu.
  hari_buka    smallint[] not null default '{1,2,3,4,5,6,7}'
               check (hari_buka <@ '{1,2,3,4,5,6,7}'::smallint[]),
  -- Batas pemesanan: PO untuk tanggal D ditutup pada (D - batas_hari) pukul batas_jam WIB.
  -- batas_jam kosong = sampai pukul 23.59. Nilai bawaan: sampai hari-H pukul 23.59.
  batas_hari   smallint not null default 0 check (batas_hari between 0 and 7),
  batas_jam    time,
  dibuat_pada  timestamptz not null default now()
);

create table public.produk (
  id                     uuid primary key default gen_random_uuid(),
  owner_id               uuid not null default auth.uid() references public.toko (id) on delete cascade,
  nama                   text not null check (char_length(nama) between 2 and 80),
  deskripsi              text,
  harga                  integer not null check (harga >= 0),
  foto_url               text,
  kapasitas_harian       integer not null default 50 check (kapasitas_harian > 0),
  hasil_per_adonan       integer not null default 1  check (hasil_per_adonan > 0),
  biaya_lain_per_adonan  integer not null default 0  check (biaya_lain_per_adonan >= 0),
  aktif                  boolean not null default true,
  dibuat_pada            timestamptz not null default now()
);
create index produk_owner_idx on public.produk (owner_id);

-- Hanya BAHAN UTAMA (3-5 bahan termahal / paling sering kurang), bukan resep lengkap.
create table public.bahan (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null default auth.uid() references public.toko (id) on delete cascade,
  nama              text not null check (char_length(nama) between 2 and 60),
  satuan            text not null check (char_length(satuan) between 1 and 15),
  harga_per_satuan  numeric(14,2) not null default 0 check (harga_per_satuan >= 0),
  stok              numeric(14,3) not null default 0 check (stok >= 0),
  dibuat_pada       timestamptz not null default now(),
  unique (owner_id, nama)
);
create index bahan_owner_idx on public.bahan (owner_id);

-- Takaran bahan utama per SATU ADONAN (opsional per produk).
create table public.takaran (
  produk_id          uuid not null references public.produk (id) on delete cascade,
  bahan_id           uuid not null references public.bahan (id) on delete cascade,
  owner_id           uuid not null default auth.uid() references public.toko (id) on delete cascade,
  jumlah_per_adonan  numeric(14,3) not null check (jumlah_per_adonan > 0),
  primary key (produk_id, bahan_id)
);
create index takaran_owner_idx on public.takaran (owner_id);

create type public.status_pesanan as enum ('diterima', 'diproses', 'siap', 'selesai', 'dibatalkan');
create type public.metode_pesanan as enum ('ambil', 'antar');

create table public.pesanan (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null references public.toko (id) on delete cascade,
  kode             text not null unique,
  nama_pelanggan   text not null check (char_length(nama_pelanggan) between 2 and 80),
  no_wa            text not null check (no_wa ~ '^62[0-9]{8,14}$'),
  tanggal_kirim    date not null,
  metode           public.metode_pesanan not null default 'ambil',
  alamat           text,
  catatan          text,
  status           public.status_pesanan not null default 'diterima',
  total            integer not null default 0 check (total >= 0),
  dibatalkan_oleh  text check (dibatalkan_oleh in ('pelanggan', 'penjual')),
  dibatalkan_pada  timestamptz,
  alasan_batal     text check (char_length(alasan_batal) <= 300),
  gagal_verifikasi smallint not null default 0,  -- salah 4 digit WA; dikunci setelah 5 kali
  dibuat_pada      timestamptz not null default now()
);

create index pesanan_owner_tanggal_idx on public.pesanan (owner_id, tanggal_kirim);
create index pesanan_owner_status_idx  on public.pesanan (owner_id, status);

create table public.pesanan_item (
  id           uuid primary key default gen_random_uuid(),
  pesanan_id   uuid not null references public.pesanan (id) on delete cascade,
  owner_id     uuid not null references public.toko (id) on delete cascade,
  produk_id    uuid references public.produk (id) on delete set null,
  nama_produk  text not null,           -- disalin agar riwayat tetap utuh bila produk dihapus
  qty          integer not null check (qty > 0),
  harga        integer not null check (harga >= 0)
);
create index pesanan_item_pesanan_idx on public.pesanan_item (pesanan_id);
create index pesanan_item_produk_idx  on public.pesanan_item (produk_id);

-- Notifikasi untuk penjual (misalnya saat pelanggan membatalkan pesanan).
create table public.notifikasi (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.toko (id) on delete cascade,
  pesanan_id   uuid references public.pesanan (id) on delete cascade,
  jenis        text not null default 'pembatalan',
  judul        text not null,
  isi          text not null,
  dibaca       boolean not null default false,
  dibuat_pada  timestamptz not null default now()
);
create index notifikasi_owner_idx on public.notifikasi (owner_id, dibaca, dibuat_pada desc);

-- Pengecualian jadwal per tanggal:
--   buka = false -> libur pada hari yang biasanya buka
--   buka = true  -> buka pada hari yang biasanya libur
create table public.jadwal_khusus (
  owner_id  uuid not null default auth.uid() references public.toko (id) on delete cascade,
  tanggal   date not null,
  buka      boolean not null,
  primary key (owner_id, tanggal)
);

-- Menu dan kuota per tanggal (opsional).
--   dijual = false -> menu tidak dijual pada tanggal itu
--   kuota  = null  -> ikut kuota biasa (produk.kapasitas_harian)
create table public.menu_tanggal (
  owner_id   uuid not null default auth.uid() references public.toko (id) on delete cascade,
  produk_id  uuid not null references public.produk (id) on delete cascade,
  tanggal    date not null,
  dijual     boolean not null default true,
  kuota      integer check (kuota is null or kuota between 0 and 100000),
  primary key (produk_id, tanggal)
);
create index menu_tanggal_owner_idx on public.menu_tanggal (owner_id, tanggal);

-- 2. ROW LEVEL SECURITY

alter table public.toko         enable row level security;
alter table public.produk       enable row level security;
alter table public.bahan        enable row level security;
alter table public.takaran      enable row level security;
alter table public.pesanan      enable row level security;
alter table public.pesanan_item enable row level security;
alter table public.notifikasi   enable row level security;
alter table public.jadwal_khusus enable row level security;
alter table public.menu_tanggal enable row level security;

create policy "toko: pemilik saja" on public.toko
  for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "produk: pemilik saja" on public.produk
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "bahan: pemilik saja" on public.bahan
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Takaran hanya boleh menghubungkan produk & bahan milik penjual yang sama.
create policy "takaran: pemilik saja" on public.takaran
  for all to authenticated
  using (owner_id = auth.uid())
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.produk p where p.id = produk_id and p.owner_id = auth.uid())
    and exists (select 1 from public.bahan  b where b.id = bahan_id  and b.owner_id = auth.uid())
  );

create policy "pesanan: pemilik baca" on public.pesanan
  for select to authenticated using (owner_id = auth.uid());
create policy "pesanan: pemilik tambah" on public.pesanan
  for insert to authenticated with check (owner_id = auth.uid());
create policy "pesanan: pemilik ubah" on public.pesanan
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "pesanan: pemilik hapus" on public.pesanan
  for delete to authenticated using (owner_id = auth.uid());

create policy "pesanan_item: pemilik baca" on public.pesanan_item
  for select to authenticated using (owner_id = auth.uid());
create policy "pesanan_item: pemilik tambah" on public.pesanan_item
  for insert to authenticated
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.pesanan ps where ps.id = pesanan_id and ps.owner_id = auth.uid())
  );

create policy "notifikasi: pemilik baca" on public.notifikasi
  for select to authenticated using (owner_id = auth.uid());
create policy "notifikasi: pemilik ubah" on public.notifikasi
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "notifikasi: pemilik hapus" on public.notifikasi
  for delete to authenticated using (owner_id = auth.uid());

create policy "jadwal_khusus: pemilik saja" on public.jadwal_khusus
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "menu_tanggal: pemilik saja" on public.menu_tanggal
  for all to authenticated
  using (owner_id = auth.uid())
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.produk p where p.id = produk_id and p.owner_id = auth.uid())
  );

-- 3. PENDAFTARAN: buat baris toko otomatis dari metadata akun baru

create or replace function public.buat_toko_untuk_akun_baru()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text;
  v_nama text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'nama_toko'), ''), 'Toko Saya');
  v_wa   text := coalesce(nullif(new.raw_user_meta_data ->> 'no_wa', ''), '6280000000000');
begin
  v_slug := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'slug', v_nama), '[^a-zA-Z0-9]+', '-', 'g'));
  v_slug := trim(both '-' from v_slug);
  if char_length(v_slug) < 3 then v_slug := 'toko-' || v_slug; end if;
  v_slug := left(v_slug, 32);
  -- Bila slug sudah dipakai, tambahkan akhiran acak.
  while exists (select 1 from public.toko where slug = v_slug) loop
    v_slug := left(v_slug, 32) || '-' || substr(md5(random()::text), 1, 4);
  end loop;

  insert into public.toko (id, slug, nama, no_wa) values (new.id, v_slug, v_nama, v_wa);
  return new;
end;
$$;

create trigger saat_akun_baru
  after insert on auth.users
  for each row execute function public.buat_toko_untuk_akun_baru();

-- 4. FUNGSI BANTU

create or replace function public.hari_ini_wib()
returns date language sql stable as $$
  select (now() at time zone 'Asia/Jakarta')::date;
$$;

-- Apakah toko menerima pesanan pada tanggal tertentu.
create or replace function public.toko_buka(p_owner uuid, p_tanggal date)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select j.buka from public.jadwal_khusus j where j.owner_id = p_owner and j.tanggal = p_tanggal),
    (select extract(isodow from p_tanggal)::smallint = any (t.hari_buka) from public.toko t where t.id = p_owner),
    false
  );
$$;

-- Apakah PO untuk tanggal tertentu masih dibuka (dihitung dalam WIB).
create or replace function public.po_masih_buka(p_owner uuid, p_tanggal date)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select (now() at time zone 'Asia/Jakarta')
            < ((p_tanggal - t.batas_hari)::timestamp + coalesce(t.batas_jam, time '24:00'))
     from public.toko t where t.id = p_owner),
    false
  );
$$;

-- Kuota sebuah produk pada satu tanggal; null berarti tidak dijual.
create or replace function public.kuota_tanggal(p_produk uuid, p_tanggal date)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select case
           when not p.aktif then null
           when m.produk_id is null then p.kapasitas_harian
           when not m.dijual then null
           else coalesce(m.kuota, p.kapasitas_harian)
         end
  from public.produk p
  left join public.menu_tanggal m on m.produk_id = p.id and m.tanggal = p_tanggal
  where p.id = p_produk;
$$;

-- Aturan tunggal "boleh dibatalkan pelanggan", dipakai di lacak & pembatalan.
create or replace function public.bisa_dibatalkan_pelanggan(p_status public.status_pesanan, p_tanggal date)
returns boolean
language sql
stable
as $$
  select p_status = 'diterima' and p_tanggal > public.hari_ini_wib();
$$;

-- 5. FUNGSI PUBLIK (untuk pelanggan tanpa login)

-- Etalase toko: ditambah info batas pemesanan.
create or replace function public.toko_publik(p_slug text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'nama',  t.nama,
    'slug',  t.slug,
    'no_wa', t.no_wa,
    'alamat', t.alamat,
    'batas_hari', t.batas_hari,
    'batas_jam', to_char(t.batas_jam, 'HH24:MI'),
    'produk', coalesce((
      select json_agg(json_build_object(
               'id', p.id, 'nama', p.nama, 'deskripsi', p.deskripsi,
               'harga', p.harga, 'foto_url', p.foto_url,
               'kapasitas_harian', p.kapasitas_harian)
             order by p.nama)
      from public.produk p
      where p.owner_id = t.id and p.aktif
    ), '[]'::json)
  )
  from public.toko t
  where t.slug = p_slug;
$$;

-- Daftar tanggal buka: tanggal yang PO-nya sudah ditutup tidak ditampilkan.
create or replace function public.tanggal_buka(p_slug text, p_hari integer default 60)
returns table (tanggal date)
language sql
stable
security definer
set search_path = public
as $$
  select d::date
  from public.toko t
  cross join generate_series(
    public.hari_ini_wib(),
    public.hari_ini_wib() + least(greatest(p_hari, 1), 90),
    interval '1 day'
  ) as d
  where t.slug = p_slug
    and public.toko_buka(t.id, d::date)
    and public.po_masih_buka(t.id, d::date)
  order by 1;
$$;

-- Sisa kuota: hanya menu yang dijual pada tanggal tersebut.
create or replace function public.sisa_kuota(p_slug text, p_tanggal date)
returns table (produk_id uuid, sisa integer)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, greatest(k.kuota - coalesce(u.qty, 0), 0)::integer
  from public.toko t
  join public.produk p on p.owner_id = t.id and p.aktif
  cross join lateral (select public.kuota_tanggal(p.id, p_tanggal) as kuota) k
  left join lateral (
    select sum(pi.qty) as qty
    from public.pesanan_item pi
    join public.pesanan ps on ps.id = pi.pesanan_id
    where pi.produk_id = p.id and ps.tanggal_kirim = p_tanggal and ps.status <> 'dibatalkan'
  ) u on true
  where t.slug = p_slug and k.kuota is not null;
$$;

-- Membuat pesanan + validasi kuota secara atomik (ditambah cek batas waktu PO).
-- p_items: [{"produk_id": "...", "qty": 2}, ...]
create or replace function public.buat_pesanan(
  p_slug     text,
  p_nama     text,
  p_no_wa    text,
  p_tanggal  date,
  p_metode   public.metode_pesanan,
  p_alamat   text,
  p_catatan  text,
  p_items    jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_toko      public.toko%rowtype;
  v_item      jsonb;
  v_produk    public.produk%rowtype;
  v_qty       integer;
  v_terpakai  integer;
  v_kuota     integer;
  v_total     integer := 0;
  v_kode      text;
  v_pesanan   uuid;
  v_huruf     constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  select * into v_toko from public.toko where slug = p_slug;
  if not found then raise exception 'TOKO_TIDAK_DITEMUKAN'; end if;

  if p_tanggal < public.hari_ini_wib() then raise exception 'TANGGAL_LEWAT'; end if;
  if p_tanggal > public.hari_ini_wib() + 90 then raise exception 'TANGGAL_TERLALU_JAUH'; end if;
  if not public.toko_buka(v_toko.id, p_tanggal) then raise exception 'TOKO_TUTUP'; end if;
  if not public.po_masih_buka(v_toko.id, p_tanggal) then raise exception 'PO_DITUTUP'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'KERANJANG_KOSONG';
  end if;
  if p_metode = 'antar' and coalesce(trim(p_alamat), '') = '' then raise exception 'ALAMAT_WAJIB'; end if;

  -- Kunci per toko+tanggal agar dua pesanan bersamaan tidak melewati kuota.
  perform pg_advisory_xact_lock(hashtext(v_toko.id::text || p_tanggal::text));

  -- Kode unik mudah dibaca, contoh: PO-1228-K7MD
  loop
    v_kode := 'PO-' || to_char(p_tanggal, 'MMDD') || '-' ||
              (select string_agg(substr(v_huruf, 1 + floor(random() * length(v_huruf))::int, 1), '')
               from generate_series(1, 4));
    exit when not exists (select 1 from public.pesanan where kode = v_kode);
  end loop;

  insert into public.pesanan (owner_id, kode, nama_pelanggan, no_wa, tanggal_kirim, metode, alamat, catatan)
  values (v_toko.id, v_kode, trim(p_nama), p_no_wa, p_tanggal, p_metode,
          nullif(trim(p_alamat), ''), nullif(trim(p_catatan), ''))
  returning id into v_pesanan;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 1000 then raise exception 'JUMLAH_TIDAK_VALID'; end if;

    select * into v_produk from public.produk
    where id = (v_item ->> 'produk_id')::uuid and owner_id = v_toko.id and aktif;
    if not found then raise exception 'PRODUK_TIDAK_TERSEDIA'; end if;

    v_kuota := public.kuota_tanggal(v_produk.id, p_tanggal);
    if v_kuota is null then raise exception 'PRODUK_TIDAK_DIJUAL:%', v_produk.nama; end if;

    select coalesce(sum(pi.qty), 0) into v_terpakai
    from public.pesanan_item pi
    join public.pesanan ps on ps.id = pi.pesanan_id
    where pi.produk_id = v_produk.id and ps.tanggal_kirim = p_tanggal and ps.status <> 'dibatalkan';

    if v_terpakai + v_qty > v_kuota then
      raise exception 'KUOTA_PENUH:%:%', v_produk.nama, greatest(v_kuota - v_terpakai, 0);
    end if;

    insert into public.pesanan_item (pesanan_id, owner_id, produk_id, nama_produk, qty, harga)
    values (v_pesanan, v_toko.id, v_produk.id, v_produk.nama, v_qty, v_produk.harga);

    v_total := v_total + v_qty * v_produk.harga;
  end loop;

  update public.pesanan set total = v_total where id = v_pesanan;
  return v_kode;
end;
$$;

-- Lacak pesanan: ditambah info pembatalan.
create or replace function public.lacak_pesanan(p_kode text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'kode', ps.kode,
    'nama_pelanggan', split_part(ps.nama_pelanggan, ' ', 1),
    'tanggal_kirim', ps.tanggal_kirim,
    'metode', ps.metode,
    'status', ps.status,
    'total', ps.total,
    'dibuat_pada', ps.dibuat_pada,
    'bisa_batal', public.bisa_dibatalkan_pelanggan(ps.status, ps.tanggal_kirim) and ps.gagal_verifikasi < 5,
    'dibatalkan_oleh', ps.dibatalkan_oleh,
    'toko', json_build_object('nama', t.nama, 'slug', t.slug, 'no_wa', t.no_wa),
    'item', (select json_agg(json_build_object('nama', pi.nama_produk, 'qty', pi.qty, 'harga', pi.harga))
             from public.pesanan_item pi where pi.pesanan_id = ps.id)
  )
  from public.pesanan ps
  join public.toko t on t.id = ps.owner_id
  where ps.kode = upper(trim(p_kode));
$$;

-- Pembatalan oleh pelanggan. Mengembalikan JSON (bukan exception) agar
-- penghitung salah verifikasi tetap tersimpan.
create or replace function public.batalkan_pesanan(p_kode text, p_digit text, p_alasan text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v    public.pesanan%rowtype;
  v_sisa text;
begin
  select * into v from public.pesanan where kode = upper(trim(p_kode)) for update;
  if not found then return json_build_object('ok', false, 'galat', 'PESANAN_TIDAK_DITEMUKAN'); end if;
  if v.status = 'dibatalkan' then return json_build_object('ok', false, 'galat', 'SUDAH_DIBATALKAN'); end if;
  if v.gagal_verifikasi >= 5 then return json_build_object('ok', false, 'galat', 'TERKUNCI'); end if;
  if not public.bisa_dibatalkan_pelanggan(v.status, v.tanggal_kirim) then
    return json_build_object('ok', false, 'galat', 'TIDAK_BISA_DIBATALKAN');
  end if;

  if coalesce(p_digit, '') !~ '^[0-9]{4}$' or right(v.no_wa, 4) <> p_digit then
    update public.pesanan set gagal_verifikasi = gagal_verifikasi + 1 where id = v.id;
    return json_build_object('ok', false, 'galat', 'VERIFIKASI_GAGAL', 'sisa_percobaan', 4 - v.gagal_verifikasi);
  end if;

  update public.pesanan
     set status = 'dibatalkan',
         dibatalkan_oleh = 'pelanggan',
         dibatalkan_pada = now(),
         alasan_batal = nullif(left(trim(coalesce(p_alasan, '')), 300), '')
   where id = v.id;

  -- Sisa kuota terbaru untuk produk-produk di pesanan ini, pada tanggal yang sama.
  select string_agg(p.nama || ': sisa ' || greatest(p.kapasitas_harian - coalesce(terpakai.qty, 0), 0) || ' porsi', '; ' order by p.nama)
    into v_sisa
  from public.produk p
  left join lateral (
    select sum(pi2.qty) as qty
    from public.pesanan_item pi2
    join public.pesanan ps2 on ps2.id = pi2.pesanan_id
    where pi2.produk_id = p.id and ps2.tanggal_kirim = v.tanggal_kirim and ps2.status <> 'dibatalkan'
  ) terpakai on true
  where p.id in (select produk_id from public.pesanan_item where pesanan_id = v.id);

  insert into public.notifikasi (owner_id, pesanan_id, jenis, judul, isi)
  values (
    v.owner_id, v.id, 'pembatalan',
    'Pesanan ' || v.kode || ' dibatalkan pelanggan',
    v.nama_pelanggan || ' membatalkan pesanan untuk ' || to_char(v.tanggal_kirim, 'DD-MM-YYYY') || '. ' ||
    'Sisa kuota sekarang: ' || coalesce(v_sisa, '-') || '.' ||
    coalesce(' Alasan: ' || nullif(left(trim(coalesce(p_alasan, '')), 300), ''), '')
  );

  return json_build_object('ok', true);
end;
$$;

-- 6. FUNGSI PENJUAL (security invoker: tetap tunduk pada RLS)

-- Rekap produksi: kuota yang ditampilkan mengikuti kuota tanggal tersebut.
create or replace function public.rekap_produksi(p_mulai date, p_selesai date)
returns table (
  tanggal           date,
  produk_id         uuid,
  nama_produk       text,
  total_porsi       integer,
  kapasitas_harian  integer,
  hasil_per_adonan  integer,
  jumlah_adonan     integer
)
language sql
stable
security invoker
set search_path = public
as $$
  select ps.tanggal_kirim,
         p.id,
         p.nama,
         sum(pi.qty)::integer,
         coalesce(public.kuota_tanggal(p.id, ps.tanggal_kirim), 0),
         p.hasil_per_adonan,
         ceil(sum(pi.qty)::numeric / p.hasil_per_adonan)::integer
  from public.pesanan ps
  join public.pesanan_item pi on pi.pesanan_id = ps.id
  join public.produk p on p.id = pi.produk_id
  where ps.owner_id = auth.uid()
    and ps.tanggal_kirim between p_mulai and p_selesai
    and ps.status <> 'dibatalkan'
  group by ps.tanggal_kirim, p.id, p.nama, p.hasil_per_adonan
  order by ps.tanggal_kirim, p.nama;
$$;

-- Kebutuhan bahan utama = jumlah adonan (per hari) x takaran per adonan.
create or replace function public.rekap_bahan(p_mulai date, p_selesai date)
returns table (
  bahan_id          uuid,
  nama              text,
  satuan            text,
  kebutuhan         numeric,
  stok              numeric,
  harus_beli        numeric,
  harga_per_satuan  numeric,
  perkiraan_biaya   numeric
)
language sql
stable
security invoker
set search_path = public
as $$
  with adonan as (
    select r.produk_id, sum(r.jumlah_adonan) as jumlah_adonan
    from public.rekap_produksi(p_mulai, p_selesai) r
    group by r.produk_id
  ),
  kebutuhan as (
    select t.bahan_id, sum(a.jumlah_adonan * t.jumlah_per_adonan) as kebutuhan
    from adonan a
    join public.takaran t on t.produk_id = a.produk_id
    group by t.bahan_id
  )
  select b.id, b.nama, b.satuan,
         round(k.kebutuhan, 3),
         b.stok,
         round(greatest(k.kebutuhan - b.stok, 0), 3),
         b.harga_per_satuan,
         round(greatest(k.kebutuhan - b.stok, 0) * b.harga_per_satuan, 0)
  from kebutuhan k
  join public.bahan b on b.id = k.bahan_id
  order by b.nama;
$$;

-- HPP per porsi = (biaya bahan utama per adonan + biaya lain per adonan) / hasil per adonan.
create or replace function public.hpp_produk()
returns table (
  produk_id               uuid,
  nama                    text,
  harga                   integer,
  hasil_per_adonan        integer,
  biaya_bahan_per_adonan  numeric,
  biaya_lain_per_adonan   integer,
  hpp_per_porsi           numeric,
  untung_per_porsi        numeric,
  margin_persen           numeric,
  jumlah_bahan            integer
)
language sql
stable
security invoker
set search_path = public
as $$
  select p.id, p.nama, p.harga, p.hasil_per_adonan,
         coalesce(sum(t.jumlah_per_adonan * b.harga_per_satuan), 0),
         p.biaya_lain_per_adonan,
         round((coalesce(sum(t.jumlah_per_adonan * b.harga_per_satuan), 0) + p.biaya_lain_per_adonan) / p.hasil_per_adonan, 0),
         round(p.harga - (coalesce(sum(t.jumlah_per_adonan * b.harga_per_satuan), 0) + p.biaya_lain_per_adonan) / p.hasil_per_adonan, 0),
         case when p.harga = 0 then 0
              else round(100 * (p.harga - (coalesce(sum(t.jumlah_per_adonan * b.harga_per_satuan), 0) + p.biaya_lain_per_adonan) / p.hasil_per_adonan) / p.harga, 1)
         end,
         count(t.bahan_id)::integer
  from public.produk p
  left join public.takaran t on t.produk_id = p.id
  left join public.bahan b on b.id = t.bahan_id
  where p.owner_id = auth.uid()
  group by p.id
  order by p.nama;
$$;

-- 7. IZIN AKSES DATA API
-- RLS tetap membatasi setiap penjual ke datanya sendiri;
-- pelanggan (anon) tidak mendapat akses tabel, hanya fungsi publik.

grant usage on schema public to anon, authenticated;
grant usage on type public.status_pesanan, public.metode_pesanan to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;

grant execute on function
  public.toko_publik(text),
  public.tanggal_buka(text, integer),
  public.sisa_kuota(text, date),
  public.buat_pesanan(text, text, text, date, public.metode_pesanan, text, text, jsonb),
  public.lacak_pesanan(text),
  public.batalkan_pesanan(text, text, text)
to anon, authenticated;

revoke execute on function
  public.toko_buka(uuid, date),
  public.po_masih_buka(uuid, date),
  public.kuota_tanggal(uuid, date),
  public.rekap_produksi(date, date),
  public.rekap_bahan(date, date),
  public.hpp_produk()
from public, anon;

grant execute on function
  public.toko_buka(uuid, date),
  public.po_masih_buka(uuid, date),
  public.kuota_tanggal(uuid, date),
  public.rekap_produksi(date, date),
  public.rekap_bahan(date, date),
  public.hpp_produk()
to authenticated;

-- 8. PENYIMPANAN FOTO PRODUK (Supabase Storage)

insert into storage.buckets (id, name, public)
values ('foto-produk', 'foto-produk', true)
on conflict (id) do nothing;

create policy "foto: unggah ke folder sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'foto-produk' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "foto: ubah milik sendiri" on storage.objects
  for update to authenticated
  using (bucket_id = 'foto-produk' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "foto: hapus milik sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'foto-produk' and (storage.foldername(name))[1] = auth.uid()::text);
