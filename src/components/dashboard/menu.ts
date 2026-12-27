import {
  Home, ClipboardList, CalendarDays, ShoppingBasket, Package, Wheat, Calculator, Settings, CalendarCheck,
} from "lucide-react";

export const menuUtama = [
  { href: "/dashboard", label: "Beranda", ikon: Home },
  { href: "/dashboard/pesanan", label: "Pesanan", ikon: ClipboardList },
  { href: "/dashboard/produksi", label: "Produksi", ikon: CalendarDays },
  { href: "/dashboard/belanja", label: "Belanja", ikon: ShoppingBasket },
];

export const menuKelola = [
  { href: "/dashboard/jadwal", label: "Jadwal Jualan", ikon: CalendarCheck },
  { href: "/dashboard/produk", label: "Produk & Takaran", ikon: Package },
  { href: "/dashboard/bahan", label: "Bahan Utama", ikon: Wheat },
  { href: "/dashboard/hpp", label: "HPP & Untung", ikon: Calculator },
  { href: "/dashboard/pengaturan", label: "Pengaturan Toko", ikon: Settings },
];
