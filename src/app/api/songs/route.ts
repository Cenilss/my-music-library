import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAllSongs } from "@/lib/songs";
import { getAuthenticatedUser, isLocalDev } from "@/lib/auth";
import {
  deleteSongFromGitHub,
  fetchAllSongsFromGitHub,
  upsertSongToGitHub,
} from "@/lib/github";

export const dynamic = "force-dynamic";

const songsDirectory = path.join(process.cwd(), "data/songs");

export async function GET() {
  const auth = getAuthenticatedUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Di Vercel, ambil daftar lagu terbaru langsung dari GitHub agar perubahan langsung terlihat
  if (!isLocalDev()) {
    const ghSongs = await fetchAllSongsFromGitHub();
    if (ghSongs) {
      return NextResponse.json({ songs: ghSongs, source: "github" });
    }
  }

  const songs = getAllSongs();
  return NextResponse.json({ songs, source: "local" });
}

export async function POST(request: Request) {
  const auth = getAuthenticatedUser();
  if (!auth.authorized) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan login dengan akun GitHub pemilik." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { slug, title, artist, album, lines, originalSlug } = body;

    if (!slug || !title?.kanji || !title?.romaji || !artist || !Array.isArray(lines)) {
      return NextResponse.json(
        { error: "Nama file, Judul Kanji, Judul Romaji, Penyanyi, dan Lines wajib diisi." },
        { status: 400 }
      );
    }

    const cleanSlug = slug
      .toLowerCase()
      .trim()
      .replace(/\.json$/i, "")
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/^[_-]+|[_-]+$/g, "");

    if (!cleanSlug) {
      return NextResponse.json({ error: "Nama file tidak valid." }, { status: 400 });
    }

    const songPayload = {
      slug: cleanSlug,
      title: {
        kanji: title.kanji.trim(),
        romaji: title.romaji.trim(),
        english: title.english?.trim() || "",
      },
      artist: artist.trim(),
      album: album?.trim() || "",
      lines,
    };

    // MODE 1: Localhost -> Tulis langsung ke folder data/songs/
    if (isLocalDev()) {
      if (!fs.existsSync(songsDirectory)) {
        fs.mkdirSync(songsDirectory, { recursive: true });
      }

      if (originalSlug && originalSlug !== cleanSlug) {
        const oldPath = path.join(songsDirectory, `${originalSlug}.json`);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      const filePath = path.join(songsDirectory, `${cleanSlug}.json`);
      fs.writeFileSync(filePath, JSON.stringify(songPayload, null, 2), "utf8");

      return NextResponse.json({
        success: true,
        slug: cleanSlug,
        target: "local",
      });
    }

    // MODE 2: Production (Vercel) -> Commit langsung ke Repository GitHub
    await upsertSongToGitHub(songPayload, originalSlug);

    return NextResponse.json({
      success: true,
      slug: cleanSlug,
      target: "github",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan file";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = getAuthenticatedUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Slug diperlukan" }, { status: 400 });
    }

    if (isLocalDev()) {
      const filePath = path.join(songsDirectory, `${slug}.json`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return NextResponse.json({ success: true, target: "local" });
    }

    await deleteSongFromGitHub(slug);
    return NextResponse.json({ success: true, target: "github" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal menghapus file";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
