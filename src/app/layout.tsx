import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "MyMusicLibrary — Koleksi Lirik & Terjemahan Pribadi",
  description: "Arsip pribadi lirik lagu lengkap dengan Kanji, Romaji, English, dan terjemahan Bahasa Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased selection:bg-indigo-500/20 selection:text-indigo-600 dark:selection:text-indigo-300">
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
