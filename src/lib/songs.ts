import fs from "fs";
import path from "path";

export interface LyricLine {
  kanji: string;
  romaji: string;
  en: string;
  id: string;
}

export interface SongData {
  slug: string;
  title: {
    kanji: string;
    romaji: string;
    english?: string;
  };
  artist: string;
  album?: string;
  lines: LyricLine[];
}

const songsDirectory = path.join(process.cwd(), "data/songs");

export function getAllSongs(): SongData[] {
  if (!fs.existsSync(songsDirectory)) {
    return [];
  }
  const fileNames = fs.readdirSync(songsDirectory).filter((f) => f.endsWith(".json"));
  const allSongs = fileNames.map((fileName) => {
    const fullPath = path.join(songsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const parsed = JSON.parse(fileContents);
    return {
      slug: parsed.slug || fileName.replace(/\.json$/, ""),
      ...parsed,
      lines: Array.isArray(parsed.lines) ? parsed.lines : [],
    } as SongData;
  });

  return allSongs.sort((a, b) => a.title.romaji.localeCompare(b.title.romaji));
}

export function getSongBySlug(slug: string): SongData | null {
  const fullPath = path.join(songsDirectory, `${slug}.json`);
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const parsed = JSON.parse(fileContents);
  return {
    slug: parsed.slug || slug,
    ...parsed,
    lines: Array.isArray(parsed.lines) ? parsed.lines : [],
  } as SongData;
}
