/**
 * API Sertifikat Digital — tempel di Extensions > Apps Script pada Google Spreadsheet.
 * Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 *
 * Hanya mengembalikan SATU peserta per permintaan (dicari dengan nomor),
 * jadi daftar lengkap peserta tidak bisa diunduh orang lain.
 */
const SHEET_DATA = 'ALL';       // tab data peserta
const SHEET_DESAIN = 'desain';  // tab pengaturan desain
const KOLOM_NOMOR = 'Nomor_sertifikat';
const KOLOM_NOMOR_LENGKAP = 'Nomor sertif lengkap';

// Hanya kolom ini yang dikirim ke website (email, NIS, dll. tidak ikut)
const KOLOM_PUBLIK = [
  'Nomor_sertifikat', 'Nomor sertif lengkap', 'Nama_peserta', 'Nama_kegiatan',
  'Nama_pembicara', 'Instansi_pembicara', 'Pemverifikasi', 'Pemberi_sertifikat',
  'Tanggal_kegiatan', 'Tanggal ttd', 'Keterangan', 'kode_desain'
];

function doGet(e) {
  const p = (e && e.parameter) || {};
  let hasil;
  try {
    if (p.aksi === 'daftar_desain') {
      hasil = { ok: true, desain: daftarDesain_() };
    } else if (p.aksi === 'desain') {
      hasil = { ok: true, desain: ambilDesain_(p.kode), contoh: contohPeserta_(p.kode) };
    } else {
      hasil = cari_(p.id);
    }
  } catch (err) {
    hasil = { ok: false, pesan: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(hasil))
    .setMimeType(ContentService.MimeType.JSON);
}

function bacaTab_(nama) {
  const sh = SpreadsheetApp.getActive().getSheetByName(nama);
  if (!sh) throw new Error('Tab "' + nama + '" tidak ditemukan');
  const v = sh.getDataRange().getDisplayValues();   // nilai tampil (hasil rumus ikut)
  const kepala = v[0].map(function (h) { return String(h).trim(); });
  return v.slice(1).map(function (baris) {
    const o = {};
    kepala.forEach(function (h, i) { if (h) o[h] = String(baris[i]).trim(); });
    return o;
  });
}

function norm_(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ''); }

function cocok_(r, id) {
  const q = norm_(id), a = norm_(r[KOLOM_NOMOR]), b = norm_(r[KOLOM_NOMOR_LENGKAP]);
  if (!q || q === '-' || !a || a === '-') return false;
  if (!r.Nama_peserta || r.Nama_peserta === '-') return false;  // baris kosong/contoh
  if (q === a || q === b) return true;
  return /^\d+$/.test(q) && /^\d+$/.test(a) && Number(q) === Number(a);
}

function publik_(r) {
  const o = {};
  KOLOM_PUBLIK.forEach(function (k) { if (k in r) o[k] = r[k]; });
  return o;
}

function kode_(r) { return (r.kode_desain || '').trim() || 'default'; }

function cari_(id) {
  const r = bacaTab_(SHEET_DATA).filter(function (r) { return cocok_(r, id); })[0];
  if (!r) return { ok: false, pesan: 'Nomor sertifikat tidak ditemukan.' };
  return { ok: true, peserta: publik_(r), desain: ambilDesain_(kode_(r)) };
}

function ambilDesain_(kode) {
  const semua = bacaTab_(SHEET_DESAIN);
  let d = semua.filter(function (r) { return r.kode_desain === kode; });
  if (!d.length) d = semua.filter(function (r) { return r.kode_desain === 'default'; });
  return d;
}

function daftarDesain_() {
  const kode = bacaTab_(SHEET_DESAIN).map(function (r) { return r.kode_desain; }).filter(String);
  return kode.filter(function (k, i) { return kode.indexOf(k) === i; });
}

function contohPeserta_(kode) {
  const data = bacaTab_(SHEET_DATA).filter(function (r) { return r[KOLOM_NOMOR] && r[KOLOM_NOMOR] !== '-'; });
  const r = data.filter(function (r) { return kode_(r) === kode; })[0] || data[0];
  return r ? publik_(r) : {};
}

/** Jalankan sekali dari editor untuk menguji (lihat hasil di Execution log). */
function uji() {
  Logger.log(JSON.stringify(cari_('101'), null, 2));
}
