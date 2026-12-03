# Sandbox MySQL

Sandbox interaktif untuk belajar MySQL dari pemula hingga mahir. Berjalan sepenuhnya di browser (sql.js + lapisan kompatibilitas MySQL), tanpa server.

- 32 materi (Pemula, Menengah, Mahir) dengan 61 latihan yang dinilai otomatis
- Database contoh `toko_db` (toko online, 6 tabel berelasi)
- Pesan error bergaya MySQL + petunjuk Bahasa Indonesia

## Pakai
Buka `index.html` di browser (butuh internet saat pertama kali untuk mengunduh sql.js dari CDN). Bisa juga di-host lewat GitHub Pages.

## Struktur
- `src/template.html`: tampilan & logika halaman
- `src/engine.js`: penerjemah MySQL → SQLite, fungsi MySQL, pesan error
- `src/lessons.js`: materi & latihan
- `src/seed.sql`: data awal (dibuat oleh `src/gen_seed.py`)
- `build.py`: menggabungkan semuanya menjadi `index.html`
- `tests/test.js`: menjalankan semua contoh & solusi latihan (Node 22+, `node tests/test.js`)

Setelah mengubah file di `src/`, jalankan `python3 build.py`.
