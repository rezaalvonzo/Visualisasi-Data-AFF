# Cuaca, Dicatat. — Dashboard Cuaca Seattle

**Reza Alvonzo · 2311102026**  
Tugas individu Visualisasi Data Berbasis Web. HTML, CSS, JavaScript murni, dan Chart.js 4.4.8 dengan gaya Neubrutalism.

## Tujuan

Membantu pembaca membandingkan curah hujan bulanan, melihat perubahan suhu, dan memahami komposisi kondisi cuaca Seattle dalam satu dashboard responsif.

## Link pengumpulan dan status

- **Repository GitHub:** [rezaalvonzo/Visualisasi-Data-AFF](https://github.com/rezaalvonzo/Visualisasi-Data-AFF).
- **Deployment Vercel:** [Cuaca, Dicatat. — Dashboard Cuaca Seattle](https://visualisasi-data-aff.vercel.app/).
- [Screenshot desktop](screenshots/dashboard-desktop.jpg).
- [Screenshot ukuran smartphone](screenshots/dashboard-mobile.jpg).

Link repository GitHub dan deployment Vercel di atas disediakan oleh pemilik proyek. Screenshot yang disertakan berasal dari server lokal, bukan produksi.

## Dataset

**Seattle Weather 2012–2015**, dari [Vega Datasets](https://vega.github.io/vega-datasets/datasets/seattle_weather/). [CSV sumber](https://github.com/vega/vega-datasets/blob/main/data/seattle-weather.csv) disalin tanpa perubahan ke [data/seattle-weather.csv](data/seattle-weather.csv). Sumber awal adalah data cuaca NOAA yang ditransformasi oleh Vega. Snapshot dan checksum SHA-256 ada di [data/source.json](data/source.json).

Terdapat **1.461 observasi harian**, 1 Januari 2012–31 Desember 2015, tanpa tanggal duplikat. Dataset historis untuk pembelajaran, bukan prakiraan atau gambaran cuaca terkini. Kategori `weather` adalah label hasil pengolahan beberapa variabel sumber oleh Vega, bukan klasifikasi yang dihitung ulang aplikasi.

| Kolom | Deskripsi |
| --- | --- |
| `date` | Tanggal pengamatan, YYYY-MM-DD |
| `precipitation` | Curah hujan harian, milimeter |
| `temp_max` | Suhu maksimum harian, °C |
| `temp_min` | Suhu minimum harian, °C |
| `wind` | Nilai kecepatan angin dari sumber; dipertahankan pada ekspor, tidak divisualisasikan |
| `weather` | `sun` (cerah), `rain` (hujan), `fog` (kabut), `drizzle` (gerimis), `snow` (salju) |

Dataset berbeda dari Gapminder milik Rasyid, AirPassengers milik Jeje, dan produksi listrik OWID milik Galih. Dataset Risma belum diketahui sehingga perlu dibandingkan sebelum pengumpulan.

## Penjelasan visualisasi

| Jenis | Judul dan cara membaca |
| --- | --- |
| **Line Chart** | **Naik-turun suhu**: rerata suhu maksimum dan minimum harian setiap bulan. Sumbu X bulan; sumbu Y °C. Merah tua dengan titik bulat untuk maksimum dan biru tua dengan titik wajik untuk minimum. Bulan tanpa observasi diputus, bukan diberi suhu nol. |
| **Bar Chart** | **Bulan mana paling basah?**: jumlah curah hujan setiap bulan, dalam mm, sumbu nilai dimulai dari nol. Kuning menyorot bulan dengan total tertinggi; bila seri nilainya sama, semua maksimum disorot. |
| **Pie Chart** | **Langit lebih sering…**: jumlah hari per kategori dibagi seluruh hari terpilih × 100%. Warna kondisi konsisten dengan tabel; legenda memuat persentase dan jumlah hari, termasuk kategori bernilai nol. Irisan nol tidak digambar. |

Seluruh grafik dan statistik mengikuti filter **tahun dan kondisi**. Saat semua tahun dipilih, bulan kalender yang sama digabung: curah hujan **dijumlahkan selama empat tahun**, sedangkan suhu **dirata-ratakan dari seluruh observasi harian**, bukan rata-rata tak berbobot antarbulan/tahun. Saat satu kondisi dipilih, komposisi menjadi 100% kondisi tersebut jika ada pengamatan.

Empat ringkasan menampilkan jumlah hari, jumlah curah hujan, rata-rata suhu maksimum harian, dan kondisi terbanyak. Tidak ada pengamatan menghasilkan tanda “—” untuk suhu/kondisi. Nilai yang tidak tersedia tidak diartikan sebagai nol. Dataset tidak menyediakan kondisi salju pada 2015; kombinasi ini dapat dipakai untuk melihat keadaan tanpa hasil.

Referensi pemeriksaan: seluruh data **4.426,0 mm**, 2015 **1.139,2 mm** dan **365 hari**, suhu maksimum rata-rata 2015 **17,4°C**. Jumlah kondisi seluruh periode: cerah 640, hujan 641, kabut 101, gerimis 53, salju 26 hari. Semua angka dihitung dari CSV; format tampilan memakai lokal Indonesia.

## Interaksi dan aksesibilitas

- Filter tersimpan di URL, misalnya `/?year=2012&weather=rain`.
- Reset kembali ke tahun 2015, semua kondisi, pencarian kosong, dan urutan tanggal awal.
- Pencarian tanggal hanya memfilter tabel. Tabel menyediakan pengurutan dan delapan baris per halaman.
- Unduhan CSV mengambil **seluruh data sesuai tahun/kondisi**, terlepas dari pencarian/pagination; skema dan satuan sumber dipertahankan.
- Angka alternatif tersedia melalui detail di bawah line/bar chart dan legenda pie. Tabel dapat digulir horizontal pada ponsel.
- Kontrol berlabel, tombol ikon bernama, fokus keyboard, tautan lewati konten, status pemuatan, kegagalan/retry, dan dukungan `prefers-reduced-motion`.
- Teks hitam pada warna terang; teks putih hanya pada hitam. Space Grotesk 400/700 dimuat melalui Google Fonts, dengan fallback sistem bila offline. Data dan Chart.js tersedia lokal.

## Menjalankan lokal

Memerlukan Node.js 22 atau lebih baru. Dari folder proyek:

```sh
npm start
```

Buka **http://localhost:4196**. Tidak perlu `npm install` untuk menjalankan aplikasi atau tes data. Jangan membuka HTML melalui `file://` karena aplikasi memuat modul JavaScript dan CSV melalui HTTP.

```sh
npm test
node scripts/build.mjs
```

Enam tes data memeriksa jumlah/tanggal, angka referensi, agregasi bulanan, keadaan kosong, ekspor/baca ulang, dan validasi input. Build menyalin aset aplikasi ke `public/` tanpa menyertakan tes, script, dan screenshot.

Pemeriksaan browser dan ukuran layar dicatat di [UI_REVIEW.md](UI_REVIEW.md). Emulasi ukuran ponsel tidak menggantikan pengujian pada smartphone fisik; buka URL publik pada perangkat sebelum pengumpulan.

## Upload GitHub dan deploy Vercel

Repository proyek: [rezaalvonzo/Visualisasi-Data-AFF](https://github.com/rezaalvonzo/Visualisasi-Data-AFF). Dashboard: [visualisasi-data-aff.vercel.app](https://visualisasi-data-aff.vercel.app/). Panduan berikut dapat digunakan untuk memperbarui atau menyiapkan ulang deployment.

1. Login ke akun GitHub pemilik tugas dan buka repository `Visualisasi-Data-AFF`.
2. Upload **isi folder `RezaAlvonzo_2311102026`**. Sertakan dataset, vendor, screenshot, dan README. Jangan upload `public`, `.vercel`, `node_modules`, atau kredensial.
3. Login Vercel, pilih **Add New → Project**, kemudian impor repository tersebut.
4. Pilih Framework Preset **Other** dan root directory `./`. Jika repository berisi direktori induk tugas, root directory harus **`Joki/RezaAlvonzo_2311102026`**.
5. Gunakan build command **`node scripts/build.mjs`**, output directory **`public`**, install command kosong. Nilai tersedia di `vercel.json`.
6. Deploy, lalu verifikasi URL dapat diakses tanpa login pada jendela privat. Bila perlu atur akses deployment melalui akun pemilik.
7. Uji filter, chart, tabel, dan unduhan di desktop dan smartphone fisik. Ambil ulang screenshot dari URL produksi.
8. Jika URL berubah, perbarui bagian **Link pengumpulan dan status** di atas.

Dokumentasi resmi: [GitHub — membuat repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository), [Vercel — konfigurasi proyek](https://vercel.com/docs/project-configuration).

## Screenshot lokal

![Dashboard desktop](screenshots/dashboard-desktop.jpg)

<img src="screenshots/dashboard-mobile.jpg" alt="Dashboard pada viewport smartphone 390px" width="390">

## Struktur

```text
index.html           Halaman dashboard
styles.css           Desain Neubrutalism dan breakpoint
app.js               Interaksi, chart, tabel, ekspor
data.js              Parser, filter, agregasi CSV
data/                Snapshot CSV dan asal data
vendor/              Chart.js dan lisensi MIT
scripts/serve.mjs    Server HTTP lokal
scripts/build.mjs    Build aset statis untuk Vercel
tests/data.test.mjs  Enam tes data
screenshots/         Tangkapan desktop dan smartphone
vercel.json          Konfigurasi Vercel
```

Chart.js berlisensi MIT; lihat [vendor/Chart.js.LICENSE.md](vendor/Chart.js.LICENSE.md). Atribusi dataset: NOAA melalui Vega Datasets. Pelajari rumus agregasi dan kode agar dapat menjelaskan tugas secara mandiri.
