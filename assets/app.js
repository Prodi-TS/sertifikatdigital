/* Mesin sertifikat: ambil data, gambar sertifikat ke canvas, unduh PDF/PNG.
   Tidak perlu diubah. Semua pengaturan ada di config.js dan spreadsheet. */
(function () {
  const C = window.CONFIG || {};
  const LEBAR_CANVA = 1123; // lebar halaman A4 landscape di Canva (px) -> satuan "ukuran"
  const KOLOM_DESAIN = ['kode_desain', 'elemen', 'isi', 'x', 'y', 'ukuran', 'warna', 'font', 'tebal', 'kapital', 'rata', 'lebar', 'baris'];

  /* ---------- Ambil data ---------- */
  async function api(params) {
    if (!C.APPS_SCRIPT_URL) return demo(params);
    const url = C.APPS_SCRIPT_URL + '?' + new URLSearchParams(params).toString();
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error('Server tidak merespons (' + res.status + ')');
    return res.json();
  }

  // Mode demo: logika sama dengan Code.gs, tapi membaca data-contoh.json
  let demoCache = null;
  async function demo(p) {
    if (!demoCache) demoCache = await (await fetch('data-contoh.json')).json();
    const { data, desain } = demoCache;
    const kodeDari = (r) => (r.kode_desain || '').trim() || 'default';
    const ambil = (kode) => {
      let d = desain.filter((r) => r.kode_desain === kode);
      if (!d.length) d = desain.filter((r) => r.kode_desain === 'default');
      return d;
    };
    if (p.aksi === 'daftar_desain') return { ok: true, desain: [...new Set(desain.map((r) => r.kode_desain))] };
    if (p.aksi === 'desain') {
      const contoh = data.find((r) => kodeDari(r) === p.kode) || data[0];
      return { ok: true, desain: ambil(p.kode), contoh };
    }
    const r = data.find((r) => cocok(r, p.id));
    if (!r) return { ok: false, pesan: 'Nomor sertifikat tidak ditemukan.' };
    return { ok: true, peserta: r, desain: ambil(kodeDari(r)) };
  }

  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ''); }
  function cocok(r, id) {
    const q = norm(id);
    if (!q || q === '-') return false;
    const a = norm(r[C.KOLOM_NOMOR]), b = norm(r['Nomor sertif lengkap']);
    if (a === '-' || !a) return false;
    if (!r[C.KOLOM_NAMA] || r[C.KOLOM_NAMA] === '-') return false;
    if (q === a || q === b) return true;
    return /^\d+$/.test(q) && /^\d+$/.test(a) && Number(q) === Number(a);
  }

  /* ---------- Teks ---------- */
  function isiTeks(tpl, data) {
    return String(tpl || '')
      .replace(/\{([^}]+)\}/g, (_, k) => (data[k.trim()] ?? ''))
      .replace(/\s+/g, ' ')
      .trim();
  }
  const ya = (v) => /^(ya|y|yes|true|1)$/i.test(String(v || '').trim());
  const angka = (v, d) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? d : n; };

  /* ---------- Font Google ---------- */
  const fontDimuat = new Set();
  async function muatFont(desain) {
    const fonts = [...new Set(desain.filter((e) => e.elemen === 'teks' && e.font).map((e) => e.font.trim()))];
    const baru = fonts.filter((f) => !fontDimuat.has(f));
    if (baru.length) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?' + baru.map((f) => 'family=' + encodeURIComponent(f) + ':wght@400;700').join('&') + '&display=swap';
      document.head.appendChild(link);
      baru.forEach((f) => fontDimuat.add(f));
      await new Promise((r) => { link.onload = r; link.onerror = r; setTimeout(r, 3000); });
    }
    const tunggu = fonts.flatMap((f) => [document.fonts.load('400 40px "' + f + '"'), document.fonts.load('700 40px "' + f + '"')]);
    await Promise.race([Promise.allSettled(tunggu), new Promise((r) => setTimeout(r, 3000))]);
  }

  /* ---------- Gambar ---------- */
  const cacheGambar = {};
  function muatGambar(src) {
    if (!cacheGambar[src]) {
      cacheGambar[src] = (async () => {
        let url = src;
        // Gambar desain yang diunggah lewat halaman admin disimpan di Google Drive: "drive:ID"
        if (/^drive:/i.test(src)) {
          const r = await api({ aksi: 'gambar', id: src.slice(6) });
          if (!r.ok) throw new Error(r.pesan || 'Gambar desain tidak bisa diambil');
          url = r.dataUrl;
        }
        return new Promise((ok, gagal) => {
          const img = new Image();
          if (/^https?:/i.test(url)) img.crossOrigin = 'anonymous';
          img.onload = () => ok(img);
          img.onerror = () => gagal(new Error('Gambar desain tidak ditemukan: ' + src));
          img.src = url;
        });
      })();
      cacheGambar[src].catch(() => delete cacheGambar[src]);
    }
    return cacheGambar[src];
  }

  /* ---------- API admin (POST, wajib password) ---------- */
  async function admin(aksi, password, data) {
    if (!C.APPS_SCRIPT_URL) throw new Error('APPS_SCRIPT_URL di config.js belum diisi');
    // text/plain agar tidak ada preflight CORS ke Apps Script
    const res = await fetch(C.APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(Object.assign({ aksi, password }, data || {})) });
    if (!res.ok) throw new Error('Server tidak merespons (' + res.status + ')');
    return res.json();
  }

  function linkVerifikasi(data) {
    const base = new URL('./', location.href).href;
    return base + '?id=' + encodeURIComponent(data[C.KOLOM_QR || C.KOLOM_NOMOR] || data[C.KOLOM_NOMOR] || '');
  }

  function gambarQR(ctx, teks, cx, cy, size) {
    const qr = new QRCode(-1, QRErrorCorrectLevel.M);
    qr.addData(teks);
    qr.make();
    const n = qr.getModuleCount(), tepi = 2, sel = size / (n + tepi * 2);
    const x0 = cx - size / 2, y0 = cy - size / 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x0, y0, size, size);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(Math.floor(x0 + (c + tepi) * sel), Math.floor(y0 + (r + tepi) * sel), Math.ceil(sel), Math.ceil(sel));
    }
    return { x: x0, y: y0, w: size, h: size };
  }

  function bungkus(ctx, teks, maxW) {
    const kata = teks.split(' '), baris = [];
    let cur = '';
    for (const k of kata) {
      const coba = cur ? cur + ' ' + k : k;
      if (cur && ctx.measureText(coba).width > maxW) { baris.push(cur); cur = k; } else cur = coba;
    }
    if (cur) baris.push(cur);
    return baris;
  }

  function gambarTeks(ctx, e, data, W, H, skala) {
    let teks = isiTeks(e.isi, data);
    if (ya(e.kapital)) teks = teks.toUpperCase();
    if (!teks) return null;
    const font = (e.font || 'Lora').trim();
    const tebal = ya(e.tebal) ? '700' : '400';
    const rata = (e.rata || 'tengah').toLowerCase();
    const maxW = (angka(e.lebar, 80) / 100) * W;
    const maksBaris = angka(e.baris, 0);
    let size = angka(e.ukuran, 20) * skala;
    let lines;
    for (let i = 0; i < 40; i++) {
      ctx.font = tebal + ' ' + size + 'px "' + font + '", Georgia, serif';
      lines = bungkus(ctx, teks, maxW);
      if (!maksBaris || lines.length <= maksBaris) break;
      size *= 0.95; // kecilkan otomatis bila nama terlalu panjang
    }
    const lh = size * 1.25;
    const cx = (angka(e.x, 50) / 100) * W, cy = (angka(e.y, 50) / 100) * H;
    ctx.fillStyle = e.warna || '#000000';
    ctx.textBaseline = 'middle';
    ctx.textAlign = rata === 'kiri' ? 'left' : rata === 'kanan' ? 'right' : 'center';
    const y0 = cy - (lines.length * lh) / 2 + lh / 2;
    lines.forEach((l, i) => ctx.fillText(l, cx, y0 + i * lh));
    const lebarNyata = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const bx = rata === 'kiri' ? cx : rata === 'kanan' ? cx - lebarNyata : cx - lebarNyata / 2;
    return { x: bx, y: cy - (lines.length * lh) / 2, w: lebarNyata, h: lines.length * lh };
  }

  /* Gambar sertifikat. Mengembalikan kotak tiap elemen (untuk halaman atur posisi). */
  async function render(canvas, desain, data, opsi = {}) {
    const latar = desain.find((e) => e.elemen === 'latar');
    const src = opsi.latar || (latar && latar.isi);
    if (!src) throw new Error('Desain belum punya baris "latar" (gambar background).');
    const [img] = await Promise.all([muatGambar(src), muatFont(desain)]);
    const W = img.naturalWidth, H = img.naturalHeight, skala = W / LEBAR_CANVA;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    const kotak = [];
    desain.forEach((e, i) => {
      let k = null;
      if (e.elemen === 'teks') k = gambarTeks(ctx, e, data, W, H, skala);
      else if (e.elemen === 'qr') k = gambarQR(ctx, linkVerifikasi(data), angka(e.x, 50) / 100 * W, angka(e.y, 85) / 100 * H, angka(e.ukuran, 90) * skala);
      if (k) kotak.push({ i, ...k });
    });
    return { W, H, kotak };
  }

  /* ---------- Unduh ---------- */
  function namaFile(data, ext) {
    const n = (data[C.KOLOM_NAMA] || 'sertifikat').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
    return 'Sertifikat_' + (data[C.KOLOM_NOMOR] || '') + '_' + n + '.' + ext;
  }
  function simpan(blob, nama) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nama;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function pdfBytes(canvas, data) {
    const { PDFDocument } = PDFLib;
    const doc = await PDFDocument.create();
    doc.setTitle('Sertifikat - ' + (data[C.KOLOM_NAMA] || ''));
    doc.setSubject(linkVerifikasi(data));
    const jpg = await doc.embedJpg(canvas.toDataURL('image/jpeg', 0.92));
    // Lebar A4 landscape (842pt), tinggi mengikuti rasio gambar
    const w = canvas.width >= canvas.height ? 841.89 : 595.28;
    const h = w * canvas.height / canvas.width;
    doc.addPage([w, h]).drawImage(jpg, { x: 0, y: 0, width: w, height: h });
    return doc.save();
  }
  async function unduhPDF(canvas, data) {
    simpan(new Blob([await pdfBytes(canvas, data)], { type: 'application/pdf' }), namaFile(data, 'pdf'));
  }
  function unduhPNG(canvas, data) {
    canvas.toBlob((b) => simpan(b, namaFile(data, 'png')), 'image/png');
  }

  window.SERT = {
    KOLOM_DESAIN, api, admin, render, unduhPDF, unduhPNG, pdfBytes, isiTeks, linkVerifikasi,
    ambilSertifikat: (id) => api({ id }),
    daftarDesain: () => api({ aksi: 'daftar_desain' }),
    ambilDesain: (kode) => api({ aksi: 'desain', kode }),
  };
})();
