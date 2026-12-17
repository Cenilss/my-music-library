"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RotateCcw,
  HardDrive,
  GitCommit,
  LogOut,
} from "lucide-react";
import type { SongData, LyricLine } from "@/lib/songs";
import ThemeToggle from "@/components/ThemeToggle";

const AI_PROMPT_TEMPLATE = `Tolong terjemahkan lirik lagu Jepang berikut dan langsung keluarkan hasilnya dalam format JSON valid tanpa penjelasan tambahan atau markdown backtick. Isi juga informasi metadata lagu (artist, album, title). Untuk setiap baris (lines), sertakan key: "kanji", "romaji", "en" (English), dan "id" (Bahasa Indonesia yang puitis dan natural).

Gunakan struktur persis seperti ini:
{
  "artist": "Nama Penyanyi",
  "album": "Nama Album (kosongkan string jika tidak tahu)",
  "title": {
    "kanji": "Judul Kanji",
    "romaji": "Judul Romaji",
    "english": "Judul English"
  },
  "lines": [
    {
      "kanji": "...",
      "romaji": "...",
      "en": "...",
      "id": "..."
    }
  ]
}

Lirik Kanji:
[TEMPEL LIRIK KANJI DI SINI]`;

function slugifyPart(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function buildAutoSlug(artistName: string, songRomaji: string): string {
  const a = slugifyPart(artistName);
  const t = slugifyPart(songRomaji);
  if (a && t) return `${a}-${t}`;
  return a || t || "";
}

export default function GeneratorStudio({
  authMode,
  githubUser,
}: {
  authMode: "local" | "github" | "unauthenticated";
  githubUser: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editParam = searchParams.get("edit");

  const [existingSongs, setExistingSongs] = useState<SongData[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>(editParam || "");
  const [originalSlug, setOriginalSlug] = useState<string>("");

  const [titleKanji, setTitleKanji] = useState("");
  const [titleRomaji, setTitleRomaji] = useState("");
  const [titleEnglish, setTitleEnglish] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManual, setIsSlugManual] = useState(false);

  const [lines, setLines] = useState<LyricLine[]>([
    { kanji: "", romaji: "", en: "", id: "" },
  ]);

  const [rawJsonInput, setRawJsonInput] = useState("");
  const [showJsonImport, setShowJsonImport] = useState(true);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
    target?: "local" | "github";
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const existingArtists = useMemo(() => {
    const unique = new Set<string>();
    existingSongs.forEach((s) => {
      if (s.artist && s.artist.trim()) {
        unique.add(s.artist.trim());
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [existingSongs]);

  const existingAlbums = useMemo(() => {
    const trimmedArtist = artist.trim().toLowerCase();
    const unique = new Set<string>();

    if (trimmedArtist) {
      existingSongs.forEach((s) => {
        if (
          s.album &&
          s.album.trim() &&
          s.artist.trim().toLowerCase() === trimmedArtist
        ) {
          unique.add(s.album.trim());
        }
      });
    }

    if (unique.size === 0) {
      existingSongs.forEach((s) => {
        if (s.album && s.album.trim()) {
          unique.add(s.album.trim());
        }
      });
    }

    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [existingSongs, artist]);

  const duplicateSong = useMemo(() => {
    const trimmedArtist = artist.trim().toLowerCase();
    const trimmedKanji = titleKanji.trim().toLowerCase();
    const trimmedRomaji = titleRomaji.trim().toLowerCase();
    const trimmedSlug = slug.trim().toLowerCase();

    if (!trimmedArtist && !trimmedSlug) return null;

    return (
      existingSongs.find((s) => {
        if (originalSlug && s.slug === originalSlug) return false;

        if (trimmedSlug && s.slug.toLowerCase() === trimmedSlug) return true;

        const sameArtist = s.artist.trim().toLowerCase() === trimmedArtist;
        if (!sameArtist) return false;

        const sameKanji =
          trimmedKanji && s.title.kanji.trim().toLowerCase() === trimmedKanji;
        const sameRomaji =
          trimmedRomaji &&
          s.title.romaji.trim().toLowerCase() === trimmedRomaji;

        return Boolean(sameKanji || sameRomaji);
      }) || null
    );
  }, [existingSongs, artist, titleKanji, titleRomaji, slug, originalSlug]);

  const fetchSongs = async () => {
    try {
      const res = await fetch("/api/songs");
      if (res.ok) {
        const data = await res.json();
        setExistingSongs(data.songs || []);
      }
    } catch { }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  useEffect(() => {
    if (!selectedSlug) {
      setOriginalSlug("");
      return;
    }
    const found = existingSongs.find((s) => s.slug === selectedSlug);
    if (found) {
      setOriginalSlug(found.slug);
      setSlug(found.slug);
      setIsSlugManual(true);
      setTitleKanji(found.title.kanji);
      setTitleRomaji(found.title.romaji);
      setTitleEnglish(found.title.english || "");
      setArtist(found.artist);
      setAlbum(found.album || "");
      setLines(found.lines);
      setShowJsonImport(false);
      setStatus(null);
    }
  }, [selectedSlug, existingSongs]);

  useEffect(() => {
    if (editParam) {
      setSelectedSlug(editParam);
    }
  }, [editParam]);

  useEffect(() => {
    if (!isSlugManual) {
      setSlug(buildAutoSlug(artist, titleRomaji));
    }
  }, [artist, titleRomaji, isSlugManual]);

  const handleSlugInputChange = (val: string) => {
    setIsSlugManual(true);
    setSlug(val);
  };

  const handleResetAutoSlug = () => {
    setIsSlugManual(false);
    setSlug(buildAutoSlug(artist, titleRomaji));
  };

  const handleImportJson = () => {
    setStatus(null);
    try {
      const cleaned = rawJsonInput
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "");
      const parsed = JSON.parse(cleaned);

      if (parsed.title) {
        if (parsed.title.kanji) setTitleKanji(String(parsed.title.kanji));
        if (parsed.title.romaji) setTitleRomaji(String(parsed.title.romaji));
        if (parsed.title.english) setTitleEnglish(String(parsed.title.english));
      }
      if (parsed.artist) setArtist(String(parsed.artist));
      if (parsed.album) setAlbum(String(parsed.album));

      const importedLines = Array.isArray(parsed) ? parsed : parsed.lines;
      if (!Array.isArray(importedLines)) {
        throw new Error('Format JSON harus memiliki array "lines".');
      }

      setLines(importedLines);
      setRawJsonInput("");
      setShowJsonImport(false);
      setStatus({
        type: "success",
        message: `Berhasil memuat metadata dan ${importedLines.length} baris ke editor visual!`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "JSON tidak valid";
      setStatus({ type: "error", message: `Gagal membaca JSON: ${msg}` });
    }
  };

  const updateLine = (lineIdx: number, field: keyof LyricLine, value: string) => {
    setLines((prev) =>
      prev.map((line, lI) => (lI === lineIdx ? { ...line, [field]: value } : line))
    );
  };

  const addLineAfter = (lineIdx: number) => {
    setLines((prev) => {
      const newLines = [...prev];
      newLines.splice(lineIdx + 1, 0, { kanji: "", romaji: "", en: "", id: "" });
      return newLines;
    });
  };

  const removeLine = (lineIdx: number) => {
    setLines((prev) => {
      const newLines = prev.filter((_, lI) => lI !== lineIdx);
      return newLines.length > 0 ? newLines : [{ kanji: "", romaji: "", en: "", id: "" }];
    });
  };

  const handleSave = async () => {
    if (duplicateSong) {
      const proceed = window.confirm(
        `Lagu "${duplicateSong.title.romaji}" oleh ${duplicateSong.artist} sudah pernah diupload. Tetap simpan dan timpa file yang ada?`
      );
      if (!proceed) return;
    }

    setStatus(null);
    setSaving(true);
    try {
      const res = await fetch("/api/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          originalSlug,
          title: {
            kanji: titleKanji,
            romaji: titleRomaji,
            english: titleEnglish,
          },
          artist,
          album,
          lines,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan lagu");
      }

      setOriginalSlug(data.slug);
      setSlug(data.slug);
      setSelectedSlug(data.slug);
      await fetchSongs();

      if (data.target === "github") {
        setStatus({
          type: "success",
          target: "github",
          message: `Berhasil commit data/songs/${data.slug}.json ke GitHub! Vercel sedang membangun ulang halaman (±30-60 detik).`,
        });
      } else {
        setStatus({
          type: "success",
          target: "local",
          message: `Tersimpan lokal di data/songs/${data.slug}.json! Siap di-git commit & push.`,
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      setStatus({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleResetNew = () => {
    setSelectedSlug("");
    setOriginalSlug("");
    setSlug("");
    setIsSlugManual(false);
    setTitleKanji("");
    setTitleRomaji("");
    setTitleEnglish("");
    setArtist("");
    setAlbum("");
    setLines([{ kanji: "", romaji: "", en: "", id: "" }]);
    setShowJsonImport(true);
    setStatus(null);
    router.replace("/generator");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(AI_PROMPT_TEMPLATE);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Link
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            href="/"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold">Studio Lagu</h1>
              {authMode === "local" ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                  <HardDrive className="w-3 h-3" /> Localhost FS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <GitCommit className="w-3 h-3" /> GitHub Sync (@{githubUser})
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {authMode === "local"
                ? "Menyimpan langsung ke folder lokal data/songs/ (tinggal git commit & push)"
                : "Menyimpan otomatis sebagai commit baru ke repository GitHub kamu"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetNew}
            className="text-xs font-medium px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            + Lagu Baru
          </button>
          {authMode === "github" && (
            <button
              onClick={handleLogout}
              title="Keluar dari sesi GitHub"
              className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          )}
          <ThemeToggle />
        </div>
      </div>

      {/* Mode Selector */}
      <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Mode Editor:
        </label>
        <select
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="flex-1 max-w-md px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
        >
          <option value="">-- Buat Lagu Baru --</option>
          {existingSongs.map((s) => (
            <option key={s.slug} value={s.slug}>
              Edit: {s.title.romaji} ({s.title.kanji}) - {s.artist}
            </option>
          ))}
        </select>
      </div>

      {/* Status Alert */}
      {status && (
        <div
          className={`p-4 rounded-xl mb-6 flex items-center justify-between gap-3 text-sm ${status.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
              : "bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800"
            }`}
        >
          <div className="flex items-center gap-2">
            {status.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
          {status.type === "success" && slug && status.target !== "github" && (
            <Link className="underline font-semibold shrink-0" href={`/song/${slug}`}>
              Lihat Hasil →
            </Link>
          )}
        </div>
      )}

      {/* Panel Import JSON dari AI */}
      <div className="mb-8 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 overflow-hidden">
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-indigo-200/60 dark:border-indigo-900/50">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-900 dark:text-indigo-300">
            <FileJson className="w-4 h-4" />
            <span>Import JSON Hasil AI</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyPrompt}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50"
            >
              {copiedPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedPrompt ? "Prompt Disalin!" : "Salin Prompt AI"}</span>
            </button>
            <button
              onClick={() => setShowJsonImport(!showJsonImport)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {showJsonImport ? "Sembunyikan" : "Buka"}
            </button>
          </div>
        </div>

        {showJsonImport && (
          <div className="p-5 space-y-3">
            <textarea
              rows={6}
              value={rawJsonInput}
              onChange={(e) => setRawJsonInput(e.target.value)}
              placeholder='Tempel JSON dari AI di sini (termasuk artist, album, title, dan lines)'
              className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <button
              onClick={handleImportJson}
              disabled={!rawJsonInput.trim()}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            >
              Muat ke Editor Visual
            </button>
          </div>
        )}
      </div>

      {/* Form Metadata Lagu */}
      <div className="p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4 mb-8">
        <h2 className="font-bold text-base">Informasi Lagu</h2>

        {/* Peringatan Duplikat */}
        {duplicateSong && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                Lagu <strong>{duplicateSong.title.romaji}</strong> ({duplicateSong.title.kanji}) oleh{" "}
                <strong>{duplicateSong.artist}</strong> sudah pernah diupload!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSlug(duplicateSong.slug)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 transition-colors"
            >
              Buka untuk Edit
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Penyanyi */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">
              Penyanyi / Artis * (Pilih atau ketik baru)
            </label>
            <input
              type="text"
              list="existing-artists-list"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Pilih atau ketik nama penyanyi..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
            />
            <datalist id="existing-artists-list">
              {existingArtists.map((art) => (
                <option key={art} value={art} />
              ))}
            </datalist>
            {existingArtists.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {existingArtists.map((art) => (
                  <button
                    key={art}
                    type="button"
                    onClick={() => setArtist(art)}
                    className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors ${artist === art
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                      }`}
                  >
                    {art}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Album */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">
              Album (Opsional - Pilih atau ketik baru)
            </label>
            <input
              type="text"
              list="existing-albums-list"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              placeholder="Pilih atau ketik nama album..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
            />
            <datalist id="existing-albums-list">
              {existingAlbums.map((alb) => (
                <option key={alb} value={alb} />
              ))}
            </datalist>
            {existingAlbums.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {existingAlbums.map((alb) => (
                  <button
                    key={alb}
                    type="button"
                    onClick={() => setAlbum(alb)}
                    className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors ${album === alb
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                      }`}
                  >
                    {alb}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">
              Judul Kanji *
            </label>
            <input
              type="text"
              value={titleKanji}
              onChange={(e) => setTitleKanji(e.target.value)}
              placeholder="Contoh: おぼろ月"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">
              Judul Romaji *
            </label>
            <input
              type="text"
              value={titleRomaji}
              onChange={(e) => setTitleRomaji(e.target.value)}
              placeholder="Contoh: Oborozuki"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">
              Judul English (Opsional)
            </label>
            <input
              type="text"
              value={titleEnglish}
              onChange={(e) => setTitleEnglish(e.target.value)}
              placeholder="Contoh: Hazy Moon"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-zinc-500">
                Nama File JSON * (Otomatis: penyanyi-judul)
              </label>
              {isSlugManual && (
                <button
                  type="button"
                  onClick={handleResetAutoSlug}
                  title="Kembalikan ke format otomatis nama_penyanyi-judul_lagu"
                  className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Auto
                </button>
              )}
            </div>
            <div className="flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
              <input
                type="text"
                value={slug}
                onChange={(e) => handleSlugInputChange(e.target.value)}
                placeholder="nama_penyanyi-judul_lagu"
                className="flex-1 px-3 py-2 bg-transparent text-sm font-mono focus:outline-none"
              />
              <span className="px-2.5 text-xs font-mono text-zinc-400 select-none">
                .json
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Visual Per Baris */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Editor Lirik ({lines.length} Baris)</h2>
          <button
            onClick={() => addLineAfter(lines.length - 1)}
            className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Baris di Akhir</span>
          </button>
        </div>

        <div className="space-y-4">
          {lines.map((line, lineIdx) => (
            <div
              key={lineIdx}
              className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 space-y-2"
            >
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-medium">Baris #{lineIdx + 1}</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => addLineAfter(lineIdx)}
                    className="inline-flex items-center gap-0.5 text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> Sisipkan Baris
                  </button>
                  <button
                    onClick={() => removeLine(lineIdx)}
                    className="inline-flex items-center gap-0.5 text-red-500 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={line.kanji}
                onChange={(e) => updateLine(lineIdx, "kanji", e.target.value)}
                placeholder="Baris 1: Kanji"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-bold text-sm"
              />
              <input
                type="text"
                value={line.romaji}
                onChange={(e) => updateLine(lineIdx, "romaji", e.target.value)}
                placeholder="Baris 2: Romaji"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 italic text-indigo-600 dark:text-indigo-400 text-sm"
              />
              <input
                type="text"
                value={line.en}
                onChange={(e) => updateLine(lineIdx, "en", e.target.value)}
                placeholder="Baris 3: English"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300 text-sm"
              />
              <input
                type="text"
                value={line.id}
                onChange={(e) => updateLine(lineIdx, "id", e.target.value)}
                placeholder="Baris 4: Bahasa Indonesia"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-emerald-700 dark:text-emerald-400 font-medium text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Floating Save Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 text-white font-semibold text-sm shadow-lg hover:bg-indigo-700 disabled:opacity-50 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>
            {saving
              ? authMode === "github"
                ? "Committing ke GitHub..."
                : "Menyimpan..."
              : authMode === "github"
                ? "Simpan & Commit ke GitHub"
                : "Simpan File JSON"}
          </span>
        </button>
      </div>
    </div>
  );
}
