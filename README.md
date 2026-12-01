# Sertifikat Digital: GitHub Pages + Google Spreadsheet

Satu situs untuk **semua kegiatan**. Desain yang berbeda tidak perlu halaman baru.
Cukup tambah gambar dan beberapa baris di spreadsheet.

```
index.html          Halaman verifikasi + pratinjau + tombol Unduh PDF (dibuka dari QR)
atur.html           Halaman ADMIN (pakai password): atur posisi teks/QR dengan seret-lepas
config.js           Pengaturan (URL Apps Script, judul, kolom yang tampil)
desain/             Gambar latar sertifikat (PNG dari Canva)
assets/             Mesin sertifikat, QR, pembuat PDF (tidak perlu diubah)
apps-script/Code.gs Kode untuk Google Apps Script
data-contoh.json    Data demo (nama fiktif), dipakai bila APPS_SCRIPT_URL kosong
Spreadsheet_Sertifikat.xlsx  Data lama + kolom kode_desain + tab desain
```

---

## A. Siapkan Spreadsheet (sekali saja)

Pakai spreadsheet lama Bapak/Ibu. Tambahkan 2 hal (contohnya ada di `Spreadsheet_Sertifikat.xlsx`):

1. **Di tab `ALL`**, tambah kolom baru di paling kanan bernama `kode_desain`.
   Isi dengan nama desain, mis. `kelas-industri`, `talkshow`, `lks`, `pameran`, `matrikulasi`.
   Kosong = memakai desain `default`.
2. **Buat tab baru `desain`** dan salin isi tab `desain` dari file contoh (judul kolom + barisnya).

Arti kolom tab `desain`:

| Kolom | Arti |
|---|---|
| kode_desain | Nama desain, sama dengan kolom `kode_desain` di tab ALL |
| elemen | `latar` (gambar), `teks`, atau `qr` |
| isi | latar: lokasi gambar, mis. `desain/lomba.png`. teks: kalimat, boleh pakai `{Nama kolom}` |
| x, y | Posisi titik tengah dalam persen (0–100) |
| ukuran | Ukuran font seperti di Canva (desain A4). Untuk QR = sisi kotak |
| warna | mis. `#000000` |
| font | Nama Google Font: Lora, Poppins, Cinzel, Great Vibes, Montserrat, dll. |
| tebal / kapital | isi `ya` untuk tebal / HURUF BESAR |
| rata | `tengah` (bawaan), `kiri`, `kanan` |
| lebar | Lebar maksimum teks (persen). Teks panjang otomatis pindah baris |
| baris | Baris maksimum. Jika lebih, font dikecilkan otomatis (nama: isi `1`) |

Contoh kalimat: `Atas partisipasinya {Nama_kegiatan} yang dilaksanakan pada {Tanggal_kegiatan}`

## B. Pasang Apps Script (sekali saja)

1. Di spreadsheet: **Extensions → Apps Script**.
2. Hapus isi `Code.gs`, tempel isi `apps-script/Code.gs`. Simpan.
3. Cek nama tab di baris atas (`SHEET_DATA = 'ALL'`) sudah sesuai.
4. **Deploy → New deployment → ⚙ Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Klik Deploy, izinkan akses, lalu **salin URL** yang berakhiran `/exec`.
6. Uji di browser: `URL/exec?id=101`. Harus muncul data JSON.

> Setelah mengubah kode Apps Script, pilih **Deploy → Manage deployments → ✏ Edit → Version: New version**
> agar URL tetap sama. Mengubah *isi spreadsheet* tidak perlu deploy ulang.

## C. Pasang di GitHub Pages (sekali saja)

1. Buat repository baru di GitHub, mis. `sertifikat`.
2. **Add file → Upload files**: unggah semua isi folder ini (kecuali file .xlsx boleh tidak ikut).
3. Edit `config.js`: isi `APPS_SCRIPT_URL` dengan URL dari langkah B. Commit.
4. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
5. Situs aktif di `https://NAMA-AKUN.github.io/sertifikat/`.
   Verifikasi: `https://NAMA-AKUN.github.io/sertifikat/?id=101`

QR di sertifikat otomatis mengarah ke alamat ini.

---

## Kegiatan baru dengan desain baru (yang rutin dilakukan)

1. **Canva**: buat desain A4 landscape. Biarkan **kosong** bagian nama, kalimat kegiatan,
   tanggal, dan QR. Logo, judul, tanda tangan, dan stempel boleh langsung di gambar.
   Unduh sebagai **PNG**.
2. **GitHub**: unggah PNG ke folder `desain/` (mis. `desain/lomba-2027.png`).
   Nama file sebaiknya tanpa spasi.
3. **Atur posisi**: buka `https://NAMA-AKUN.github.io/sertifikat/atur.html`
   - Pilih desain yang mirip, ganti **Kode desain** menjadi `lomba-2027`.
   - "Coba gambar latar dari komputer": pilih PNG tadi.
   - Seret teks/QR ke posisi yang pas, ubah ukuran/font di tabel.
   - Klik **Salin baris untuk spreadsheet**.
4. **Spreadsheet**: di tab `desain`, klik sel kosong di kolom A paling bawah, lalu **Ctrl+V**.
5. **Data peserta**: isi tab `ALL` seperti biasa, kolom `kode_desain` = `lomba-2027`.

Selesai. Tidak ada kode yang diubah dan tidak ada halaman baru.

## Halaman admin

Alamat: `https://prodi-ts.github.io/sertifikatdigital/atur.html`. Password dicek di Apps Script (`ADMIN_PASSWORD` di Code.gs).

Tiga pilihan:
1. **Edit sertifikat**: cari nomor atau nama, ubah data, simpan langsung ke spreadsheet.
2. **Input baru, desain yang ada**: pilih tahun & desain, isi data kegiatan sekali, isi/tempel nama peserta. Nomor dibuat otomatis, hasilnya bisa disalin (Nama, Nomor, Link) untuk dibagikan.
3. **Input baru, desain baru**: unggah gambar Canva, atur posisi, simpan (gambar disimpan di Google Drive folder "Sertifikat Digital - Desain"), lalu lanjut input peserta.

Ganti password: ubah `ADMIN_PASSWORD` di Code.gs, lalu Deploy > Manage deployments > Edit > New version.

## Catatan

- **Gambar desain harus di GitHub**, bukan Google Drive (gambar dari Drive tidak bisa dijadikan PDF).
- Ukuran PNG yang disarankan: 2246 × 1588 px (Canva A4, unduh ukuran 2×). Ukuran file usahakan di bawah 1 MB.
- Situs hanya menampilkan kolom yang ada di `KOLOM_PUBLIK` (Code.gs). Email dan NIS tidak ikut terkirim.
- Pencarian hanya dengan **nomor sertifikat** (mis. `101` atau `101/PRODISMKTELJKT/2026`),
  agar daftar nama peserta tidak bisa ditelusuri orang lain.
- Uji tanpa spreadsheet: biarkan `APPS_SCRIPT_URL` kosong. Situs memakai `data-contoh.json`
  (coba `?id=78`, `?id=31`, `?id=1`).
