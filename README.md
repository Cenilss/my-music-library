# MyMusicLibrary — Website Lirik & Terjemahan 4 Bahasa

Website pribadi berbasis Next.js + Tailwind CSS untuk menyimpan dan membaca lirik lagu (Kanji, Romaji, English, Indonesia) dengan dukungan **Dual-Mode Storage** (Localhost Filesystem & GitHub OAuth Auto-Commit di Vercel).

Dibuat oleh **Cenilss**, 2026.

## 1. Cara Menjalankan di Lokal (Localhost)

1. Ekstrak file ZIP ini dan buka terminal di dalam folder `my-music-library`.
2. Install dependencies & jalankan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:3000`.
4. Di localhost, halaman `/generator` (**Studio Lagu**) langsung aktif tanpa perlu login dan akan menulis file langsung ke `data/songs/[nama_penyanyi-judul_lagu].json` sehingga kamu tinggal `git add . && git commit && git push`.

## 2. Cara Mengaktifkan Edit Langsung di Vercel (GitHub Auth)

Agar bisa menambah/mengedit lagu langsung dari domain `.vercel.app`:

1. **Buat GitHub OAuth App** di *GitHub Settings → Developer settings → OAuth Apps*:
   - **Homepage URL:** `https://nama-project-kamu.vercel.app`
   - **Authorization callback URL:** `https://nama-project-kamu.vercel.app/api/auth/callback`
2. **Buat Fine-Grained Personal Access Token (PAT)** di *GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens*:
   - Pilih repository proyek ini saja.
   - Pada **Repository permissions**, ubah **Contents** menjadi **Read and write**.
3. **Isi Environment Variables di Vercel** (lihat contoh di `.env.example`):
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `AUTH_SECRET` (string acak minimal 32 karakter)
   - `ALLOWED_GITHUB_USERNAME` = `Cenilss`
   - `GITHUB_REPO_OWNER` = `Cenilss`
   - `GITHUB_REPO_NAME` = nama repository GitHub kamu
   - `GITHUB_TOKEN` = token PAT di atas
4. Buka `https://nama-project-kamu.vercel.app/generator`, klik **Login dengan GitHub**, dan setiap kali kamu klik **Simpan & Commit ke GitHub**, file JSON otomatis ter-commit ke repository dan Vercel otomatis me-rebuild website.
