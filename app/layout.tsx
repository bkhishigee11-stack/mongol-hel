import type { Metadata } from "next";
import { Noto_Sans, Noto_Serif } from "next/font/google";
import PromoBadge from "@/components/PromoBadge";
import "./globals.css";

const notoSans = Noto_Sans({
  subsets: ["latin", "cyrillic"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin", "cyrillic"],
  variable: "--font-noto-serif",
  display: "swap",
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  title: "Уран зохиолын хичээл — Дүрүүдтэй ярилц",
  description:
    "Монгол уран зохиолыг дүрүүдтэй нь харилцан ярилцаж судлах платформ. Багш нар анги үүсгэж, сурагчид даалгавраар оролцоно.",
  openGraph: {
    title: "Уран зохиолын хичээл 📜",
    description:
      "Тэмүжинтэй ярилц, Өүлэнгаас асуу — зохиолын дүрүүдтэй харилцан ярилцаж уран зохиолыг сурах.",
    type: "website",
    locale: "mn_MN",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn" className={`${notoSans.variable} ${notoSerif.variable}`}>
      <body>
        {children}
        <PromoBadge />
      </body>
    </html>
  );
}
