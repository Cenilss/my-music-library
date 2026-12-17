import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAllSongs } from "@/lib/songs";
import { getAuthenticatedUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const SONGS_DIR = path.join(process.cwd(), "data", "songs");

export async function GET() {
  try {
    if (!fs.existsSync(SONGS_DIR)) {
      fs.mkdirSync(SONGS_DIR, { recursive: true });
    }
    const songs = getAllSongs();
    return NextResponse.json({ songs });
  } catch (err) {
    console.error("GET /api/songs error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca daftar lagu" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const auth = getAuthenticatedUser();
    if (!auth.authorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { slug, originalSlug, title, artist, album, lines } = body;

    if (!slug || !title?.kanji || !title?.romaji || !artist || !Array.isArray(lines)) {
      return NextResponse.json(
        { error: "Data lagu belum lengkap (slug, title, artist, lines wajib diisi)." },
        { status: 400 }
      );
    }

    const cleanSlug = String(slug)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "");

    const payload = {
      slug: cleanSlug,
      title: {
        kanji: String(title.kanji).trim(),
        romaji: String(title.romaji).trim(),
        english: title.english ? String(title.english).trim() : "",
      },
      artist: String(artist).trim(),
      album: album ? String(album).trim() : "",
      lines,
    };

    if (auth.mode === "local") {
      if (!fs.existsSync(SONGS_DIR)) {
        fs.mkdirSync(SONGS_DIR, { recursive: true });
      }

      // Jika sedang rename slug saat edit, hapus file lama
      if (originalSlug && originalSlug !== cleanSlug) {
        const oldPath = path.join(SONGS_DIR, `${originalSlug}.json`);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      const filePath = path.join(SONGS_DIR, `${cleanSlug}.json`);
      fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf-8");

      return NextResponse.json({
        success: true,
        slug: cleanSlug,
        target: "local",
      });
    }

    // Jika di Vercel (mode github), sesuaikan dengan helper GitHub yang ada di src/lib/github.ts
    return NextResponse.json(
      { error: "Mode GitHub sync belum dihubungkan di route ini." },
      { status: 501 }
    );
  } catch (err) {
    console.error("POST /api/songs error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan lagu" },
      { status: 500 }
    );
  }
}