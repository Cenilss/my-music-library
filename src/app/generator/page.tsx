import { Suspense } from "react";
import Link from "next/link";
import { Github, Lock, ArrowLeft } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth";
import GeneratorStudio from "@/components/GeneratorStudio";

export const dynamic = "force-dynamic";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_state: "Sesi OAuth kedaluwarsa atau tidak valid. Silakan coba login ulang.",
  missing_oauth_env: "GITHUB_CLIENT_ID atau GITHUB_CLIENT_SECRET belum diisi di Vercel.",
  token_failed: "Gagal menukar kode otorisasi dari GitHub.",
  user_fetch_failed: "Gagal mengambil profil akun GitHub.",
  unauthorized_user: "Akun GitHub ini tidak memiliki izin untuk mengedit repository ini.",
  server_error: "Terjadi kesalahan server saat proses autentikasi GitHub.",
};

export default function GeneratorPage({
  searchParams,
}: {
  searchParams: { edit?: string; auth_error?: string; user?: string };
}) {
  const auth = getAuthenticatedUser();

  if (!auth.authorized) {
    const errorCode = searchParams.auth_error;
    const errorText = errorCode ? AUTH_ERROR_MESSAGES[errorCode] || "Gagal login." : null;
    const nextUrl = searchParams.edit
      ? `/generator?edit=${encodeURIComponent(searchParams.edit)}`
      : "/generator";

    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full p-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 shadow-sm text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold">Studio Lagu Terkunci</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Login menggunakan akun GitHub pemilik untuk menambah atau mengedit lirik langsung ke repository.
            </p>
          </div>

          {errorText && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {errorText}
              {searchParams.user ? ` (@${searchParams.user})` : ""}
            </div>
          )}

          <a
            href={`/api/auth/github?next=${encodeURIComponent(nextUrl)}`}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            <Github className="w-4 h-4" />
            <span>Login dengan GitHub</span>
          </a>

          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="p-8 text-center">Memuat Studio...</div>}>
      <GeneratorStudio authMode={auth.mode} githubUser={auth.user?.login || "Local"} />
    </Suspense>
  );
}
