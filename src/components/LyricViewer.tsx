"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3, Eye, EyeOff, Minus, Plus } from "lucide-react";
import type { SongData } from "@/lib/songs";
import ThemeToggle from "./ThemeToggle";

type LangKey = "kanji" | "romaji" | "en" | "id";

interface VisibilityState {
  kanji: boolean;
  romaji: boolean;
  en: boolean;
  id: boolean;
}

const MIN_SCALE = 50;
const MAX_SCALE = 200;
const STEP_SCALE = 10;

export default function LyricViewer({
  song,
  canEdit,
}: {
  song: SongData;
  canEdit: boolean;
}) {
  const [visible, setVisible] = useState<VisibilityState>({
    kanji: true,
    romaji: true,
    en: true,
    id: true,
  });

  const [fontScale, setFontScale] = useState<number>(100);

  useEffect(() => {
    const savedVisibility = localStorage.getItem("lyric_visibility");
    if (savedVisibility) {
      try {
        setVisible(JSON.parse(savedVisibility));
      } catch {}
    }

    const savedScale = localStorage.getItem("lyric_font_scale");
    if (savedScale) {
      const parsed = Number(savedScale);
      if (!Number.isNaN(parsed) && parsed >= MIN_SCALE && parsed <= MAX_SCALE) {
        setFontScale(parsed);
      }
    }
  }, []);

  const toggleLang = (key: LangKey) => {
    setVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.kanji && !next.romaji && !next.en && !next.id) {
        return prev;
      }
      localStorage.setItem("lyric_visibility", JSON.stringify(next));
      return next;
    });
  };

  const updateFontScale = (newScale: number) => {
    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
    setFontScale(clamped);
    localStorage.setItem("lyric_font_scale", String(clamped));
  };

  const scaleMultiplier = fontScale / 100;

  const toggleItems: { key: LangKey; label: string; activeClass: string }[] = [
    {
      key: "kanji",
      label: "Kanji",
      activeClass:
        "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100",
    },
    {
      key: "romaji",
      label: "Romaji",
      activeClass:
        "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500",
    },
    {
      key: "en",
      label: "English",
      activeClass:
        "bg-sky-600 text-white border-sky-600 dark:bg-sky-500 dark:border-sky-500",
    },
    {
      key: "id",
      label: "Indonesia",
      activeClass:
        "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500",
    },
  ];

  return (
    <div className="pb-16">
      {/* Header Lagu */}
      <header className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-6">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar</span>
          </Link>

          <div className="flex items-center gap-2">
            {canEdit && (
              <Link
                href={`/generator?edit=${song.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Lirik</span>
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {song.title.kanji}
          </h1>
          <p className="text-base sm:text-xl font-medium text-indigo-600 dark:text-indigo-400">
            {song.title.romaji}
          </p>
          {song.title.english && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {song.title.english}
            </p>
          )}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {song.artist}
            </span>
            {song.album && (
              <>
                <span>•</span>
                <span>{song.album}</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Sticky Control Bar */}
      <div className="sticky top-0 z-30 border-y border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* 4 Toggle Bahasa */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {toggleItems.map((item) => {
              const isActive = visible[item.key];
              return (
                <button
                  key={item.key}
                  onClick={() => toggleLang(item.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all ${
                    isActive
                      ? item.activeClass
                      : "bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 opacity-60 hover:opacity-100"
                  }`}
                >
                  {isActive ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Kontrol Ukuran Teks (50% - 200%, kelipatan 10%) */}
          <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
            <button
              onClick={() => updateFontScale(fontScale - STEP_SCALE)}
              disabled={fontScale <= MIN_SCALE}
              title="Perkecil Teks (-10%)"
              aria-label="Perkecil Teks"
              className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => updateFontScale(100)}
              title="Reset ke 100%"
              className="px-2 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-x border-zinc-200 dark:border-zinc-800 min-w-[3.25rem] text-center transition-colors"
            >
              {fontScale}%
            </button>

            <button
              onClick={() => updateFontScale(fontScale + STEP_SCALE)}
              disabled={fontScale >= MAX_SCALE}
              title="Perbesar Teks (+10%)"
              aria-label="Perbesar Teks"
              className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Konten Lirik */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 space-y-4">
        {song.lines.map((line, lineIdx) => (
          <div
            key={lineIdx}
            className="p-3.5 sm:p-4 rounded-xl border border-transparent hover:border-zinc-200/80 dark:hover:border-zinc-800/80 hover:bg-white/70 dark:hover:bg-zinc-900/40 transition-colors space-y-1"
          >
            {/* Baris 1: Kanji */}
            {visible.kanji && (
              <p
                style={{ fontSize: `${(1.375 * scaleMultiplier).toFixed(3)}rem` }}
                className="font-bold text-zinc-900 dark:text-zinc-50 leading-snug"
              >
                {line.kanji}
              </p>
            )}

            {/* Baris 2: Romaji */}
            {visible.romaji && (
              <p
                style={{ fontSize: `${(0.95 * scaleMultiplier).toFixed(3)}rem` }}
                className="italic font-medium text-indigo-600 dark:text-indigo-400 leading-snug"
              >
                {line.romaji}
              </p>
            )}

            {/* Baris 3: English */}
            {visible.en && (
              <p
                style={{ fontSize: `${(0.95 * scaleMultiplier).toFixed(3)}rem` }}
                className="text-zinc-600 dark:text-zinc-400 leading-relaxed pt-0.5"
              >
                {line.en}
              </p>
            )}

            {/* Baris 4: Indonesia */}
            {visible.id && (
              <p
                style={{ fontSize: `${(1.0625 * scaleMultiplier).toFixed(3)}rem` }}
                className="font-medium text-emerald-700 dark:text-emerald-400 leading-relaxed"
              >
                {line.id}
              </p>
            )}
          </div>
        ))}
      </article>
    </div>
  );
}
