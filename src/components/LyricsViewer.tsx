"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Settings,
  Eye,
  EyeOff,
  Minus,
  Plus,
  Pencil,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import type { SongData } from "@/lib/songs";
import ThemeToggle from "@/components/ThemeToggle";

type TextAlign = "left" | "center" | "right" | "justify";

const SETTINGS_STORAGE_KEY = "mml_lyrics_viewer_settings";

type SavedSettings = {
  showKanji: boolean;
  showRomaji: boolean;
  showEn: boolean;
  showId: boolean;
  fontScale: number;
  textAlign: TextAlign;
};

export default function LyricsViewer({
  song,
  canEdit = false,
}: {
  song: SongData;
  canEdit?: boolean;
}) {
  const [showChrome, setShowChrome] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [showKanji, setShowKanji] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);
  const [showEn, setShowEn] = useState(true);
  const [showId, setShowId] = useState(true);
  const [fontScale, setFontScale] = useState(100);
  const [textAlign, setTextAlign] = useState<TextAlign>("left");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<SavedSettings>;
        if (typeof saved.showKanji === "boolean") setShowKanji(saved.showKanji);
        if (typeof saved.showRomaji === "boolean") setShowRomaji(saved.showRomaji);
        if (typeof saved.showEn === "boolean") setShowEn(saved.showEn);
        if (typeof saved.showId === "boolean") setShowId(saved.showId);
        if (typeof saved.fontScale === "number") {
          setFontScale(Math.min(200, Math.max(80, saved.fontScale)));
        }
        if (
          saved.textAlign === "left" ||
          saved.textAlign === "center" ||
          saved.textAlign === "right" ||
          saved.textAlign === "justify"
        ) {
          setTextAlign(saved.textAlign);
        }
      }
    } catch {
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      const settings: SavedSettings = {
        showKanji,
        showRomaji,
        showEn,
        showId,
        fontScale,
        textAlign,
      };
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
    }
  }, [isLoaded, showKanji, showRomaji, showEn, showId, fontScale, textAlign]);

  const ALIGN_CLASS: Record<TextAlign, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
    justify: "text-justify",
  };

  export default function LyricsViewer({
    song,
    canEdit = false,
  }: {
    song: SongData;
    canEdit?: boolean;
  }) {
    const [showChrome, setShowChrome] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const [showKanji, setShowKanji] = useState(true);
    const [showRomaji, setShowRomaji] = useState(true);
    const [showEn, setShowEn] = useState(true);
    const [showId, setShowId] = useState(true);
    const [fontScale, setFontScale] = useState(100);
    const [textAlign, setTextAlign] = useState<TextAlign>("left");

    const handleScreenTap = () => {
      if (typeof window !== "undefined" && window.getSelection()?.toString()) {
        return;
      }
      if (showSettings) {
        setShowSettings(false);
        return;
      }
      setShowChrome((prev) => !prev);
    };

    const adjustScale = (delta: number) => {
      setFontScale((prev) => Math.min(200, Math.max(80, prev + delta)));
    };

    return (
      <div
        onClick={handleScreenTap}
        className="min-h-screen cursor-pointer select-text bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors"
      >
        {/* E-Reader Top Header */}
        <header
          onClick={(e) => e.stopPropagation()}
          className={`fixed top-0 inset-x-0 z-40 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-transform duration-300 ${showChrome ? "translate-y-0" : "-translate-y-full pointer-events-none"
            }`}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base truncate">
                {song.title.kanji}
                {song.title.romaji ? ` — ${song.title.romaji}` : ""}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {song.artist}
                {song.album ? ` • ${song.album}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canEdit && (
                <Link
                  href={`/generator?edit=${song.slug}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </Link>
              )}
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Konten Lirik */}
        <main className="max-w-3xl mx-auto px-5 sm:px-8 pt-16 pb-28">
          <div className="text-center mb-12 pb-8 border-b border-zinc-200/70 dark:border-zinc-800/70">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2">
              {song.title.kanji}
            </h2>
            <p className="text-base sm:text-lg font-medium text-indigo-600 dark:text-indigo-400">
              {song.title.romaji}
            </p>
            {song.title.english && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                {song.title.english}
              </p>
            )}
            <p className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 mt-3">
              {song.artist}
              {song.album ? ` • ${song.album}` : ""}
            </p>
            <p className="text-[11px] text-zinc-400/80 dark:text-zinc-600 mt-4">
              Ketuk layar untuk menampilkan menu Kembali &amp; Setting
            </p>
          </div>

          <div
            className={`space-y-7 transition-all ${ALIGN_CLASS[textAlign]}`}
            style={{ fontSize: `${fontScale}%` }}
          >
            {song.lines.map((line, idx) => (
              <div key={idx} className="space-y-1">
                {showKanji && (
                  <p className="font-bold text-[1.1em] leading-snug text-zinc-900 dark:text-zinc-100">
                    {line.kanji}
                  </p>
                )}
                {showRomaji && (
                  <p className="italic text-[0.95em] leading-snug text-indigo-600 dark:text-indigo-400">
                    {line.romaji}
                  </p>
                )}
                {showEn && (
                  <p className="text-[0.92em] leading-snug text-sky-700 dark:text-sky-400">
                    {line.en}
                  </p>
                )}
                {showId && (
                  <p className="font-medium text-[0.95em] leading-snug text-emerald-700 dark:text-emerald-400">
                    {line.id}
                  </p>
                )}
              </div>
            ))}
          </div>
        </main>

        {/* Panel Setting */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`fixed bottom-16 inset-x-0 z-40 px-4 transition-all duration-300 ${showChrome && showSettings
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-6 pointer-events-none"
            }`}
        >
          <div className="max-w-xl mx-auto p-4 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4">
            {/* Toggle 4 Bahasa */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowKanji((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${showKanji
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                  }`}
              >
                {showKanji ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Kanji</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRomaji((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${showRomaji
                    ? "bg-indigo-600 text-white"
                    : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                  }`}
              >
                {showRomaji ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Romaji</span>
              </button>

              <button
                type="button"
                onClick={() => setShowEn((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${showEn
                    ? "bg-sky-500 text-white"
                    : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                  }`}
              >
                {showEn ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>English</span>
              </button>

              <button
                type="button"
                onClick={() => setShowId((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${showId
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                  }`}
              >
                {showId ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Indonesia</span>
              </button>
            </div>

            {/* Kontrol Ukuran Font & Alignment */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* Font Size */}
              <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
                <button
                  type="button"
                  onClick={() => adjustScale(-10)}
                  className="px-3.5 py-2 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="Perkecil teks"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-xs font-bold tabular-nums min-w-[60px] text-center">
                  {fontScale}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustScale(10)}
                  className="px-3.5 py-2 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="Perbesar teks"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Alignment */}
              <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 overflow-hidden divide-x divide-zinc-200 dark:divide-zinc-700">
                {(
                  [
                    { value: "left", label: "Rata kiri", Icon: AlignLeft },
                    { value: "center", label: "Rata tengah", Icon: AlignCenter },
                    { value: "right", label: "Rata kanan", Icon: AlignRight },
                  ] as const
                ).map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTextAlign(value)}
                    aria-label={label}
                    title={label}
                    className={`px-3 py-2 transition-colors ${textAlign === value
                        ? "bg-indigo-600 text-white"
                        : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* E-Reader Bottom Footer: Kembali | Setting */}
        <footer
          onClick={(e) => e.stopPropagation()}
          className={`fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-200/80 dark:border-zinc-800/80 transition-transform duration-300 ${showChrome ? "translate-y-0" : "translate-y-full pointer-events-none"
            }`}
        >
          <div className="max-w-3xl mx-auto grid grid-cols-2 divide-x divide-zinc-200 dark:divide-zinc-800 h-14">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className={`flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${showSettings
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40"
                  : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
            >
              <Settings className="w-4 h-4" />
              <span>Setting</span>
            </button>
          </div>
        </footer>
      </div>
    );
  }