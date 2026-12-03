# Sandbox MySQL

Tempat latihan MySQL interaktif untuk mahasiswa, dari **pemula hingga mahir**. Semuanya berjalan di browser, jadi tidak perlu instalasi atau server. Setiap mahasiswa mendapat salinan database sendiri, sehingga bebas bereksperimen tanpa merusak data teman.

> **Coba langsung:** https://hariste.github.io/mysql-quiz/
> (aktif setelah GitHub Pages dinyalakan, lihat [Menerbitkan dengan GitHub Pages](#menerbitkan-dengan-github-pages))

---

## Fitur

- **32 materi dalam 3 tingkat** (Pemula, Menengah, Mahir) dengan penjelasan singkat, contoh siap jalan, dan tombol **Coba** di setiap potongan kode.
- **61 latihan yang dinilai otomatis.** Sandbox membandingkan **hasil** query mahasiswa dengan hasil yang diharapkan, bukan teks query-nya. Jadi cara penulisan berbeda tetap dianggap benar. Kalau salah, mahasiswa diberi tahu letak bedanya: jumlah kolom, jumlah baris, isi, atau urutan.
- **Pesan error bergaya MySQL**, misalnya `ERROR 1054 (42S22): Unknown column 'x'`, ditambah petunjuk perbaikan dalam Bahasa Indonesia.
- **Editor SQL** dengan pewarnaan sintaks dan pintasan <kbd>Ctrl</kbd>+<kbd>Enter</kbd>. Kalau ada teks yang diblok, hanya bagian itu yang dijalankan.
- **Panel struktur database**: daftar tabel, kolom, primary key, dan relasi foreign key.
- **Riwayat query**, tombol **Reset database**, dan penanda saat ada transaksi yang belum di-COMMIT.
- **Progres tersimpan otomatis** di browser masing-masing mahasiswa.
- **Pengaman query macet**: query yang berjalan lebih dari 8 detik dihentikan otomatis, misalnya CTE rekursif yang tidak pernah berhenti.
- **Responsif**: bisa dipakai di laptop, tablet, dan ponsel, dalam mode terang maupun gelap.

## Kurikulum

| Tingkat | Materi |
|---|---|
| **Pemula** | Kenalan dengan database · SELECT · Alias & kolom hitungan · WHERE · AND/OR/IN/BETWEEN · LIKE · NULL · ORDER BY & LIMIT · DISTINCT · INSERT · UPDATE & DELETE |
| **Menengah** | Fungsi bawaan · Fungsi agregat · GROUP BY · HAVING · INNER JOIN · LEFT/RIGHT JOIN · JOIN banyak tabel · Self join · Subquery · CASE WHEN · UNION |
| **Mahir** | CREATE TABLE & constraint · ALTER, DROP & index · VIEW · Transaksi (ACID) · CTE · Window function (peringkat) · Window function (LAG & running total) · CTE rekursif · Trigger · Stored procedure & variabel · Keamanan & hak akses · Tantangan akhir |

Setiap materi punya alamat sendiri, jadi dosen bisa membagikan tautan langsung, misalnya:

```
https://hariste.github.io/mysql-quiz/#join
https://hariste.github.io/mysql-quiz/#window
https://hariste.github.io/mysql-quiz/#tantangan
```

## Database contoh: `toko_db`

Toko online kecil dengan 6 tabel yang saling berelasi. Datanya sengaja berisi kasus yang menarik untuk latihan: nilai `NULL`, pelanggan yang belum pernah memesan, kategori tanpa produk, produk tanpa kategori, pesanan yang dibatalkan, dan hierarki atasan–bawahan.

```mermaid
erDiagram
    kategori ||--o{ produk : "berisi"
    produk ||--o{ detail_pesanan : "dibeli di"
    pesanan ||--|{ detail_pesanan : "terdiri dari"
    pelanggan ||--o{ pesanan : "membuat"
    pegawai ||--o{ pesanan : "menangani"
    pegawai ||--o{ pegawai : "atasan dari"

    kategori {
        int id PK
        varchar nama
    }
    produk {
        int id PK
        varchar nama
        int kategori_id FK
        int harga
        int stok
    }
    pelanggan {
        int id PK
        varchar nama
        varchar email
        varchar kota
        date tanggal_daftar
    }
    pegawai {
        int id PK
        varchar nama
        varchar jabatan
        int gaji
        int atasan_id FK
        varchar kota
        date tanggal_masuk
    }
    pesanan {
        int id PK
        int pelanggan_id FK
        int pegawai_id FK
        date tanggal
        varchar status
    }
    detail_pesanan {
        int id PK
        int pesanan_id FK
        int produk_id FK
        int jumlah
        int harga_satuan
    }
```

| Tabel | Baris | Isi |
|---|---:|---|
| `kategori` | 7 | Elektronik, Fashion, Makanan & Minuman, Buku, Olahraga, Rumah Tangga, Mainan |
| `produk` | 23 | Barang yang dijual, harga dalam Rupiah |
| `pelanggan` | 15 | Pembeli dari berbagai kota |
| `pegawai` | 10 | Karyawan dengan struktur atasan (4 level) |
| `pesanan` | 32 | Transaksi Januari–Juni 2024 (selesai, dikirim, diproses, dibatalkan) |
| `detail_pesanan` | 61 | Barang dalam tiap pesanan |

## Cara pakai

**Untuk mahasiswa**
1. Buka tautan sandbox. Saat pertama dibuka, halaman ini mengunduh mesin database (±1,5 MB), jadi perlu internet.
2. Pilih materi di panel kiri, baca penjelasannya, lalu klik **Muat contoh ke editor** atau **Coba**.
3. Kerjakan latihan: klik **Kerjakan**, tulis query di editor, lalu klik **Periksa jawaban**.
4. Kalau buntu, pakai **Petunjuk**. Kalau masih buntu, buka **Lihat solusi**.

**Untuk dosen**
- Halaman **Tentang sandbox (untuk dosen)** di bagian bawah daftar materi menjelaskan cara kerja dan keterbatasannya.
- Progres disimpan di browser mahasiswa, tidak dikirim ke mana pun. Kalau mahasiswa ganti perangkat atau browser, progresnya mulai dari awal.
- Penilaian dijalankan pada salinan database yang masih baru, jadi perubahan data yang dibuat mahasiswa sebelumnya tidak memengaruhi nilai.

## Cara kerja & kompatibilitas

Mesinnya adalah **SQLite** ([sql.js](https://github.com/sql-js/sql.js)) yang dibungkus **lapisan kompatibilitas MySQL** (`src/engine.js`). Perintah khas MySQL diterjemahkan dulu sebelum dijalankan, dan error SQLite diubah ke format serta kode error MySQL. Mesin berjalan di Web Worker agar halaman tidak macet.

**Didukung**
- `SHOW TABLES`, `SHOW DATABASES`, `DESCRIBE`, `SHOW CREATE TABLE`, `SHOW INDEX`, `SHOW TRIGGERS`, `USE`
- DDL gaya MySQL: `AUTO_INCREMENT`, `ENGINE=InnoDB`, `CHARSET`, `UNSIGNED`, `ENUM`, `KEY idx (...)`, `TRUNCATE`, `RENAME TABLE`, `CREATE OR REPLACE VIEW`
- Fungsi MySQL: `CONCAT`, `IF`, `DATE_ADD(... INTERVAL n DAY)`, `DATE_FORMAT`, `DATEDIFF`, `TIMESTAMPDIFF`, `YEAR`/`MONTH`/`DAY`, `GROUP_CONCAT ... SEPARATOR`, `LEFT`, `LPAD`, `FORMAT`, dan lain-lain
- Pembagian ala MySQL (`5/2 = 2.5`, `5 DIV 2 = 2`), perbandingan teks yang tidak membedakan huruf besar/kecil, dan FOREIGN KEY yang ditegakkan
- JOIN, subquery, `UNION`, CTE & CTE rekursif, window function, view, index, `EXPLAIN`
- Transaksi (`START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`), trigger dengan `DELIMITER`, variabel `@nama`, `INSERT IGNORE`, `ON DUPLICATE KEY UPDATE`

**Belum didukung**
- Stored procedure/function dan `CALL`; `SET NEW.kolom` di dalam trigger
- `ALTER TABLE ... MODIFY/CHANGE` dan menambah constraint lewat `ALTER`
- Manajemen user (`CREATE USER`, `GRANT`, `REVOKE`) dan `information_schema`
- Pengecekan tipe data tidak seketat MySQL, dan mode `ONLY_FULL_GROUP_BY` tidak ditegakkan
- Keluaran `EXPLAIN` berupa rencana eksekusi SQLite, bukan format tabel MySQL

Untuk topik yang belum didukung, materinya tetap ada sebagai bacaan dengan saran mencobanya di MySQL sungguhan (XAMPP, Laragon, atau MySQL Community Server + Workbench).

## Struktur proyek

```
.
├── index.html          # Hasil build: sandbox siap pakai (satu file)
├── build.py            # Menggabungkan isi src/ menjadi index.html
├── src/
│   ├── template.html   # Tampilan, editor, penilai, dan logika halaman
│   ├── engine.js       # Penerjemah MySQL → SQLite, fungsi MySQL, pesan error
│   ├── lessons.js      # Materi dan latihan
│   ├── seed.sql        # Data awal toko_db
│   └── gen_seed.py     # Pembuat seed.sql
└── tests/
    └── test.js         # Menjalankan semua contoh dan solusi latihan
```

## Pengembangan

Kebutuhan: **Python 3** untuk build dan **Node.js 22+** untuk tes (memakai modul bawaan `node:sqlite`).

```bash
# 1. Ubah file di src/ (misalnya menambah latihan di src/lessons.js)

# 2. (Opsional) buat ulang data awal
python3 src/gen_seed.py && mv seed.sql src/seed.sql

# 3. Build index.html
python3 build.py

# 4. Pastikan semua contoh & solusi latihan masih jalan
node tests/test.js        # baris terakhir harus "bad 0"
```

### Menambah latihan

Setiap materi di `src/lessons.js` punya daftar `tasks`:

```js
{
  q: 'Tampilkan nama dan harga produk yang <b>stoknya habis</b>.', // soal (boleh HTML)
  sol: 'SELECT nama, harga FROM produk WHERE stok = 0;',           // solusi acuan
  hint: 'WHERE stok = 0',                                          // petunjuk
  ordered: false,   // true = urutan baris ikut dinilai
  check: null       // query pemeriksa untuk soal INSERT/UPDATE/DDL,
                    // misalnya 'SELECT * FROM produk WHERE id = 5;'
}
```

Untuk soal yang mengubah data atau struktur, isi `check` dengan query yang menampilkan kondisi akhirnya. Penilai menjalankan jawaban mahasiswa dan solusi acuan masing-masing di database baru, lalu membandingkan hasil `check` dari keduanya.

## Menerbitkan dengan GitHub Pages

1. Buka **Settings → Pages** di repo ini.
2. Pada **Build and deployment**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
3. Setelah satu atau dua menit, sandbox bisa dibuka di `https://hariste.github.io/mysql-quiz/`.
