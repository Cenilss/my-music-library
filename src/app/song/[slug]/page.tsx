import { notFound } from "next/navigation";
import { getAllSongs, getSongBySlug } from "@/lib/songs";
import { getAuthenticatedUser } from "@/lib/auth";
import LyricsViewer from "../../../components/LyricsViewer";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const songs = getAllSongs();
  return songs.map((song) => ({
    slug: song.slug,
  }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const song = getSongBySlug(params.slug);
  if (!song) return { title: "Lagu Tidak Ditemukan" };
  return {
    title: `${song.title.romaji} (${song.title.kanji}) — ${song.artist} | MyMusicLibrary`,
    description: `Lirik dan terjemahan 4 bahasa untuk ${song.title.romaji} oleh ${song.artist}.`,
  };
}

export default function SongDetailPage({ params }: { params: { slug: string } }) {
  const song = getSongBySlug(params.slug);
  if (!song) {
    notFound();
  }

  const auth = getAuthenticatedUser();

  return <LyricsViewer song={song} canEdit={auth.authorized} />;
}
