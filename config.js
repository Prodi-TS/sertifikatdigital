/* ============================================================
   PENGATURAN — hanya file ini yang perlu Bapak/Ibu ubah.
   ============================================================ */
window.CONFIG = {
  // URL Web App dari Google Apps Script (berakhiran /exec).
  // Kosongkan ('') untuk mode DEMO yang memakai data-contoh.json.
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw7Lf3UpAAxozBMtZYYbHWwcVmfRMPzZz-pAd1-SwCqaFIfMR-ujCmr23bDLzlzpx4n/exec',

  // Judul yang tampil di halaman verifikasi
  JUDUL: 'Verifikasi Sertifikat',
  SUBJUDUL: 'Program Studi SMK Telkom Jakarta',

  // Warna utama tampilan halaman (bukan warna sertifikat)
  WARNA_UTAMA: '#7a1520',

  // Kolom yang ditampilkan di halaman verifikasi: [label, nama kolom di spreadsheet]
  KOLOM_VERIFIKASI: [
    ['Nama Peserta', 'Nama_peserta'],
    ['Nomor Sertifikat', 'Nomor sertif lengkap'],
    ['Kegiatan', 'Nama_kegiatan'],
    ['Tanggal Kegiatan', 'Tanggal_kegiatan'],
    ['Pemverifikasi', 'Pemverifikasi'],
    ['Penanda Tangan Sertifikat', 'Pemberi_sertifikat'],
    ['Keterangan', 'Keterangan'],
  ],

  // Password halaman admin (atur.html), disimpan dalam bentuk sandi SHA-256, bukan teks asli.
  // Untuk mengganti password: buka atur.html, klik "Buat kode password baru", lalu tempel hasilnya di sini.
  ADMIN_HASH: '42e8fda12c07f55289aeaf15360b294d02eacee0ed4f8edfedd1b276479ccf78',

  // Kolom yang dipakai sebagai nomor sertifikat (dicari & dimasukkan ke QR)
  KOLOM_NOMOR: 'Nomor_sertifikat',
  KOLOM_NAMA: 'Nama_peserta',
  // Kolom yang dimasukkan ke QR (harus unik antar tahun)
  KOLOM_QR: 'Nomor sertif lengkap',
};
