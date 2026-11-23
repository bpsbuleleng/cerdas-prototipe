# CERDAS prototipe (situs uji)

Prototipe klik CERDAS (BPS Kabupaten Buleleng) yang tersaji sebagai situs statis di Cloudflare Pages.

**Repositori ini harus tetap PRIVAT.** `public/pegawai.js` memuat nama dan jabatan pegawai (tanpa NIP, surel, atau username).

## Isi

- `public/`: seluruh situs statis (HTML, CSS, JavaScript). Dibuat dari folder `prototipe/` pada proyek CERDAS dengan skrip
  `uji-pegawai/siapkan_repo.py`. Jangan disunting langsung di sini; ubah sumbernya, lalu jalankan skripnya lagi.
- `wrangler.jsonc`: konfigurasi Worker (folder berkas statis dan alamat workers.dev). Berada di luar `public/`.
- `README.md`: berkas ini. Berada di luar `public/`, jadi tidak ikut tersaji di situs.

## Pengaturan Cloudflare (Workers)

Cloudflare kini mengarahkan proyek baru ke Workers, jadi situs ini diterbitkan sebagai Worker berisi berkas statis lewat
Workers Builds. Tanpa `wrangler.jsonc`, Cloudflare tidak mendeploy apa pun dan membuat Pull Request otomatis.

| Pengaturan | Nilai |
|---|---|
| Nama Worker | `cerdas-prototipe` (harus sama dengan `name` di `wrangler.jsonc`, bila tidak build gagal) |
| Git branch (produksi) | `main` |
| Build command | kosong |
| Deploy command | `npx wrangler deploy` (bawaan) |
| Root directory | kosong |
| Settings, Build, Branch control, Enable Preview Builds | dimatikan |
| Settings, Domains & Routes | workers.dev aktif dan Version URLs mati (diatur oleh `wrangler.jsonc`) |

Alamat situs: `https://cerdas-prototipe.SUBDOMAIN-AKUN.workers.dev`.

## Memperbarui situs

1. Ubah prototipe di folder `prototipe/` pada proyek CERDAS, lalu dari akar proyek jalankan
   `python -I -X utf8 uji-pegawai/siapkan_repo.py`.
2. Di folder repositori ini: `git add -A`, `git commit -m "pesan singkat"`, lalu `git push`.
   Cloudflare menerbitkan ulang situs otomatis setelah push.
