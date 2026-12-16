"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Music, Sparkles } from "lucide-react";
import type { SongData } from "@/lib/songs";

export default function SongGrid({ songs }: { songs: SongData[] }) {
  const [query, setQuery] = useState("");

  const filteredSongs = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return songs;
    return songs.filter((song) => {
      const inMeta =
        song.title.kanji.toLowerCase().includes(q) ||
        song.title.romaji.toLowerCase().includes(q) ||
        (song.title.english && song.title.english.toLowerCase().includes(q)) ||
        song.artist.toLowerCase().includes(q) ||
        (song.album && song.album.toLowerCase().includes(q));

      if (inMeta) return true;

      return song.lines.some(
        (l) =>
          l.kanji.toLowerCase().includes(q) ||
          l.romaji.toLowerCase().includes(q) ||
          l.en.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
      );
    });
  }, [query, songs]);

  return (
    <div>
      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto mb-10">
        <Search className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul lagu, penyanyi, atau potongan lirik..."
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 text-sm md:text-base transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          >
            Reset
          </button>
        )}
      </div>

      {/* Grid Tampilan Lagu */}
      {filteredSongs.length === 0 ? (
        <div className="text-center py-16 text-zinc-500 dark:text-zinc-400">
          <Music className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>Tidak ditemukan lagu yang cocok dengan pencarianmu.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSongs.map((song) => (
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
      )}
    </div>
  );
}
