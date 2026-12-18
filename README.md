# Surat Izin Kuliah (`surat-izin-web`)

Aplikasi web statis 100% client-side untuk membuat surat izin kuliah resmi standar Indonesia ukuran A4 langsung dari browser

## Rute Aplikasi

- `/`: halaman landing page pengenalan, pratinjau contoh surat A4, cara kerja, jaminan privasi, dan FAQ
- `/buat`: aplikasi pembuat surat izin dan pengelolaan biodata serta jadwal kuliah
- `/buat?demo=1`: membuka pembuat surat sambil memuat data contoh Budi Santoso secara otomatis

## Fitur Utama

- **100% Client-Side & Privat**: tidak ada backend, API call, atau unggah berkas ke server, biodata dan jadwal tersimpan di `localStorage`, gambar tanda tangan dan lampiran tersimpan di IndexedDB browser
- **PDF Vektor A4 Tajam**: menggunakan `@react-pdf/renderer` dengan font serif standar (`Times-Roman`), tata letak surat resmi Indonesia, mode tanda tangan Mahasiswa saja atau Mahasiswa + Orang Tua/Wali, serta lampiran opsional (gabung 1 halaman atau halaman terpisah)
- **Ekspor Fleksibel**: unduh 1 PDF gabungan berisi semua mata kuliah yang dicentang, atau unduh arsip `.zip` berisi file PDF terpisah per dosen (`izin-<slug-matkul>-<tanggal>.pdf`)
- **Manajemen Biodata & Jadwal**: lengkapi biodata sekali, muat data contoh untuk uji coba cepat, ekspor dan impor backup JSON per semester, serta reset data dengan konfirmasi

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Perintah pengujian dan build produksi:

```bash
npm test
npm run build
```

Hasil build statis berada di folder `dist/`.

## Deploy Statis (Vercel & Cloudflare Pages)

Proyek ini menghasilkan berkas statis murni tanpa fungsi server dan sudah dilengkapi fallback SPA untuk rute `/buat`:

- **Vercel**: sudah tersedia `vercel.json` untuk rewrite semua rute ke `/index.html`, hubungkan repositori, atur Framework Preset ke **Vite**, Build Command `npm run build`, dan Output Directory `dist`
- **Cloudflare Pages**: sudah tersedia `public/_redirects` (`/* /index.html 200`), hubungkan repositori, atur Build command `npm run build`, dan Build output directory `dist`
