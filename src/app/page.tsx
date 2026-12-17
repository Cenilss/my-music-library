import Link from "next/link";
import { BookOpen, PlusCircle } from "lucide-react";
import { getAllSongs } from "@/lib/songs";
import { getAuthStatus } from "@/lib/auth";
import SongGrid from "@/components/SongGrid";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const songs = getAllSongs();
  const auth = await getAuthStatus();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-bold text-lg tracking-tight text-zinc-900 dark:text-zinc-100"
        >
          <BookOpen className="w-5 h-5 text-indigo-500" />
          <span>MyMusicLibrary</span>
        </Link>

        <div className="flex items-center gap-2.5">
          {auth.authorized && (
            <Link
              href="/generator"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Studio Lagu</span>
            </Link>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-4">
            MyMusicLibrary
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Arsip pribadi lagu-lagu pilihan lengkap dengan teks Kanji asli,
            pelafalan Romaji, serta terjemahan Bahasa Inggris dan Bahasa
            Indonesia baris demi baris.
          </p>

          {/* Jumlah Lagu di Beranda (setelah deskripsi, di atas search) */}
          <div className="mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-medium">
            <span>{songs.length}</span>
            <span>lagu tersimpan di arsip</span>
          </div>
        </div>

        <SongGrid songs={songs} />
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-zinc-400 dark:text-zinc-600 border-t border-zinc-200/60 dark:border-zinc-800/60">
        © 2026 MyMusicLibrary • Cenilss
      </footer>
    </div>
  );
}
