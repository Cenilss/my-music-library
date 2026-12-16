import type { SongData } from "./songs";

interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}

function getGitHubConfig(): GitHubConfig {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_REPO_OWNER || process.env.ALLOWED_GITHUB_USERNAME || "Cenilss";
  const repo = process.env.GITHUB_REPO_NAME;
  const branch = process.env.GITHUB_REPO_BRANCH || "main";

  if (!token || !repo) {
    throw new Error(
      "Konfigurasi GITHUB_TOKEN atau GITHUB_REPO_NAME belum diatur di Environment Variables Vercel."
    );
  }

  return { token, owner, repo, branch };
}

function ghHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

export async function getGitHubFileSha(filePath: string): Promise<string | null> {
  const { token, owner, repo, branch } = getGitHubConfig();
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`;

  const res = await fetch(url, {
    headers: ghHeaders(token),
    cache: "no-store",
  });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memeriksa file di GitHub (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.sha || null;
}

export async function upsertSongToGitHub(song: SongData, originalSlug?: string): Promise<void> {
  const { token, owner, repo, branch } = getGitHubConfig();

  // Jika rename file saat edit, hapus file lama dulu di GitHub
  if (originalSlug && originalSlug !== song.slug) {
    await deleteSongFromGitHub(originalSlug);
  }

  const filePath = `data/songs/${song.slug}.json`;
  const existingSha = await getGitHubFileSha(filePath);
  const contentBase64 = Buffer.from(JSON.stringify(song, null, 2), "utf8").toString("base64");

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: ghHeaders(token),
    body: JSON.stringify({
      message: `${existingSha ? "Update" : "Add"} song: ${song.artist} - ${song.title.romaji}`,
      content: contentBase64,
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal commit ke GitHub (${res.status}): ${errText}`);
  }
}

export async function deleteSongFromGitHub(slug: string): Promise<void> {
  const { token, owner, repo, branch } = getGitHubConfig();
  const filePath = `data/songs/${slug}.json`;
  const existingSha = await getGitHubFileSha(filePath);

  if (!existingSha) return;

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: ghHeaders(token),
    body: JSON.stringify({
      message: `Delete song: ${slug}`,
      sha: existingSha,
      branch,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menghapus file di GitHub (${res.status}): ${errText}`);
  }
}

// Ambil daftar lagu terbaru langsung dari branch GitHub (berguna saat rebuild Vercel belum selesai)
export async function fetchAllSongsFromGitHub(): Promise<SongData[] | null> {
  try {
    const { token, owner, repo, branch } = getGitHubConfig();
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/data/songs?ref=${encodeURIComponent(branch)}`;
    const res = await fetch(url, {
      headers: ghHeaders(token),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const items = await res.json();
    if (!Array.isArray(items)) return null;

    const jsonFiles = items.filter(
      (item: { name?: string; download_url?: string }) =>
        item.name?.endsWith(".json") && item.download_url
    );

    const songs = await Promise.all(
      jsonFiles.map(async (item: { name: string; download_url: string }) => {
        const rawRes = await fetch(item.download_url, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        const parsed = await rawRes.json();
        return {
          slug: parsed.slug || item.name.replace(/\.json$/, ""),
          ...parsed,
          lines: Array.isArray(parsed.lines) ? parsed.lines : [],
        } as SongData;
      })
    );

    return songs.sort((a, b) => a.title.romaji.localeCompare(b.title.romaji));
  } catch {
    return null;
  }
}
