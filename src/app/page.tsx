import Link from "next/link";
import { PlusCircle, BookOpen } from "lucide-react";
import { getAllSongs } from "@/lib/songs";
import { getAuthenticatedUser } from "@/lib/auth";
import SongGrid from "@/components/SongGrid";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const songs = getAllSongs();
  const auth = getAuthenticatedUser();

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span>MyMusicLibrary</span>
        </div>

        <div className="flex items-center gap-2.5">
          {auth.authorized && (
            <Link
              href="/generator"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Studio Lagu</span>
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>

      {/* Deskripsi Website */}
      <header className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
          MyMusicLibrary
        </h1>
        <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Arsip pribadi lagu-lagu pilihan lengkap dengan teks Kanji asli, pelafalan Romaji, 
          serta terjemahan Bahasa Inggris dan Bahasa Indonesia baris demi baris.
        </p>
      </header>

      {/* Search & Grid */}
      <SongGrid songs={songs} />
    </main>
  );
}
