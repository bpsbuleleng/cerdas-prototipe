# CERDAS prototipe (situs uji)

Prototipe klik CERDAS (BPS Kabupaten Buleleng) yang tersaji sebagai situs statis di Cloudflare Pages.

**Repositori ini harus tetap PRIVAT.** `public/pegawai.js` memuat nama dan jabatan pegawai (tanpa NIP, surel, atau username).

## Isi

- `public/`: seluruh situs statis (HTML, CSS, JavaScript). Dibuat dari folder `prototipe/` pada proyek CERDAS dengan skrip
  `uji-pegawai/siapkan_repo.py`. Jangan disunting langsung di sini; ubah sumbernya, lalu jalankan skripnya lagi.
- `README.md`: berkas ini. Berada di luar `public/`, jadi tidak ikut tersaji di situs.

## Pengaturan Cloudflare Pages

| Pengaturan | Nilai |
|---|---|
| Production branch | `main` |
| Framework preset | tanpa framework |
| Build command | kosong (atau `exit 0` bila kolomnya wajib) |
| Build output directory | `public` |
| Preview branches (Settings, Builds, Branch control) | None |

## Memperbarui situs

1. Ubah prototipe di folder `prototipe/` pada proyek CERDAS, lalu dari akar proyek jalankan
   `python -I -X utf8 uji-pegawai/siapkan_repo.py`.
2. Di folder repositori ini: `git add -A`, `git commit -m "pesan singkat"`, lalu `git push`.
   Cloudflare menerbitkan ulang situs otomatis setelah push.
