import type { Metadata } from "next";
import { Inter, Special_Elite } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const specialElite = Special_Elite({ variable: "--font-special-elite", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Bad Roommates",
  description: "A detective game about shared-dorm life, where four AI roommates all say it wasn't them.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${specialElite.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
