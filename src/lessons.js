/* ===== Kurikulum: Pemula → Menengah → Mahir ===== */
const LEVELS = [
  { id: 'pemula', name: 'Pemula', note: 'Membaca & mengubah data' },
  { id: 'menengah', name: 'Menengah', note: 'Fungsi, agregat, JOIN, subquery' },
  { id: 'mahir', name: 'Mahir', note: 'Desain, view, transaksi, CTE, window' }
];
const LESSONS = [
/* ---------------- PEMULA ---------------- */
{ id: 'kenalan', lvl: 'pemula', title: 'Kenalan dengan database', body: `
<p><b>Database</b> adalah kumpulan data yang tersusun dalam <b>tabel</b>. Setiap tabel punya <b>kolom</b> (jenis data, misalnya <code>nama</code>, <code>harga</code>) dan <b>baris</b> (satu data, misalnya satu produk). <b>SQL</b> adalah bahasa untuk berbicara dengan database; <b>MySQL</b> adalah salah satu sistem database paling populer yang memakai SQL.</p>
<p>Sandbox ini berisi database <code>toko_db</code>, sebuah toko online kecil:</p>
<ul>
<li><code>kategori</code>: kategori produk</li>
<li><code>produk</code>: barang yang dijual (harga dalam Rupiah)</li>
<li><code>pelanggan</code>: pembeli yang terdaftar</li>
<li><code>pegawai</code>: karyawan toko, beserta atasannya</li>
<li><code>pesanan</code>: transaksi pembelian (status: selesai, dikirim, diproses, dibatalkan)</li>
<li><code>detail_pesanan</code>: barang apa saja dalam tiap pesanan</li>
</ul>
<p>Dua perintah pertama yang wajib dihafal:</p>
<pre>SHOW TABLES;          -- daftar semua tabel
DESCRIBE produk;      -- struktur kolom sebuah tabel</pre>
<p>Kolom <b>Key</b> pada hasil DESCRIBE: <code>PRI</code> = primary key (penanda unik tiap baris), <code>UNI</code> = unik, <code>MUL</code> = kolom yang berelasi/terindeks. Setiap perintah SQL diakhiri titik koma <code>;</code>. Tekan <kbd>Ctrl</kbd>+<kbd>Enter</kbd> untuk menjalankan.</p>`,
  ex: 'SHOW TABLES;\nDESCRIBE produk;',
  tasks: [
    { q: 'Tampilkan struktur tabel <code>pelanggan</code>.', sol: 'DESCRIBE pelanggan;', hint: 'Gunakan DESCRIBE diikuti nama tabel.' },
    { q: 'Tampilkan struktur tabel <code>pesanan</code>. Perhatikan kolom mana yang menjadi PRIMARY KEY.', sol: 'DESCRIBE pesanan;', hint: 'Sama seperti soal sebelumnya.' }
  ] },
{ id: 'select', lvl: 'pemula', title: 'SELECT: mengambil data', body: `
<p><code>SELECT</code> dipakai untuk <b>membaca</b> data. Bentuk dasarnya:</p>
<pre>SELECT kolom1, kolom2 FROM nama_tabel;</pre>
<p>Tanda bintang <code>*</code> berarti "semua kolom". Dalam praktik, sebutkan kolom yang dibutuhkan saja: lebih cepat dan lebih jelas.</p>
<pre>SELECT * FROM kategori;
SELECT nama, harga FROM produk;</pre>
<p>Kata kunci SQL tidak peka huruf besar/kecil (<code>select</code> = <code>SELECT</code>), tapi menulis kata kunci dengan huruf besar adalah kebiasaan baik agar mudah dibaca.</p>`,
  ex: 'SELECT nama, harga, stok\nFROM produk;',
  tasks: [
    { q: 'Tampilkan semua kolom dari tabel <code>kategori</code>.', sol: 'SELECT * FROM kategori;', hint: 'SELECT * FROM ...' },
    { q: 'Tampilkan <b>nama</b> dan <b>kota</b> semua pelanggan.', sol: 'SELECT nama, kota FROM pelanggan;', hint: 'Pisahkan nama kolom dengan koma.' }
  ] },
{ id: 'alias', lvl: 'pemula', title: 'Alias & kolom hitungan', body: `
<p>Kita bisa menghitung langsung di SELECT dan memberi nama baru (alias) dengan <code>AS</code>:</p>
<pre>SELECT nama, harga, harga * stok AS nilai_stok
FROM produk;</pre>
<p>Operator aritmetika: <code>+ - * /</code> dan <code>%</code> (sisa bagi). Di MySQL, <code>5 / 2</code> menghasilkan <code>2.5</code>, sedangkan <code>5 DIV 2</code> menghasilkan <code>2</code> (pembagian bulat).</p>
<p>Alias yang mengandung spasi ditulis dengan backtick: <code>AS \`Harga Jual\`</code>.</p>`,
  ex: "SELECT nama,\n       harga,\n       harga * 0.9 AS harga_diskon,\n       harga * stok AS nilai_stok\nFROM produk;",
  tasks: [
    { q: 'Tampilkan nama produk dan harganya setelah <b>diskon 10%</b>, beri alias <code>harga_diskon</code>.', sol: 'SELECT nama, harga * 0.9 AS harga_diskon FROM produk;', hint: 'Diskon 10% artinya harga × 0.9.' },
    { q: 'Tampilkan nama pegawai dan <b>gaji setahun</b> (gaji × 12) dengan alias <code>gaji_tahunan</code>.', sol: 'SELECT nama, gaji * 12 AS gaji_tahunan FROM pegawai;', hint: 'Kalikan kolom gaji dengan 12.' }
  ] },
{ id: 'where', lvl: 'pemula', title: 'WHERE: menyaring baris', body: `
<p><code>WHERE</code> memilih baris yang memenuhi syarat.</p>
<pre>SELECT nama, harga FROM produk WHERE harga > 500000;
SELECT * FROM pelanggan WHERE kota = 'Bandung';</pre>
<p>Operator perbandingan: <code>=</code>, <code>&lt;&gt;</code> atau <code>!=</code> (tidak sama), <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>.</p>
<p>Teks dan tanggal <b>wajib</b> diapit tanda kutip tunggal: <code>'Bandung'</code>, <code>'2024-03-01'</code>. Angka tidak perlu. Perbandingan teks di MySQL (collation bawaan) tidak membedakan huruf besar/kecil.</p>`,
  ex: "SELECT nama, harga\nFROM produk\nWHERE harga > 500000;",
  tasks: [
    { q: 'Tampilkan nama dan stok produk yang <b>stoknya kurang dari 10</b>.', sol: 'SELECT nama, stok FROM produk WHERE stok < 10;', hint: 'WHERE stok < 10' },
    { q: 'Tampilkan semua kolom pesanan yang berstatus <code>dibatalkan</code>.', sol: "SELECT * FROM pesanan WHERE status = 'dibatalkan';", hint: "Teks diapit kutip: 'dibatalkan'." },
    { q: 'Tampilkan nama pelanggan yang mendaftar <b>sejak 1 Januari 2024</b>.', sol: "SELECT nama FROM pelanggan WHERE tanggal_daftar >= '2024-01-01';", hint: "Tanggal bisa dibandingkan seperti angka: >= '2024-01-01'." }
  ] },
{ id: 'logika', lvl: 'pemula', title: 'AND, OR, IN, BETWEEN', body: `
<p>Gabungkan beberapa syarat:</p>
<ul>
<li><code>AND</code>: semua syarat harus benar</li>
<li><code>OR</code>: cukup salah satu benar</li>
<li><code>NOT</code>: membalik syarat</li>
<li><code>IN (a, b, c)</code>: singkatan dari banyak OR</li>
<li><code>BETWEEN x AND y</code>: rentang, <b>termasuk</b> batasnya</li>
</ul>
<pre>SELECT nama, harga FROM produk
WHERE kategori_id = 1 AND harga < 1000000;

SELECT nama, kota FROM pelanggan
WHERE kota IN ('Bandung', 'Surabaya');</pre>
<p>Hati-hati: <code>AND</code> dikerjakan lebih dulu daripada <code>OR</code>. Pakai tanda kurung agar maksudnya jelas: <code>WHERE (a OR b) AND c</code>.</p>`,
  ex: "SELECT nama, harga\nFROM produk\nWHERE harga BETWEEN 100000 AND 300000;",
  tasks: [
    { q: 'Tampilkan nama dan kota pelanggan yang tinggal di <b>Jakarta atau Yogyakarta</b>.', sol: "SELECT nama, kota FROM pelanggan WHERE kota IN ('Jakarta', 'Yogyakarta');", hint: "kota IN ('Jakarta', 'Yogyakarta')" },
    { q: 'Tampilkan nama dan harga produk kategori 5 (Olahraga) yang harganya <b>di atas 200.000</b>.', sol: 'SELECT nama, harga FROM produk WHERE kategori_id = 5 AND harga > 200000;', hint: 'Gabungkan dua syarat dengan AND.' },
    { q: 'Tampilkan id dan tanggal pesanan yang dibuat pada <b>bulan Maret 2024</b>.', sol: "SELECT id, tanggal FROM pesanan WHERE tanggal BETWEEN '2024-03-01' AND '2024-03-31';", hint: "BETWEEN '2024-03-01' AND '2024-03-31'" }
  ] },
{ id: 'like', lvl: 'pemula', title: 'LIKE: mencari pola teks', body: `
<p><code>LIKE</code> mencari teks yang cocok dengan pola:</p>
<ul>
<li><code>%</code> = nol atau lebih karakter apa saja</li>
<li><code>_</code> = tepat satu karakter</li>
</ul>
<pre>WHERE nama LIKE 'Sepatu%'    -- diawali "Sepatu"
WHERE nama LIKE '%pria'      -- diakhiri "pria"
WHERE nama LIKE '%buku%'     -- mengandung "buku"
WHERE email LIKE '_____@%'   -- 5 huruf sebelum @</pre>
<p>Kebalikannya: <code>NOT LIKE</code>.</p>`,
  ex: "SELECT nama, harga\nFROM produk\nWHERE nama LIKE '%sepatu%';",
  tasks: [
    { q: 'Tampilkan nama pelanggan yang namanya <b>diawali huruf "S"</b>.', sol: "SELECT nama FROM pelanggan WHERE nama LIKE 'S%';", hint: "LIKE 'S%'" },
    { q: 'Tampilkan nama produk yang namanya <b>mengandung kata "Sepatu"</b>.', sol: "SELECT nama FROM produk WHERE nama LIKE '%Sepatu%';", hint: "Pasang % di kiri dan kanan." }
  ] },
{ id: 'null', lvl: 'pemula', title: 'NULL: data kosong', body: `
<p><code>NULL</code> berarti "tidak ada nilai / tidak diketahui". NULL <b>bukan</b> 0 dan <b>bukan</b> teks kosong <code>''</code>.</p>
<p>NULL tidak bisa dibandingkan dengan <code>=</code>. Tulisan <code>WHERE email = NULL</code> tidak akan pernah menghasilkan baris. Yang benar:</p>
<pre>SELECT nama FROM pelanggan WHERE email IS NULL;
SELECT nama FROM pelanggan WHERE email IS NOT NULL;</pre>
<p>Untuk mengganti NULL dengan nilai lain saat ditampilkan, pakai <code>IFNULL(kolom, pengganti)</code> atau <code>COALESCE(a, b, c)</code> (mengambil nilai pertama yang tidak NULL).</p>`,
  ex: "SELECT nama, IFNULL(email, '(belum ada email)') AS email\nFROM pelanggan;",
  tasks: [
    { q: 'Tampilkan nama pelanggan yang <b>belum punya email</b>.', sol: 'SELECT nama FROM pelanggan WHERE email IS NULL;', hint: 'IS NULL, bukan = NULL.' },
    { q: 'Tampilkan nama produk yang <b>tidak punya kategori</b>.', sol: 'SELECT nama FROM produk WHERE kategori_id IS NULL;', hint: 'Kolom kategori_id bernilai NULL.' }
  ] },
{ id: 'order', lvl: 'pemula', title: 'ORDER BY & LIMIT', body: `
<p><code>ORDER BY</code> mengurutkan hasil: <code>ASC</code> (naik, bawaan) atau <code>DESC</code> (turun). Bisa lebih dari satu kolom.</p>
<pre>SELECT nama, harga FROM produk ORDER BY harga DESC;
SELECT nama, kota FROM pelanggan ORDER BY kota, nama;</pre>
<p><code>LIMIT n</code> membatasi jumlah baris. <code>LIMIT 5 OFFSET 10</code> (atau <code>LIMIT 10, 5</code>) melewati 10 baris lalu mengambil 5 berikutnya; ini dasar fitur halaman (pagination).</p>
<p>Urutan penulisan klausa: <code>SELECT → FROM → WHERE → ORDER BY → LIMIT</code>.</p>`,
  ex: "SELECT nama, harga\nFROM produk\nORDER BY harga DESC\nLIMIT 3;",
  tasks: [
    { q: 'Tampilkan nama dan harga <b>5 produk termahal</b>.', sol: 'SELECT nama, harga FROM produk ORDER BY harga DESC LIMIT 5;', ordered: true, hint: 'ORDER BY harga DESC LIMIT 5' },
    { q: 'Tampilkan nama dan gaji pegawai, urut dari gaji <b>terkecil</b>.', sol: 'SELECT nama, gaji FROM pegawai ORDER BY gaji ASC;', ordered: true, hint: 'ORDER BY gaji (ASC adalah bawaan).' },
    { q: 'Tampilkan nama dan tanggal daftar <b>3 pelanggan yang paling baru</b> mendaftar.', sol: 'SELECT nama, tanggal_daftar FROM pelanggan ORDER BY tanggal_daftar DESC LIMIT 3;', ordered: true, hint: 'Paling baru = tanggal terbesar.' }
  ] },
{ id: 'distinct', lvl: 'pemula', title: 'DISTINCT: nilai unik', body: `
<p><code>DISTINCT</code> menghapus baris duplikat dari hasil.</p>
<pre>SELECT DISTINCT kota FROM pelanggan;</pre>
<p>Jika ada beberapa kolom, yang dianggap duplikat adalah <b>kombinasi</b> kolomnya: <code>SELECT DISTINCT kota, jabatan FROM pegawai</code>.</p>`,
  ex: 'SELECT DISTINCT kota\nFROM pelanggan\nORDER BY kota;',
  tasks: [
    { q: 'Tampilkan daftar <b>status pesanan</b> yang berbeda-beda (tanpa duplikat).', sol: 'SELECT DISTINCT status FROM pesanan;', hint: 'SELECT DISTINCT status ...' },
    { q: 'Tampilkan daftar <b>jabatan</b> pegawai tanpa duplikat.', sol: 'SELECT DISTINCT jabatan FROM pegawai;', hint: 'Sama polanya.' }
  ] },
{ id: 'insert', lvl: 'pemula', title: 'INSERT: menambah data', body: `
<p>Menambah baris baru:</p>
<pre>INSERT INTO kategori (nama) VALUES ('Kecantikan');

INSERT INTO produk (nama, kategori_id, harga, stok)
VALUES ('Tumbler 500ml', 6, 65000, 40),
       ('Payung Lipat', 6, 55000, 25);</pre>
<p>Kolom <code>id</code> tidak perlu diisi karena bersifat <b>AUTO_INCREMENT</b> (diisi otomatis). Urutan nilai harus sesuai urutan kolom yang disebut.</p>
<p>Coba juga melanggar aturan: memasukkan kategori yang namanya sudah ada (kolom <code>UNIQUE</code>) akan menghasilkan error <b>1062 Duplicate entry</b>.</p>
<p class="tip">Data berubah? Tombol <b>Reset database</b> di atas mengembalikan semuanya ke kondisi awal.</p>`,
  ex: "INSERT INTO kategori (nama) VALUES ('Kecantikan');\nSELECT * FROM kategori;",
  tasks: [
    { q: "Tambahkan pelanggan baru: nama <code>Taufik Hidayat</code>, email <code>taufik@mail.com</code>, kota <code>Malang</code>, tanggal daftar <code>2024-06-01</code>.", sol: "INSERT INTO pelanggan (nama, email, kota, tanggal_daftar) VALUES ('Taufik Hidayat', 'taufik@mail.com', 'Malang', '2024-06-01');", check: "SELECT nama, email, kota, tanggal_daftar FROM pelanggan WHERE email = 'taufik@mail.com';", hint: 'INSERT INTO pelanggan (nama, email, kota, tanggal_daftar) VALUES (...);' },
    { q: "Tambahkan produk <code>Botol Minum Olahraga</code> di kategori 5, harga <code>45000</code>, stok <code>70</code>.", sol: "INSERT INTO produk (nama, kategori_id, harga, stok) VALUES ('Botol Minum Olahraga', 5, 45000, 70);", check: "SELECT nama, kategori_id, harga, stok FROM produk WHERE nama = 'Botol Minum Olahraga';", hint: 'Sebutkan 4 kolom dan 4 nilainya.' }
  ] },
{ id: 'update', lvl: 'pemula', title: 'UPDATE & DELETE', body: `
<p><code>UPDATE</code> mengubah data yang sudah ada, <code>DELETE</code> menghapusnya.</p>
<pre>UPDATE produk SET stok = 50 WHERE id = 12;
UPDATE produk SET harga = harga * 1.05 WHERE kategori_id = 3;
DELETE FROM pelanggan WHERE id = 14;</pre>
<p class="warn"><b>Selalu</b> tulis <code>WHERE</code>. Tanpa WHERE, <code>UPDATE</code> mengubah <b>seluruh</b> baris dan <code>DELETE</code> menghapus <b>seluruh</b> isi tabel. Kebiasaan aman: jalankan dulu <code>SELECT ... WHERE</code> yang sama untuk memastikan barisnya benar.</p>
<p>Baris yang masih dirujuk tabel lain tidak bisa dihapus. Contoh: <code>DELETE FROM produk WHERE id = 1;</code> gagal karena produk itu ada di <code>detail_pesanan</code> (FOREIGN KEY). Coba sendiri!</p>`,
  ex: "SELECT id, nama, stok FROM produk WHERE id = 12;\nUPDATE produk SET stok = 50 WHERE id = 12;\nSELECT id, nama, stok FROM produk WHERE id = 12;",
  tasks: [
    { q: 'Ubah stok produk ber-id <b>20</b> (Sepatu Futsal) menjadi <b>25</b>.', sol: 'UPDATE produk SET stok = 25 WHERE id = 20;', check: 'SELECT id, stok FROM produk ORDER BY id;', ordered: true, hint: 'UPDATE produk SET stok = ... WHERE id = ...;' },
    { q: 'Naikkan gaji semua pegawai berjabatan <code>Staf Gudang</code> sebesar <b>10%</b>.', sol: "UPDATE pegawai SET gaji = gaji * 1.1 WHERE jabatan = 'Staf Gudang';", check: 'SELECT id, gaji FROM pegawai ORDER BY id;', ordered: true, hint: 'SET gaji = gaji * 1.1' },
    { q: 'Hapus pelanggan yang <b>belum punya email dan belum pernah memesan</b>, yaitu pelanggan ber-id 9 dan 14.', sol: 'DELETE FROM pelanggan WHERE id IN (9, 14);', check: 'SELECT id FROM pelanggan ORDER BY id;', ordered: true, hint: 'DELETE FROM pelanggan WHERE id IN (...);' }
  ] },
/* ---------------- MENENGAH ---------------- */
{ id: 'fungsi', lvl: 'menengah', title: 'Fungsi bawaan', body: `
<p>MySQL punya banyak fungsi siap pakai:</p>
<table class="ref"><tr><th>Teks</th><td><code>CONCAT(a, b)</code>, <code>UPPER()</code>, <code>LOWER()</code>, <code>LENGTH()</code>, <code>SUBSTRING(s, mulai, panjang)</code>, <code>REPLACE(s, a, b)</code>, <code>TRIM()</code>, <code>LEFT()</code>, <code>RIGHT()</code></td></tr>
<tr><th>Angka</th><td><code>ROUND(x, 2)</code>, <code>CEIL()</code>, <code>FLOOR()</code>, <code>ABS()</code>, <code>MOD(a, b)</code>, <code>FORMAT(x, 0)</code></td></tr>
<tr><th>Tanggal</th><td><code>NOW()</code>, <code>CURDATE()</code>, <code>YEAR()</code>, <code>MONTH()</code>, <code>DAY()</code>, <code>DATEDIFF(a, b)</code>, <code>DATE_ADD(t, INTERVAL 7 DAY)</code>, <code>DATE_FORMAT(t, '%d/%m/%Y')</code>, <code>MONTHNAME()</code></td></tr>
<tr><th>Lain-lain</th><td><code>IF(syarat, a, b)</code>, <code>IFNULL()</code>, <code>COALESCE()</code></td></tr></table>
<pre>SELECT CONCAT(nama, ' (', kota, ')') AS label,
       YEAR(tanggal_daftar) AS tahun
FROM pelanggan;</pre>`,
  ex: "SELECT UPPER(nama) AS nama_besar,\n       FORMAT(harga, 0) AS harga_rapi,\n       DATE_FORMAT(CURDATE(), '%d/%m/%Y') AS hari_ini\nFROM produk\nLIMIT 5;",
  tasks: [
    { q: 'Tampilkan nama pelanggan dan <b>tahun</b> mereka mendaftar (alias <code>tahun_daftar</code>).', sol: 'SELECT nama, YEAR(tanggal_daftar) AS tahun_daftar FROM pelanggan;', hint: 'YEAR(tanggal_daftar)' },
    { q: 'Tampilkan satu kolom berisi teks seperti <code>Hartono - Direktur</code> untuk tiap pegawai (gabungan nama, " - ", jabatan).', sol: "SELECT CONCAT(nama, ' - ', jabatan) AS pegawai FROM pegawai;", hint: "CONCAT(nama, ' - ', jabatan)" },
    { q: 'Tampilkan id pesanan, tanggal, dan <b>tanggal jatuh tempo</b> = tanggal + 7 hari (alias <code>jatuh_tempo</code>).', sol: 'SELECT id, tanggal, DATE_ADD(tanggal, INTERVAL 7 DAY) AS jatuh_tempo FROM pesanan;', hint: 'DATE_ADD(tanggal, INTERVAL 7 DAY)' }
  ] },
{ id: 'agregat', lvl: 'menengah', title: 'Fungsi agregat', body: `
<p>Fungsi agregat meringkas <b>banyak baris menjadi satu nilai</b>:</p>
<ul><li><code>COUNT(*)</code>: jumlah baris; <code>COUNT(kolom)</code> tidak menghitung NULL</li>
<li><code>SUM()</code> total, <code>AVG()</code> rata-rata, <code>MIN()</code> terkecil, <code>MAX()</code> terbesar</li>
<li><code>COUNT(DISTINCT kolom)</code>: jumlah nilai unik</li></ul>
<pre>SELECT COUNT(*) AS jumlah_produk,
       AVG(harga) AS rata_rata,
       MAX(harga) AS termahal
FROM produk;</pre>`,
  ex: "SELECT COUNT(*) AS total_pelanggan,\n       COUNT(email) AS punya_email,\n       COUNT(DISTINCT kota) AS jumlah_kota\nFROM pelanggan;",
  tasks: [
    { q: 'Hitung <b>jumlah produk</b> dan <b>rata-rata harga</b> semua produk.', sol: 'SELECT COUNT(*) AS jumlah, AVG(harga) AS rata_rata FROM produk;', hint: 'COUNT(*) dan AVG(harga) dalam satu SELECT.' },
    { q: 'Hitung <b>total nilai stok</b> seluruh toko, yaitu jumlah dari harga × stok semua produk.', sol: 'SELECT SUM(harga * stok) AS total_nilai_stok FROM produk;', hint: 'SUM(harga * stok)' },
    { q: 'Tampilkan gaji <b>terkecil</b> dan <b>terbesar</b> dari semua pegawai.', sol: 'SELECT MIN(gaji), MAX(gaji) FROM pegawai;', hint: 'MIN() dan MAX().' }
  ] },
{ id: 'groupby', lvl: 'menengah', title: 'GROUP BY', body: `
<p><code>GROUP BY</code> membagi baris ke dalam kelompok, lalu fungsi agregat dihitung <b>per kelompok</b>.</p>
<pre>SELECT kota, COUNT(*) AS jumlah
FROM pelanggan
GROUP BY kota;</pre>
<p>Aturan penting (mode <code>ONLY_FULL_GROUP_BY</code> di MySQL 8): setiap kolom di SELECT harus <b>ikut di GROUP BY</b> atau berada <b>di dalam fungsi agregat</b>. Menulis <code>SELECT kota, nama, COUNT(*) ... GROUP BY kota</code> akan ditolak MySQL karena tidak jelas nama mana yang ditampilkan. (Sandbox lebih longgar, jadi biasakan menulis yang benar.)</p>`,
  ex: "SELECT status, COUNT(*) AS jumlah\nFROM pesanan\nGROUP BY status\nORDER BY jumlah DESC;",
  tasks: [
    { q: 'Tampilkan <b>jumlah pelanggan per kota</b>.', sol: 'SELECT kota, COUNT(*) AS jumlah FROM pelanggan GROUP BY kota;', hint: 'GROUP BY kota' },
    { q: 'Tampilkan <b>jumlah produk dan total stok per kategori_id</b>.', sol: 'SELECT kategori_id, COUNT(*) AS jumlah_produk, SUM(stok) AS total_stok FROM produk GROUP BY kategori_id;', hint: 'GROUP BY kategori_id, pakai COUNT dan SUM.' },
    { q: 'Tampilkan <b>rata-rata gaji per jabatan</b>, urut dari rata-rata tertinggi.', sol: 'SELECT jabatan, AVG(gaji) AS rata_gaji FROM pegawai GROUP BY jabatan ORDER BY rata_gaji DESC;', ordered: true, hint: 'GROUP BY jabatan ORDER BY ... DESC' }
  ] },
{ id: 'having', lvl: 'menengah', title: 'HAVING', body: `
<p><code>WHERE</code> menyaring <b>baris sebelum</b> dikelompokkan; <code>HAVING</code> menyaring <b>kelompok sesudah</b> agregat dihitung.</p>
<pre>SELECT kota, COUNT(*) AS jumlah
FROM pelanggan
GROUP BY kota
HAVING COUNT(*) >= 2;</pre>
<p>Urutan lengkap: <code>SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT</code>. Fungsi agregat <b>tidak boleh</b> ada di WHERE (error 1111).</p>`,
  ex: "SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total\nFROM detail_pesanan\nGROUP BY pesanan_id\nHAVING total > 3000000;",
  tasks: [
    { q: 'Tampilkan kota yang punya <b>lebih dari 2 pelanggan</b>, beserta jumlahnya.', sol: 'SELECT kota, COUNT(*) AS jumlah FROM pelanggan GROUP BY kota HAVING COUNT(*) > 2;', hint: 'HAVING COUNT(*) > 2' },
    { q: 'Tampilkan <code>pelanggan_id</code> yang sudah membuat <b>minimal 3 pesanan</b> beserta jumlah pesanannya.', sol: 'SELECT pelanggan_id, COUNT(*) AS jumlah_pesanan FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) >= 3;', hint: 'Kelompokkan tabel pesanan per pelanggan_id.' }
  ] },
{ id: 'join', lvl: 'menengah', title: 'INNER JOIN', body: `
<p>Data yang saling terkait disimpan di tabel berbeda. <code>JOIN</code> menyatukannya lewat kolom relasi (foreign key → primary key).</p>
<pre>SELECT p.nama, k.nama AS kategori
FROM produk p
INNER JOIN kategori k ON p.kategori_id = k.id;</pre>
<p><code>p</code> dan <code>k</code> adalah <b>alias tabel</b> agar penulisan ringkas. <code>INNER JOIN</code> (atau cukup <code>JOIN</code>) hanya menampilkan baris yang <b>punya pasangan</b> di kedua tabel. Karena itu produk tanpa kategori (Lampu LED) tidak muncul.</p>`,
  ex: "SELECT o.id, o.tanggal, c.nama AS pelanggan, o.status\nFROM pesanan o\nJOIN pelanggan c ON o.pelanggan_id = c.id\nORDER BY o.tanggal;",
  tasks: [
    { q: 'Tampilkan <b>nama produk</b> dan <b>nama kategorinya</b>.', sol: 'SELECT p.nama, k.nama FROM produk p JOIN kategori k ON p.kategori_id = k.id;', hint: 'JOIN kategori k ON p.kategori_id = k.id' },
    { q: 'Tampilkan id pesanan, tanggal, dan <b>nama pegawai</b> yang menangani, hanya pesanan berstatus <code>selesai</code>.', sol: "SELECT o.id, o.tanggal, g.nama FROM pesanan o JOIN pegawai g ON o.pegawai_id = g.id WHERE o.status = 'selesai';", hint: 'JOIN pegawai lalu tambahkan WHERE.' },
    { q: 'Hitung <b>jumlah produk per nama kategori</b> (hanya kategori yang punya produk).', sol: 'SELECT k.nama, COUNT(*) AS jumlah FROM produk p JOIN kategori k ON p.kategori_id = k.id GROUP BY k.nama;', hint: 'JOIN dulu, lalu GROUP BY k.nama.' }
  ] },
{ id: 'leftjoin', lvl: 'menengah', title: 'LEFT JOIN & RIGHT JOIN', body: `
<p><code>LEFT JOIN</code> menampilkan <b>semua</b> baris tabel kiri, walaupun tidak punya pasangan. Kolom dari tabel kanan diisi <code>NULL</code>.</p>
<pre>SELECT k.nama, p.nama AS produk
FROM kategori k
LEFT JOIN produk p ON p.kategori_id = k.id;</pre>
<p>Kategori "Mainan" tetap muncul dengan produk NULL. Trik umum untuk mencari data yang <b>tidak punya pasangan</b>: <code>LEFT JOIN ... WHERE kanan.id IS NULL</code>.</p>
<p><code>RIGHT JOIN</code> adalah kebalikannya (semua baris tabel kanan). Hasilnya sama dengan LEFT JOIN yang urutan tabelnya ditukar, jadi kebanyakan orang cukup memakai LEFT JOIN.</p>
<p>Saat menghitung dengan LEFT JOIN, pakai <code>COUNT(kolom_kanan)</code>, bukan <code>COUNT(*)</code>, supaya baris tanpa pasangan bernilai 0.</p>`,
  ex: "SELECT k.nama AS kategori, COUNT(p.id) AS jumlah_produk\nFROM kategori k\nLEFT JOIN produk p ON p.kategori_id = k.id\nGROUP BY k.id, k.nama;",
  tasks: [
    { q: 'Tampilkan <b>semua pelanggan</b> dan <b>jumlah pesanannya</b> (pelanggan tanpa pesanan bernilai 0).', sol: 'SELECT c.nama, COUNT(o.id) AS jumlah_pesanan FROM pelanggan c LEFT JOIN pesanan o ON o.pelanggan_id = c.id GROUP BY c.id, c.nama;', hint: 'LEFT JOIN pesanan, lalu COUNT(o.id).' },
    { q: 'Tampilkan nama pelanggan yang <b>belum pernah memesan</b>.', sol: 'SELECT c.nama FROM pelanggan c LEFT JOIN pesanan o ON o.pelanggan_id = c.id WHERE o.id IS NULL;', hint: 'LEFT JOIN ... WHERE o.id IS NULL' },
    { q: 'Tampilkan nama produk yang <b>belum pernah terjual</b> (tidak ada di detail_pesanan).', sol: 'SELECT p.nama FROM produk p LEFT JOIN detail_pesanan d ON d.produk_id = p.id WHERE d.id IS NULL;', hint: 'Polanya sama dengan soal sebelumnya.' }
  ] },
{ id: 'multijoin', lvl: 'menengah', title: 'JOIN banyak tabel', body: `
<p>JOIN bisa dirangkai. Untuk tahu <b>siapa membeli apa</b>, kita butuh 4 tabel: pelanggan → pesanan → detail_pesanan → produk.</p>
<pre>SELECT c.nama, p.nama AS produk, d.jumlah
FROM pelanggan c
JOIN pesanan o        ON o.pelanggan_id = c.id
JOIN detail_pesanan d ON d.pesanan_id = o.id
JOIN produk p         ON p.id = d.produk_id;</pre>
<p>Pendapatan dihitung dari <code>jumlah × harga_satuan</code>. Harga disimpan di detail_pesanan agar riwayat transaksi tidak berubah ketika harga produk naik.</p>`,
  ex: "SELECT o.id, c.nama, SUM(d.jumlah * d.harga_satuan) AS total\nFROM pesanan o\nJOIN pelanggan c ON c.id = o.pelanggan_id\nJOIN detail_pesanan d ON d.pesanan_id = o.id\nGROUP BY o.id, c.nama\nORDER BY total DESC;",
  tasks: [
    { q: 'Hitung <b>total belanja per pelanggan</b> (nama dan total) dari pesanan berstatus <code>selesai</code>, urut dari yang terbesar.', sol: "SELECT c.nama, SUM(d.jumlah * d.harga_satuan) AS total FROM pelanggan c JOIN pesanan o ON o.pelanggan_id = c.id JOIN detail_pesanan d ON d.pesanan_id = o.id WHERE o.status = 'selesai' GROUP BY c.id, c.nama ORDER BY total DESC;", ordered: true, hint: 'JOIN 3 tabel, WHERE status, GROUP BY pelanggan, SUM(jumlah*harga_satuan).' },
    { q: 'Hitung <b>total unit terjual per nama kategori</b> (semua status kecuali <code>dibatalkan</code>).', sol: "SELECT k.nama, SUM(d.jumlah) AS unit FROM detail_pesanan d JOIN pesanan o ON o.id = d.pesanan_id JOIN produk p ON p.id = d.produk_id JOIN kategori k ON k.id = p.kategori_id WHERE o.status <> 'dibatalkan' GROUP BY k.nama;", hint: "detail_pesanan → pesanan (untuk status) → produk → kategori. WHERE o.status <> 'dibatalkan'." }
  ] },
{ id: 'selfjoin', lvl: 'menengah', title: 'Self join', body: `
<p>Tabel bisa di-JOIN dengan <b>dirinya sendiri</b>. Tabel <code>pegawai</code> punya kolom <code>atasan_id</code> yang merujuk ke <code>pegawai.id</code> lain.</p>
<pre>SELECT b.nama AS bawahan, a.nama AS atasan
FROM pegawai b
LEFT JOIN pegawai a ON b.atasan_id = a.id;</pre>
<p>Kuncinya: beri dua alias berbeda (<code>b</code> dan <code>a</code>) seolah-olah ada dua tabel. Direktur tidak punya atasan, sehingga muncul NULL berkat LEFT JOIN.</p>`,
  ex: "SELECT b.nama AS bawahan, b.jabatan, a.nama AS atasan\nFROM pegawai b\nLEFT JOIN pegawai a ON b.atasan_id = a.id;",
  tasks: [
    { q: 'Tampilkan nama setiap atasan dan <b>jumlah bawahan langsungnya</b> (hanya yang punya bawahan).', sol: 'SELECT a.nama, COUNT(*) AS jumlah_bawahan FROM pegawai b JOIN pegawai a ON b.atasan_id = a.id GROUP BY a.id, a.nama;', hint: 'JOIN pegawai b dengan pegawai a, lalu GROUP BY atasan.' },
    { q: 'Tampilkan nama pegawai yang <b>gajinya lebih dari setengah gaji atasannya</b>, beserta nama atasannya.', sol: 'SELECT b.nama, a.nama AS atasan FROM pegawai b JOIN pegawai a ON b.atasan_id = a.id WHERE b.gaji > a.gaji / 2;', hint: 'WHERE b.gaji > a.gaji / 2' }
  ] },
{ id: 'subquery', lvl: 'menengah', title: 'Subquery', body: `
<p><b>Subquery</b> adalah query di dalam query. Bisa diletakkan di beberapa tempat:</p>
<pre>-- di WHERE, menghasilkan 1 nilai
SELECT nama, harga FROM produk
WHERE harga > (SELECT AVG(harga) FROM produk);

-- di WHERE dengan IN, menghasilkan daftar
SELECT nama FROM pelanggan
WHERE id IN (SELECT pelanggan_id FROM pesanan WHERE status = 'dibatalkan');

-- EXISTS: ada tidaknya baris terkait
SELECT nama FROM produk p
WHERE NOT EXISTS (SELECT 1 FROM detail_pesanan d WHERE d.produk_id = p.id);

-- di FROM (tabel turunan, wajib diberi alias)
SELECT AVG(total) FROM
  (SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total
   FROM detail_pesanan GROUP BY pesanan_id) t;</pre>
<p>Subquery yang memakai kolom dari query luar (seperti contoh EXISTS) disebut <b>subquery berkorelasi</b>; ia dihitung ulang untuk setiap baris luar.</p>`,
  ex: "SELECT nama, harga\nFROM produk\nWHERE harga > (SELECT AVG(harga) FROM produk)\nORDER BY harga DESC;",
  tasks: [
    { q: 'Tampilkan nama dan gaji pegawai yang gajinya <b>di atas rata-rata</b> gaji semua pegawai.', sol: 'SELECT nama, gaji FROM pegawai WHERE gaji > (SELECT AVG(gaji) FROM pegawai);', hint: 'WHERE gaji > (SELECT AVG(gaji) FROM pegawai)' },
    { q: 'Tampilkan nama pelanggan yang <b>pernah membeli produk kategori Buku</b> (kategori_id 4). Gunakan subquery dengan IN.', sol: 'SELECT nama FROM pelanggan WHERE id IN (SELECT o.pelanggan_id FROM pesanan o JOIN detail_pesanan d ON d.pesanan_id = o.id JOIN produk p ON p.id = d.produk_id WHERE p.kategori_id = 4);', hint: 'Subquery mengembalikan daftar pelanggan_id.' },
    { q: 'Tampilkan nama dan harga produk <b>termahal di kategorinya masing-masing</b> (subquery berkorelasi).', sol: 'SELECT nama, harga FROM produk p WHERE harga = (SELECT MAX(harga) FROM produk x WHERE x.kategori_id = p.kategori_id);', hint: 'WHERE harga = (SELECT MAX(harga) FROM produk x WHERE x.kategori_id = p.kategori_id)' }
  ] },
{ id: 'case', lvl: 'menengah', title: 'CASE WHEN', body: `
<p><code>CASE</code> adalah "if-else" di dalam SQL:</p>
<pre>SELECT nama, harga,
  CASE
    WHEN harga < 100000 THEN 'Murah'
    WHEN harga < 500000 THEN 'Sedang'
    ELSE 'Mahal'
  END AS kelas_harga
FROM produk;</pre>
<p>Kondisi diperiksa berurutan dari atas; yang pertama benar dipakai. CASE juga bisa dipakai di dalam agregat untuk membuat ringkasan bersyarat: <code>SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END)</code>. Untuk dua pilihan saja, ada singkatan <code>IF(syarat, a, b)</code>.</p>`,
  ex: "SELECT nama, stok,\n  CASE\n    WHEN stok = 0 THEN 'Habis'\n    WHEN stok < 10 THEN 'Menipis'\n    ELSE 'Aman'\n  END AS status_stok\nFROM produk;",
  tasks: [
    { q: "Tampilkan nama, harga, dan kolom <code>kelas_harga</code>: 'Murah' jika &lt; 100.000, 'Sedang' jika &lt; 500.000, selain itu 'Mahal'.", sol: "SELECT nama, harga, CASE WHEN harga < 100000 THEN 'Murah' WHEN harga < 500000 THEN 'Sedang' ELSE 'Mahal' END AS kelas_harga FROM produk;", hint: 'Salin pola dari materi.' },
    { q: "Dalam <b>satu baris</b>, hitung jumlah pesanan berstatus selesai (alias <code>selesai</code>) dan dibatalkan (alias <code>batal</code>).", sol: "SELECT SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS selesai, SUM(CASE WHEN status = 'dibatalkan' THEN 1 ELSE 0 END) AS batal FROM pesanan;", hint: "SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END)" }
  ] },
{ id: 'union', lvl: 'menengah', title: 'UNION', body: `
<p><code>UNION</code> menumpuk hasil dua SELECT menjadi satu. Syaratnya: <b>jumlah kolom sama</b> dan tipe datanya cocok.</p>
<pre>SELECT nama, kota, 'Pelanggan' AS peran FROM pelanggan
UNION ALL
SELECT nama, kota, 'Pegawai' FROM pegawai;</pre>
<p><code>UNION</code> menghapus baris duplikat, sedangkan <code>UNION ALL</code> tidak (lebih cepat). <code>ORDER BY</code> ditulis sekali di paling akhir.</p>`,
  ex: "SELECT kota FROM pelanggan\nUNION\nSELECT kota FROM pegawai\nORDER BY kota;",
  tasks: [
    { q: 'Tampilkan daftar <b>semua kota</b> yang muncul di tabel pelanggan maupun pegawai, <b>tanpa duplikat</b>.', sol: 'SELECT kota FROM pelanggan UNION SELECT kota FROM pegawai;', hint: 'UNION (bukan UNION ALL).' }
  ] },
/* ---------------- MAHIR ---------------- */
{ id: 'ddl', lvl: 'mahir', title: 'CREATE TABLE & constraint', body: `
<p><b>DDL</b> (Data Definition Language) dipakai untuk membuat struktur. Constraint menjaga data tetap benar:</p>
<pre>CREATE TABLE ulasan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produk_id INT NOT NULL,
  pelanggan_id INT NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  komentar TEXT,
  dibuat DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produk_id) REFERENCES produk(id),
  FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id)
) ENGINE=InnoDB;</pre>
<table class="ref"><tr><th>PRIMARY KEY</th><td>identitas unik tiap baris, tidak boleh NULL</td></tr>
<tr><th>AUTO_INCREMENT</th><td>angka urut otomatis</td></tr>
<tr><th>NOT NULL</th><td>wajib diisi</td></tr>
<tr><th>UNIQUE</th><td>tidak boleh kembar</td></tr>
<tr><th>DEFAULT</th><td>nilai bawaan bila tidak diisi</td></tr>
<tr><th>CHECK</th><td>aturan nilai</td></tr>
<tr><th>FOREIGN KEY</th><td>harus merujuk baris yang ada di tabel lain</td></tr></table>
<p>Tipe data umum: <code>INT</code>, <code>DECIMAL(12,2)</code> (uang), <code>VARCHAR(n)</code>, <code>TEXT</code>, <code>DATE</code>, <code>DATETIME</code>, <code>BOOLEAN</code>, <code>ENUM('a','b')</code>.</p>
<p>Setelah membuat tabel, cobalah melanggar constraint, misalnya memasukkan rating 9 atau produk_id 999, lalu baca pesan errornya.</p>`,
  ex: "CREATE TABLE ulasan (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  produk_id INT NOT NULL,\n  pelanggan_id INT NOT NULL,\n  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),\n  komentar TEXT,\n  dibuat DATETIME DEFAULT CURRENT_TIMESTAMP,\n  FOREIGN KEY (produk_id) REFERENCES produk(id),\n  FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id)\n) ENGINE=InnoDB;\n\nINSERT INTO ulasan (produk_id, pelanggan_id, rating, komentar)\nVALUES (14, 1, 5, 'Bukunya mudah dipahami');\n\nSELECT * FROM ulasan;",
  tasks: [
    { q: 'Buat tabel <code>supplier</code> dengan kolom: <code>id</code> (INT, AUTO_INCREMENT, PRIMARY KEY), <code>nama</code> (VARCHAR(100), NOT NULL), <code>telepon</code> (VARCHAR(20), UNIQUE), <code>kota</code> (VARCHAR(50)). Lalu isi satu baris: <i>PT Sumber Makmur</i>, <i>021-555123</i>, <i>Jakarta</i>.', sol: "CREATE TABLE supplier (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nama VARCHAR(100) NOT NULL,\n  telepon VARCHAR(20) UNIQUE,\n  kota VARCHAR(50)\n);\nINSERT INTO supplier (nama, telepon, kota) VALUES ('PT Sumber Makmur', '021-555123', 'Jakarta');", check: 'SELECT id, nama, telepon, kota FROM supplier;', hint: 'CREATE TABLE supplier ( ... ); lalu INSERT INTO supplier ...' }
  ] },
{ id: 'alter', lvl: 'mahir', title: 'ALTER, DROP & index', body: `
<p>Mengubah struktur tabel yang sudah ada:</p>
<pre>ALTER TABLE pelanggan ADD COLUMN telepon VARCHAR(20);
ALTER TABLE pelanggan RENAME COLUMN telepon TO no_hp;
ALTER TABLE pelanggan DROP COLUMN no_hp;
DROP TABLE IF EXISTS ulasan;   -- hapus tabel beserta isinya
TRUNCATE TABLE nama_tabel;     -- kosongkan isi, struktur tetap</pre>
<p><b>Index</b> mempercepat pencarian, seperti daftar isi buku. Tanpa index, MySQL membaca seluruh tabel (full scan).</p>
<pre>CREATE INDEX idx_produk_nama ON produk (nama);
SHOW INDEX FROM produk;
EXPLAIN SELECT * FROM produk WHERE nama = 'Matras Yoga';</pre>
<p>Kolom yang sering dipakai di <code>WHERE</code>, <code>JOIN</code>, dan <code>ORDER BY</code> adalah kandidat index. Tapi index memperlambat INSERT/UPDATE dan memakan ruang, jadi jangan berlebihan.</p>
<p class="tip">Di sandbox, keluaran <code>EXPLAIN</code> berupa rencana eksekusi sederhana: <i>SCAN</i> = baca semua baris, <i>SEARCH ... USING INDEX</i> = memakai index. MySQL asli menampilkan tabel dengan kolom type, key, rows, dan seterusnya.</p>`,
  ex: "EXPLAIN SELECT * FROM pelanggan WHERE kota = 'Bandung';\nCREATE INDEX idx_pelanggan_kota ON pelanggan (kota);\nEXPLAIN SELECT * FROM pelanggan WHERE kota = 'Bandung';",
  tasks: [
    { q: 'Tambahkan kolom <code>diskon</code> bertipe <code>INT</code> dengan <code>DEFAULT 0</code> ke tabel <code>produk</code>.', sol: 'ALTER TABLE produk ADD COLUMN diskon INT DEFAULT 0;', check: 'SELECT SUM(diskon) AS s, COUNT(diskon) AS n FROM produk;', hint: 'ALTER TABLE produk ADD COLUMN ...' },
    { q: 'Buat index bernama <code>idx_pesanan_tanggal</code> pada kolom <code>tanggal</code> di tabel <code>pesanan</code>.', sol: 'CREATE INDEX idx_pesanan_tanggal ON pesanan (tanggal);', check: 'SHOW INDEX FROM pesanan;', hint: 'CREATE INDEX nama ON tabel (kolom);' }
  ] },
{ id: 'view', lvl: 'mahir', title: 'VIEW', body: `
<p><b>View</b> adalah query yang disimpan dan bisa dipakai seperti tabel. Cocok untuk menyederhanakan query rumit atau membatasi kolom yang boleh dilihat.</p>
<pre>CREATE VIEW v_penjualan AS
SELECT o.id, o.tanggal, c.nama AS pelanggan,
       SUM(d.jumlah * d.harga_satuan) AS total
FROM pesanan o
JOIN pelanggan c ON c.id = o.pelanggan_id
JOIN detail_pesanan d ON d.pesanan_id = o.id
WHERE o.status = 'selesai'
GROUP BY o.id, o.tanggal, c.nama;

SELECT * FROM v_penjualan WHERE total > 1000000;</pre>
<p>View tidak menyimpan data; isinya selalu dihitung ulang dari tabel asli. Ubah dengan <code>CREATE OR REPLACE VIEW</code>, hapus dengan <code>DROP VIEW</code>. <code>SHOW FULL TABLES</code> menunjukkan mana tabel dan mana view.</p>`,
  ex: "CREATE OR REPLACE VIEW v_penjualan AS\nSELECT o.id, o.tanggal, c.nama AS pelanggan,\n       SUM(d.jumlah * d.harga_satuan) AS total\nFROM pesanan o\nJOIN pelanggan c ON c.id = o.pelanggan_id\nJOIN detail_pesanan d ON d.pesanan_id = o.id\nWHERE o.status = 'selesai'\nGROUP BY o.id, o.tanggal, c.nama;\n\nSELECT * FROM v_penjualan ORDER BY total DESC LIMIT 5;",
  tasks: [
    { q: "Buat view <code>v_stok_menipis</code> yang berisi <code>id</code>, <code>nama</code>, dan <code>stok</code> produk yang stoknya <b>kurang dari 10</b>.", sol: 'CREATE VIEW v_stok_menipis AS SELECT id, nama, stok FROM produk WHERE stok < 10;', check: 'SELECT * FROM v_stok_menipis;', hint: 'CREATE VIEW v_stok_menipis AS SELECT ...' }
  ] },
{ id: 'transaksi', lvl: 'mahir', title: 'Transaksi (ACID)', body: `
<p><b>Transaksi</b> menjamin sekumpulan perintah berhasil <b>semua</b> atau batal <b>semua</b>. Contoh klasik: saat pesanan dibuat, stok harus berkurang. Kalau salah satu gagal, keduanya harus dibatalkan.</p>
<pre>START TRANSACTION;
UPDATE produk SET stok = stok - 2 WHERE id = 2;
INSERT INTO pesanan (pelanggan_id, pegawai_id, tanggal, status)
VALUES (3, 5, CURDATE(), 'diproses');
INSERT INTO detail_pesanan (pesanan_id, produk_id, jumlah, harga_satuan)
VALUES (LAST_INSERT_ID(), 2, 2, 185000);
COMMIT;     -- simpan permanen
-- atau ROLLBACK; untuk membatalkan semuanya</pre>
<p>Sifat <b>ACID</b>: <i>Atomicity</i> (semua atau tidak sama sekali), <i>Consistency</i> (aturan tetap terjaga), <i>Isolation</i> (transaksi tidak saling ganggu), <i>Durability</i> (yang sudah di-COMMIT tidak hilang). Di MySQL, transaksi butuh engine <b>InnoDB</b> (bawaan).</p>
<p>Ada juga <code>SAVEPOINT nama;</code> dan <code>ROLLBACK TO nama;</code> untuk membatalkan sebagian.</p>
<p class="tip">Eksperimen: jalankan START TRANSACTION dan DELETE FROM detail_pesanan; lalu SELECT COUNT(*) (kosong!), kemudian ROLLBACK; dan hitung lagi.</p>`,
  ex: "START TRANSACTION;\nDELETE FROM detail_pesanan;\nSELECT COUNT(*) AS sisa FROM detail_pesanan;\nROLLBACK;\nSELECT COUNT(*) AS setelah_rollback FROM detail_pesanan;",
  tasks: [
    { q: 'Dalam satu transaksi: kurangi stok produk id <b>1</b> sebanyak <b>1</b>, lalu tambahkan stok produk id <b>2</b> sebanyak <b>1</b>, kemudian <b>COMMIT</b>.', sol: 'START TRANSACTION;\nUPDATE produk SET stok = stok - 1 WHERE id = 1;\nUPDATE produk SET stok = stok + 1 WHERE id = 2;\nCOMMIT;', check: 'SELECT id, stok FROM produk WHERE id IN (1, 2) ORDER BY id;', ordered: true, hint: 'START TRANSACTION; UPDATE ...; UPDATE ...; COMMIT;' },
    { q: 'Mulai transaksi, ubah harga <b>semua</b> produk menjadi 0, lalu <b>batalkan</b> dengan ROLLBACK, sehingga harga kembali seperti semula.', sol: 'START TRANSACTION;\nUPDATE produk SET harga = 0;\nROLLBACK;', check: 'SELECT id, harga FROM produk ORDER BY id;', ordered: true, hint: 'Akhiri dengan ROLLBACK, bukan COMMIT.' }
  ] },
{ id: 'cte', lvl: 'mahir', title: 'CTE (WITH)', body: `
<p><b>CTE</b> (Common Table Expression, MySQL 8+) memberi nama pada subquery agar query panjang lebih mudah dibaca, seperti variabel sementara.</p>
<pre>WITH penjualan AS (
  SELECT o.pelanggan_id, SUM(d.jumlah * d.harga_satuan) AS total
  FROM pesanan o
  JOIN detail_pesanan d ON d.pesanan_id = o.id
  WHERE o.status = 'selesai'
  GROUP BY o.pelanggan_id
)
SELECT c.nama, p.total
FROM penjualan p
JOIN pelanggan c ON c.id = p.pelanggan_id
WHERE p.total > (SELECT AVG(total) FROM penjualan);</pre>
<p>Beberapa CTE bisa ditulis berurutan dipisah koma: <code>WITH a AS (...), b AS (...) SELECT ...</code>. CTE yang belakangan boleh memakai CTE sebelumnya.</p>`,
  ex: "WITH per_bulan AS (\n  SELECT DATE_FORMAT(o.tanggal, '%Y-%m') AS bulan,\n         SUM(d.jumlah * d.harga_satuan) AS pendapatan\n  FROM pesanan o\n  JOIN detail_pesanan d ON d.pesanan_id = o.id\n  WHERE o.status = 'selesai'\n  GROUP BY bulan\n)\nSELECT * FROM per_bulan ORDER BY bulan;",
  tasks: [
    { q: 'Dengan CTE, hitung <b>total pendapatan per kategori</b> (nama kategori dan total, pesanan <code>selesai</code> saja), lalu tampilkan hanya kategori yang pendapatannya <b>di atas rata-rata</b> semua kategori.', sol: "WITH per_kat AS (\n  SELECT k.nama, SUM(d.jumlah * d.harga_satuan) AS total\n  FROM detail_pesanan d\n  JOIN pesanan o ON o.id = d.pesanan_id\n  JOIN produk p ON p.id = d.produk_id\n  JOIN kategori k ON k.id = p.kategori_id\n  WHERE o.status = 'selesai'\n  GROUP BY k.nama\n)\nSELECT nama, total FROM per_kat WHERE total > (SELECT AVG(total) FROM per_kat);", hint: 'Buat CTE per_kat dulu, lalu bandingkan total dengan (SELECT AVG(total) FROM per_kat).' }
  ] },
{ id: 'window', lvl: 'mahir', title: 'Window function: peringkat', body: `
<p><b>Window function</b> (MySQL 8+) menghitung nilai dari sekelompok baris <b>tanpa menggabungkannya</b> seperti GROUP BY: setiap baris tetap tampil.</p>
<pre>SELECT nama, kategori_id, harga,
  ROW_NUMBER() OVER (PARTITION BY kategori_id ORDER BY harga DESC) AS no,
  RANK()       OVER (ORDER BY harga DESC) AS peringkat,
  AVG(harga)   OVER (PARTITION BY kategori_id) AS rata_kategori
FROM produk;</pre>
<ul><li><code>PARTITION BY</code>: membagi kelompok (seperti GROUP BY, tapi baris tidak digabung)</li>
<li><code>ORDER BY</code> di dalam OVER: urutan perhitungan</li>
<li><code>ROW_NUMBER()</code> 1,2,3,4 · <code>RANK()</code> 1,2,2,4 · <code>DENSE_RANK()</code> 1,2,2,3</li></ul>
<p>Hasil window function tidak bisa langsung disaring dengan WHERE. Bungkus dengan subquery atau CTE: <code>WITH r AS (...) SELECT * FROM r WHERE no = 1</code>.</p>`,
  ex: "SELECT nama, kategori_id, harga,\n  ROW_NUMBER() OVER (PARTITION BY kategori_id ORDER BY harga DESC) AS no_urut,\n  ROUND(AVG(harga) OVER (PARTITION BY kategori_id)) AS rata_kategori\nFROM produk\nORDER BY kategori_id, no_urut;",
  tasks: [
    { q: 'Tampilkan nama, jabatan, gaji, dan <b>peringkat gaji</b> (alias <code>peringkat</code>) setiap pegawai di antara seluruh pegawai memakai <code>RANK()</code>, urut dari peringkat 1.', sol: 'SELECT nama, jabatan, gaji, RANK() OVER (ORDER BY gaji DESC) AS peringkat FROM pegawai ORDER BY peringkat;', ordered: true, hint: 'RANK() OVER (ORDER BY gaji DESC)' },
    { q: 'Tampilkan <b>produk termahal di setiap kategori</b> (kategori_id, nama, harga) memakai <code>ROW_NUMBER()</code> dan CTE. Abaikan produk tanpa kategori.', sol: 'WITH r AS (\n  SELECT kategori_id, nama, harga,\n    ROW_NUMBER() OVER (PARTITION BY kategori_id ORDER BY harga DESC) AS rn\n  FROM produk\n  WHERE kategori_id IS NOT NULL\n)\nSELECT kategori_id, nama, harga FROM r WHERE rn = 1;', hint: 'PARTITION BY kategori_id ORDER BY harga DESC, lalu ambil rn = 1.' }
  ] },
{ id: 'window2', lvl: 'mahir', title: 'Window function: LAG & running total', body: `
<p>Window function juga dipakai untuk analisis deret waktu:</p>
<pre>SUM(x) OVER (ORDER BY bulan)   -- total berjalan (kumulatif)
LAG(x)  OVER (ORDER BY bulan)  -- nilai baris sebelumnya
LEAD(x) OVER (ORDER BY bulan)  -- nilai baris sesudahnya</pre>
<p>Contoh: pendapatan per bulan, total kumulatif, dan selisih dengan bulan lalu.</p>
<pre>WITH b AS (
  SELECT DATE_FORMAT(o.tanggal, '%Y-%m') AS bulan,
         SUM(d.jumlah * d.harga_satuan) AS pendapatan
  FROM pesanan o JOIN detail_pesanan d ON d.pesanan_id = o.id
  WHERE o.status = 'selesai'
  GROUP BY bulan
)
SELECT bulan, pendapatan,
  SUM(pendapatan) OVER (ORDER BY bulan) AS kumulatif,
  pendapatan - LAG(pendapatan) OVER (ORDER BY bulan) AS selisih
FROM b;</pre>`,
  ex: "WITH b AS (\n  SELECT DATE_FORMAT(o.tanggal, '%Y-%m') AS bulan,\n         SUM(d.jumlah * d.harga_satuan) AS pendapatan\n  FROM pesanan o JOIN detail_pesanan d ON d.pesanan_id = o.id\n  WHERE o.status = 'selesai'\n  GROUP BY bulan\n)\nSELECT bulan, pendapatan,\n  SUM(pendapatan) OVER (ORDER BY bulan) AS kumulatif,\n  pendapatan - LAG(pendapatan) OVER (ORDER BY bulan) AS selisih\nFROM b;",
  tasks: [
    { q: 'Untuk setiap pesanan, tampilkan id, tanggal, dan <b>tanggal pesanan sebelumnya dari pelanggan yang sama</b> (alias <code>pesanan_sebelumnya</code>), urut per pelanggan lalu tanggal. Sertakan juga pelanggan_id.', sol: 'SELECT pelanggan_id, id, tanggal,\n  LAG(tanggal) OVER (PARTITION BY pelanggan_id ORDER BY tanggal, id) AS pesanan_sebelumnya\nFROM pesanan\nORDER BY pelanggan_id, tanggal, id;', ordered: true, hint: 'LAG(tanggal) OVER (PARTITION BY pelanggan_id ORDER BY tanggal, id)' }
  ] },
{ id: 'rekursif', lvl: 'mahir', title: 'CTE rekursif', body: `
<p><b>CTE rekursif</b> memanggil dirinya sendiri. Cocok untuk data berbentuk pohon/hierarki seperti struktur organisasi.</p>
<pre>WITH RECURSIVE org AS (
  -- titik awal (anchor): pegawai tanpa atasan
  SELECT id, nama, jabatan, 1 AS level
  FROM pegawai WHERE atasan_id IS NULL
  UNION ALL
  -- langkah rekursif: bawahan dari baris sebelumnya
  SELECT p.id, p.nama, p.jabatan, org.level + 1
  FROM pegawai p
  JOIN org ON p.atasan_id = org.id
)
SELECT * FROM org ORDER BY level, nama;</pre>
<p>Rekursi berhenti ketika langkah rekursif tidak menghasilkan baris baru. Contoh lain: membuat deret angka atau tanggal.</p>
<pre>WITH RECURSIVE angka AS (
  SELECT 1 AS n UNION ALL SELECT n + 1 FROM angka WHERE n < 10
) SELECT n FROM angka;</pre>`,
  ex: "WITH RECURSIVE org AS (\n  SELECT id, nama, jabatan, 1 AS level, CAST(nama AS CHAR(200)) AS jalur\n  FROM pegawai WHERE atasan_id IS NULL\n  UNION ALL\n  SELECT p.id, p.nama, p.jabatan, org.level + 1,\n         CONCAT(org.jalur, ' > ', p.nama)\n  FROM pegawai p\n  JOIN org ON p.atasan_id = org.id\n)\nSELECT level, nama, jabatan, jalur FROM org ORDER BY jalur;",
  tasks: [
    { q: 'Tampilkan nama dan <b>level</b> setiap pegawai dalam hierarki (Direktur = level 1, bawahannya level 2, dan seterusnya).', sol: 'WITH RECURSIVE org AS (\n  SELECT id, nama, 1 AS level FROM pegawai WHERE atasan_id IS NULL\n  UNION ALL\n  SELECT p.id, p.nama, org.level + 1 FROM pegawai p JOIN org ON p.atasan_id = org.id\n)\nSELECT nama, level FROM org;', hint: 'Anchor: atasan_id IS NULL; rekursif: JOIN org ON p.atasan_id = org.id.' },
    { q: 'Buat deret <b>tanggal 1 sampai 7 Januari 2024</b> (satu kolom bernama <code>tgl</code>) dengan CTE rekursif dan <code>DATE_ADD</code>.', sol: "WITH RECURSIVE t AS (\n  SELECT '2024-01-01' AS tgl\n  UNION ALL\n  SELECT DATE_ADD(tgl, INTERVAL 1 DAY) FROM t WHERE tgl < '2024-01-07'\n)\nSELECT tgl FROM t;", ordered: true, hint: "Mulai dari SELECT '2024-01-01' AS tgl, berhenti saat tgl < '2024-01-07' tidak terpenuhi." }
  ] },
{ id: 'trigger', lvl: 'mahir', title: 'Trigger', body: `
<p><b>Trigger</b> adalah perintah yang berjalan <b>otomatis</b> saat terjadi INSERT, UPDATE, atau DELETE pada sebuah tabel. Contoh: setiap ada barang terjual, stok berkurang sendiri.</p>
<pre>DELIMITER $$
CREATE TRIGGER kurangi_stok
AFTER INSERT ON detail_pesanan
FOR EACH ROW
BEGIN
  UPDATE produk SET stok = stok - NEW.jumlah
  WHERE id = NEW.produk_id;
END$$
DELIMITER ;</pre>
<p><code>NEW</code> = baris yang baru dimasukkan/diubah, <code>OLD</code> = baris sebelum diubah/dihapus. <code>DELIMITER</code> diperlukan di klien MySQL agar titik koma di dalam BEGIN...END tidak dianggap akhir perintah; sandbox memahami keduanya.</p>
<p>Waktu: <code>BEFORE</code> atau <code>AFTER</code>. Lihat daftar trigger dengan <code>SHOW TRIGGERS;</code>, hapus dengan <code>DROP TRIGGER nama;</code>.</p>
<p class="tip">Keterbatasan sandbox: <code>SET NEW.kolom = ...</code> di trigger BEFORE belum didukung. Trigger AFTER yang menjalankan UPDATE/INSERT ke tabel lain bisa dipakai penuh.</p>`,
  ex: "CREATE TABLE log_harga (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  produk_id INT,\n  harga_lama INT,\n  harga_baru INT,\n  waktu DATETIME DEFAULT CURRENT_TIMESTAMP\n);\n\nDELIMITER $$\nCREATE TRIGGER catat_harga\nAFTER UPDATE ON produk\nFOR EACH ROW\nBEGIN\n  INSERT INTO log_harga (produk_id, harga_lama, harga_baru)\n  VALUES (OLD.id, OLD.harga, NEW.harga);\nEND$$\nDELIMITER ;\n\nUPDATE produk SET harga = 99000 WHERE id = 14;\nSELECT * FROM log_harga;",
  tasks: [
    { q: 'Buat trigger <code>kurangi_stok</code> yang <b>mengurangi stok produk</b> setiap ada baris baru di <code>detail_pesanan</code> (sesuai <code>NEW.jumlah</code>). Pemeriksa akan memasukkan 3 unit produk id 5 untuk mengujinya.', sol: 'DELIMITER $$\nCREATE TRIGGER kurangi_stok\nAFTER INSERT ON detail_pesanan\nFOR EACH ROW\nBEGIN\n  UPDATE produk SET stok = stok - NEW.jumlah WHERE id = NEW.produk_id;\nEND$$\nDELIMITER ;', check: 'INSERT INTO detail_pesanan (pesanan_id, produk_id, jumlah, harga_satuan) VALUES (1, 5, 3, 95000);\nSELECT id, stok FROM produk WHERE id = 5;', hint: 'AFTER INSERT ON detail_pesanan ... UPDATE produk SET stok = stok - NEW.jumlah WHERE id = NEW.produk_id' }
  ] },
{ id: 'procedure', lvl: 'mahir', title: 'Stored procedure & variabel', body: `
<p><b>Stored procedure</b> adalah kumpulan perintah SQL yang disimpan di server dan dipanggil dengan <code>CALL</code>. Contoh di MySQL asli:</p>
<pre>DELIMITER $$
CREATE PROCEDURE penjualan_pelanggan(IN p_id INT)
BEGIN
  SELECT o.id, o.tanggal, SUM(d.jumlah * d.harga_satuan) AS total
  FROM pesanan o JOIN detail_pesanan d ON d.pesanan_id = o.id
  WHERE o.pelanggan_id = p_id
  GROUP BY o.id, o.tanggal;
END$$
DELIMITER ;

CALL penjualan_pelanggan(2);</pre>
<p class="warn">Mesin sandbox ini <b>belum bisa menjalankan</b> stored procedure. Pelajari sintaksnya di sini, lalu praktikkan di MySQL sungguhan (XAMPP, Laragon, atau MySQL Workbench).</p>
<p>Yang <b>bisa</b> dicoba di sandbox adalah <b>variabel pengguna</b>, yang berguna untuk menyimpan nilai antar-query:</p>
<pre>SET @min_harga = 300000;
SELECT nama, harga FROM produk WHERE harga >= @min_harga;

SET @rata = (SELECT AVG(gaji) FROM pegawai);
SELECT nama, gaji - @rata AS selisih FROM pegawai;</pre>`,
  ex: "SET @kota = 'Bandung';\nSELECT nama, email FROM pelanggan WHERE kota = @kota;",
  tasks: [
    { q: 'Simpan <b>harga tertinggi</b> produk ke variabel <code>@maks</code>, lalu tampilkan nama dan harga produk yang harganya sama dengan <code>@maks</code>.', sol: 'SET @maks = (SELECT MAX(harga) FROM produk);\nSELECT nama, harga FROM produk WHERE harga = @maks;', hint: 'SET @maks = (SELECT MAX(harga) FROM produk);' }
  ] },
{ id: 'keamanan', lvl: 'mahir', title: 'Keamanan & hak akses', body: `
<p>Di server MySQL sungguhan, setiap aplikasi sebaiknya punya user sendiri dengan hak <b>seminimal mungkin</b>:</p>
<pre>CREATE USER 'kasir'@'localhost' IDENTIFIED BY 'P@ssw0rdKuat';
GRANT SELECT, INSERT ON toko_db.pesanan TO 'kasir'@'localhost';
GRANT SELECT ON toko_db.produk TO 'kasir'@'localhost';
SHOW GRANTS FOR 'kasir'@'localhost';
REVOKE INSERT ON toko_db.pesanan FROM 'kasir'@'localhost';</pre>
<p><b>SQL injection</b> terjadi bila input pengguna ditempel langsung ke query. Misalnya input <code>' OR '1'='1</code> pada:</p>
<pre>SELECT * FROM pelanggan WHERE email = '' OR '1'='1';</pre>
<p>Query di atas mengembalikan <b>semua</b> pelanggan. Coba jalankan! Pencegahannya adalah <b>prepared statement</b> (parameter <code>?</code>) di bahasa pemrograman, misalnya PDO di PHP atau mysql2 di Node.js, bukan menggabungkan string.</p>
<p class="tip">Perintah GRANT/REVOKE/CREATE USER tidak bisa dijalankan di sandbox karena tidak ada server MySQL sungguhan.</p>`,
  ex: "-- Simulasi SQL injection: input pengguna = ' OR '1'='1\nSELECT * FROM pelanggan WHERE email = '' OR '1'='1';",
  tasks: [] },
{ id: 'tantangan', lvl: 'mahir', title: 'Tantangan akhir', body: `
<p>Saatnya menggabungkan semua yang sudah dipelajari. Soal-soal ini mirip pertanyaan nyata dari tim bisnis. Ada lebih dari satu cara benar; pemeriksa hanya membandingkan <b>hasil</b>, bukan teks query.</p>
<p>Tips: kerjakan bertahap. Tulis JOIN-nya dulu, periksa hasilnya, baru tambahkan GROUP BY, HAVING, atau window function.</p>`,
  ex: "-- Tulis jawabanmu di sini\n",
  tasks: [
    { q: '<b>Produk terlaris</b>: tampilkan 3 produk dengan total <b>unit</b> terjual terbanyak (nama, total_unit) dari pesanan yang tidak dibatalkan. Urut dari terbanyak; jika sama, urut nama A–Z.', sol: "SELECT p.nama, SUM(d.jumlah) AS total_unit\nFROM detail_pesanan d\nJOIN pesanan o ON o.id = d.pesanan_id\nJOIN produk p ON p.id = d.produk_id\nWHERE o.status <> 'dibatalkan'\nGROUP BY p.id, p.nama\nORDER BY total_unit DESC, p.nama\nLIMIT 3;", ordered: true, hint: 'SUM(jumlah) per produk, ORDER BY total DESC, nama, LIMIT 3.' },
    { q: '<b>Kinerja penjual</b>: untuk tiap pegawai yang pernah menangani pesanan, tampilkan nama, jumlah pesanan selesai, dan total pendapatannya dari pesanan selesai. Urut dari pendapatan terbesar.', sol: "SELECT g.nama, COUNT(DISTINCT o.id) AS jumlah_pesanan, SUM(d.jumlah * d.harga_satuan) AS pendapatan\nFROM pegawai g\nJOIN pesanan o ON o.pegawai_id = g.id\nJOIN detail_pesanan d ON d.pesanan_id = o.id\nWHERE o.status = 'selesai'\nGROUP BY g.id, g.nama\nORDER BY pendapatan DESC;", ordered: true, hint: 'COUNT(DISTINCT o.id) karena satu pesanan punya beberapa baris detail.' },
    { q: '<b>Pelanggan setia</b>: tampilkan nama pelanggan yang berbelanja (pesanan selesai) di <b>minimal 3 bulan berbeda</b>, beserta jumlah bulannya.', sol: "SELECT c.nama, COUNT(DISTINCT DATE_FORMAT(o.tanggal, '%Y-%m')) AS jumlah_bulan\nFROM pelanggan c\nJOIN pesanan o ON o.pelanggan_id = c.id\nWHERE o.status = 'selesai'\nGROUP BY c.id, c.nama\nHAVING jumlah_bulan >= 3;", hint: "COUNT(DISTINCT DATE_FORMAT(tanggal, '%Y-%m'))" },
    { q: "<b>Kontribusi kategori</b>: tampilkan nama kategori, pendapatannya (pesanan selesai), dan <b>persentase</b> terhadap total pendapatan seluruh kategori (dibulatkan 1 desimal, alias <code>persen</code>). Urut dari persen terbesar.", sol: "WITH k AS (\n  SELECT kt.nama, SUM(d.jumlah * d.harga_satuan) AS pendapatan\n  FROM detail_pesanan d\n  JOIN pesanan o ON o.id = d.pesanan_id\n  JOIN produk p ON p.id = d.produk_id\n  JOIN kategori kt ON kt.id = p.kategori_id\n  WHERE o.status = 'selesai'\n  GROUP BY kt.nama\n)\nSELECT nama, pendapatan, ROUND(pendapatan * 100 / SUM(pendapatan) OVER (), 1) AS persen\nFROM k\nORDER BY persen DESC;", ordered: true, hint: 'SUM(pendapatan) OVER () memberi total keseluruhan di setiap baris.' }
  ] }
];
if (typeof module !== 'undefined') module.exports = { LEVELS, LESSONS };
