import random
random.seed(42)
kategori=["Elektronik","Fashion","Makanan & Minuman","Buku","Olahraga","Rumah Tangga","Mainan"]
produk=[
("Laptop Asus Vivobook 14",1,7500000,12),("Mouse Wireless Logitech",1,185000,80),
("Headphone Sony WH-CH520",1,650000,25),("Smartphone Samsung A15",1,2800000,18),
("Flashdisk 64GB",1,95000,150),("Kaos Polos Katun",2,75000,200),
("Kemeja Batik Pria",2,245000,40),("Sepatu Sneakers Wanita",2,410000,25),
("Jaket Hoodie",2,185000,60),("Kopi Arabika Gayo 250g",3,85000,120),
("Teh Hijau Celup",3,25000,300),("Keripik Singkong Pedas",3,15000,0),
("Madu Hutan 500ml",3,120000,45),("Buku Belajar SQL",4,98000,35),
("Novel Laskar Pelangi",4,89000,50),("Kamus Inggris-Indonesia",4,150000,8),
("Matras Yoga",5,175000,22),("Dumbbell 5kg",5,210000,15),
("Sepatu Lari Pria",5,520000,30),("Sepatu Futsal",5,365000,3),
("Rice Cooker Miyako",6,320000,14),("Set Panci Stainless",6,455000,6),
("Lampu LED 12W",None,35000,90)]
pelanggan=[("Budi Santoso","budi@mail.com","Jakarta","2023-01-15"),("Siti Aminah","siti.aminah@mail.com","Bandung","2023-02-03"),
("Andi Wijaya","andi.w@mail.com","Surabaya","2023-03-21"),("Dewi Lestari","dewi.l@mail.com","Yogyakarta","2023-04-10"),
("Rizky Pratama",None,"Jakarta","2023-05-05"),("Putri Ayu","putri.ayu@mail.com","Bandung","2023-06-18"),
("Fajar Nugroho","fajar.n@mail.com","Semarang","2023-07-22"),("Rina Kartika","rina.k@mail.com","Jakarta","2023-08-30"),
("Agus Salim",None,"Medan","2023-09-12"),("Maya Sari","maya.sari@mail.com","Surabaya","2023-10-01"),
("Hendra Gunawan","hendra.g@mail.com","Makassar","2023-11-11"),("Lina Marlina","lina.m@mail.com","Bandung","2024-01-08"),
("Yoga Prasetyo","yoga.p@mail.com","Yogyakarta","2024-02-14"),("Nur Halimah",None,"Jakarta","2024-03-03"),
("Bayu Saputra","bayu.s@mail.com","Denpasar","2024-04-20")]
pegawai=[("Hartono","Direktur",25000000,None,"Jakarta","2018-01-02"),("Sri Wahyuni","Manajer Penjualan",15000000,1,"Jakarta","2019-03-01"),
("Bambang Susilo","Manajer Gudang",14000000,1,"Bekasi","2019-06-15"),("Ratna Dewi","Supervisor CS",9000000,2,"Jakarta","2020-02-10"),
("Dimas Aditya","Staf Penjualan",6500000,2,"Bandung","2021-05-03"),("Eka Putri","Staf Penjualan",6200000,2,"Surabaya","2022-01-17"),
("Joko Widodo","Staf Gudang",5500000,3,"Bekasi","2021-08-09"),("Wulan Sari","Staf CS",5800000,4,"Jakarta","2022-09-01"),
("Tono Hartanto","Staf Gudang",5200000,3,"Bekasi","2023-02-20"),("Indah Permata","Staf CS",5600000,4,"Depok","2023-07-03")]
# orders
buyers=[1,2,3,4,5,6,7,8,10,11,12,13,15]
weights=[5,4,3,3,2,3,1,3,2,1,2,1,1]
orders=[]
import datetime
for i in range(32):
    m=1+i*6//32
    d=random.randint(1,28)
    dt=datetime.date(2024,m,d)
    c=random.choices(buyers,weights)[0]
    if c==15 and dt<datetime.date(2024,4,20): c=1
    if c==13 and dt<datetime.date(2024,2,14): c=2
    if c==12 and dt<datetime.date(2024,1,8): c=3
    peg=random.choice([5,5,6,6,2])
    orders.append([c,peg,dt.isoformat()])
orders.sort(key=lambda o:o[2])
st=[]
for i,o in enumerate(orders):
    if i>=29: s="diproses"
    elif i>=26: s="dikirim"
    elif i in (7,18): s="dibatalkan"
    else: s="selesai"
    o.append(s)
details=[]
for oi in range(len(orders)):
    n=random.choice([1,1,2,2,3])
    ps=random.sample(range(1,23),n)
    if oi in (0,9,20): ps[0]=14  # buku SQL laris
    ps=list(dict.fromkeys(ps))
    for p in ps:
        q=1 if produk[p-1][2]>1000000 else random.choice([1,1,2,3])
        details.append((oi+1,p,q,produk[p-1][2]))
def v(x): return "NULL" if x is None else (str(x) if isinstance(x,int) else "'"+x.replace("'","''")+"'")
out=[]
out.append("""CREATE TABLE kategori (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama VARCHAR(50) COLLATE NOCASE NOT NULL UNIQUE
);
CREATE TABLE produk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama VARCHAR(100) COLLATE NOCASE NOT NULL,
  kategori_id INT REFERENCES kategori(id),
  harga INT NOT NULL CHECK (harga >= 0),
  stok INT NOT NULL DEFAULT 0
);
CREATE TABLE pelanggan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama VARCHAR(100) COLLATE NOCASE NOT NULL,
  email VARCHAR(100) COLLATE NOCASE UNIQUE,
  kota VARCHAR(50) COLLATE NOCASE,
  tanggal_daftar DATE NOT NULL
);
CREATE TABLE pegawai (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama VARCHAR(100) COLLATE NOCASE NOT NULL,
  jabatan VARCHAR(50) COLLATE NOCASE NOT NULL,
  gaji INT NOT NULL,
  atasan_id INT REFERENCES pegawai(id),
  kota VARCHAR(50) COLLATE NOCASE,
  tanggal_masuk DATE NOT NULL
);
CREATE TABLE pesanan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pelanggan_id INT NOT NULL REFERENCES pelanggan(id),
  pegawai_id INT REFERENCES pegawai(id),
  tanggal DATE NOT NULL,
  status VARCHAR(20) COLLATE NOCASE NOT NULL DEFAULT 'diproses'
);
CREATE TABLE detail_pesanan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pesanan_id INT NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  produk_id INT NOT NULL REFERENCES produk(id),
  jumlah INT NOT NULL CHECK (jumlah > 0),
  harga_satuan INT NOT NULL
);""")
def ins(t,cols,rows):
    out.append(f"INSERT INTO {t} ({','.join(cols)}) VALUES\n"+",\n".join("("+",".join(v(x) for x in r)+")" for r in rows)+";")
ins("kategori",["nama"],[(k,) for k in kategori])
ins("produk",["nama","kategori_id","harga","stok"],produk)
ins("pelanggan",["nama","email","kota","tanggal_daftar"],pelanggan)
ins("pegawai",["nama","jabatan","gaji","atasan_id","kota","tanggal_masuk"],pegawai)
ins("pesanan",["pelanggan_id","pegawai_id","tanggal","status"],orders)
ins("detail_pesanan",["pesanan_id","produk_id","jumlah","harga_satuan"],details)
open("seed.sql","w").write("\n".join(out))
print(len(orders),len(details))
