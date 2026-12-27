import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Takaran - Pre-order UMKM Kuliner", template: "%s | Takaran" },
  description:
    "Kelola pre-order, kuota produksi, kebutuhan bahan baku, dan HPP usaha kuliner rumahan dalam satu tempat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#653F25",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
