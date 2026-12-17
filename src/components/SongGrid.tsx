"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Music,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { SongData } from "@/lib/songs";

const ITEMS_PER_PAGE = 12;

export default function SongGrid({ songs }: { songs: SongData[] }) {
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
  };

  // Urutan prioritas:
  // 1. Judul Kanji > 2. Judul Romaji > 3. Judul English > 4. Album & Artis > 5. Lirik
  const filteredSongs = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return songs;

    const scoredSongs: { song: SongData; priority: number }[] = [];

    for (const song of songs) {
      if (song.title.kanji.toLowerCase().includes(q)) {
        scoredSongs.push({ song, priority: 1 });
        continue;
      }

      if (song.title.romaji.toLowerCase().includes(q)) {
        scoredSongs.push({ song, priority: 2 });
        continue;
      }

      if (song.title.english && song.title.english.toLowerCase().includes(q)) {
        scoredSongs.push({ song, priority: 3 });
        continue;
      }

      const matchAlbumOrArtist =
        (song.album && song.album.toLowerCase().includes(q)) ||
        song.artist.toLowerCase().includes(q);

      if (matchAlbumOrArtist) {
        scoredSongs.push({ song, priority: 4 });
        continue;
      }

      const matchLyrics = song.lines.some(
        (l) =>
          l.kanji.toLowerCase().includes(q) ||
          l.romaji.toLowerCase().includes(q) ||
          l.en.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
      );

      if (matchLyrics) {
        scoredSongs.push({ song, priority: 5 });
      }
    }

    return scoredSongs
      .sort((a, b) => {
        if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }
        return a.song.title.romaji.localeCompare(b.song.title.romaji);
      })
      .map((item) => item.song);
  }, [query, songs]);

  const totalPages = Math.max(1, Math.ceil(filteredSongs.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedSongs = useMemo(() => {
    const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredSongs.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredSongs, safePage]);

  const goToPage = (page: number) => {
    const target = Math.min(totalPages, Math.max(1, page));
    setCurrentPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto mb-10">
        <Search className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Cari judul lagu, penyanyi, album, atau potongan lirik..."
          className="w-full pl-12 pr-16 py-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 text-sm md:text-base transition-all"
        />
        {query && (
          <button
            onClick={() => handleQueryChange("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          >
            Reset
          </button>
        )}
      </div>

      {/* Info jumlah hasil saat mencari */}
      {query.trim() && filteredSongs.length > 0 && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 text-center">
          Menampilkan {filteredSongs.length} hasil (Kanji → Romaji → English → Album → Lirik)
        </p>
      )}

      {/* Grid Tampilan Lagu */}
      {filteredSongs.length === 0 ? (
        <div className="text-center py-16 text-zinc-500 dark:text-zinc-400">
          <Music className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>Tidak ditemukan lagu yang cocok dengan pencarianmu.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedSongs.map((song) => (
              <Link
                key={song.slug}
                href={`/song/${song.slug}`}
                className="group flex flex-col justify-between p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                      <Sparkles className="w-3 h-3" /> 4 Bahasa
                    </span>
                    <span className="text-xs text-zinc-400">
                      {song.lines.length} baris
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {song.title.kanji}
                  </h2>
                  <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300 line-clamp-1">
                    {song.title.romaji}
                  </p>
                  {song.title.english && (
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 line-clamp-1 mt-0.5">
                      {song.title.english}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-medium truncate">{song.artist}</span>
                  {song.album && (
                    <span className="text-[11px] text-zinc-400 truncate max-w-[45%]">
                      {song.album}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`w-9 h-9 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                        page === safePage
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
