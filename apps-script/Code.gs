/**
 * SEHATIN — Backend Google Apps Script
 * ------------------------------------------------------------
 * Cara pakai:
 * 1. Buka spreadsheet SEHATIN → Extensions → Apps Script.
 * 2. Hapus isi Code.gs bawaan, paste seluruh file ini, Save.
 * 3. Pilih fungsi `setupSheets` → Run (izinkan akses). Ini membuat
 *    semua tab + header + data contoh (profesional, jadwal, artikel, komunitas).
 * 4. Deploy → New deployment → type: Web app
 *      Execute as: Me
 *      Who has access: Anyone
 *    Copy URL yang berakhiran /exec → tempel di config.js (API_URL).
 * 5. Kalau Code.gs diubah, Deploy → Manage deployments → Edit → Version: New version
 *    (URL tetap sama).
 */

const SCHEMA = {
  Users:          ['user_id', 'nama', 'alamat', 'created_at', 'updated_at'],
  Mood:           ['id', 'user_id', 'tanggal', 'waktu', 'mood', 'skor', 'created_at'],
  Jurnal:         ['id', 'user_id', 'tanggal', 'kategori', 'judul', 'isi', 'created_at'],
  Profesional:    ['id', 'nama', 'peran', 'topik', 'harga', 'lokasi_offline', 'aktif'],
  Jadwal:         ['id', 'profesional_id', 'tanggal', 'jam_mulai', 'jam_selesai', 'mode', 'status'],
  Booking:        ['id', 'user_id', 'profesional_id', 'jadwal_id', 'mode', 'tanggal', 'jam', 'biaya', 'status', 'created_at'],
  Pesanan_Obat:   ['id', 'user_id', 'profesional_id', 'paket', 'alamat', 'total', 'status', 'eta',
                   'waktu_dikonfirmasi', 'waktu_disiapkan', 'waktu_diantar', 'waktu_sampai', 'waktu_diterima', 'created_at'],
  Laporan_Alamat: ['id', 'pesanan_id', 'user_id', 'kendala', 'status', 'created_at'],
  Aktivitas:      ['id', 'user_id', 'tipe', 'judul', 'keterangan', 'ref', 'created_at'],
  Artikel:        ['id', 'kategori', 'judul', 'durasi', 'ringkasan', 'kutipan', 'isi', 'unggulan'],
  Komunitas:      ['id', 'nama', 'deskripsi', 'jadwal', 'link_wa', 'aturan', 'aktif']
};

// Tab konten (dibaca semua user) vs tab data user (difilter per user_id)
const CONTENT_SHEETS = ['Profesional', 'Jadwal', 'Artikel', 'Komunitas'];
const USER_SHEETS = ['Mood', 'Jurnal', 'Booking', 'Pesanan_Obat', 'Laporan_Alamat', 'Aktivitas'];
// Tab yang boleh ditulis dari web
const APPENDABLE = ['Mood', 'Jurnal', 'Booking', 'Pesanan_Obat', 'Laporan_Alamat', 'Aktivitas'];
const UPDATABLE = { Pesanan_Obat: 'id', Jadwal: 'id', Users: 'user_id' };

/* ======================= HTTP ======================= */

function doGet(e) {
  try {
    const p = e.parameter || {};
    if (p.action === 'bootstrap') return json_(bootstrap_(p.user_id || ''));
    if (p.action === 'ping') return json_({ ok: true, time: new Date().toISOString() });
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const { action, sheet, row, id, patch } = body;

    if (action === 'append') {
      if (APPENDABLE.indexOf(sheet) < 0) throw new Error('Sheet tidak diizinkan: ' + sheet);
      appendRow_(sheet, row);
      return json_({ ok: true });
    }
    if (action === 'update') {
      const key = UPDATABLE[sheet];
      if (!key) throw new Error('Sheet tidak bisa diupdate: ' + sheet);
      const found = updateRow_(sheet, key, id, patch);
      if (!found && sheet === 'Users') appendRow_('Users', Object.assign({ user_id: id }, patch));
      return json_({ ok: true });
    }
    throw new Error('Unknown action');
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ======================= DATA ======================= */

function bootstrap_(userId) {
  const out = { ok: true, data: {} };
  CONTENT_SHEETS.forEach(function (s) { out.data[s] = readSheet_(s); });
  if (userId) {
    USER_SHEETS.forEach(function (s) {
      out.data[s] = readSheet_(s).filter(function (r) { return r.user_id === userId; });
    });
    out.data.user = readSheet_('Users').filter(function (r) { return r.user_id === userId; })[0] || null;
  }
  return out;
}

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, SCHEMA[name].length).setValues([SCHEMA[name]]);
  }
  return sh;
}

function readSheet_(name) {
  const sh = sheet_(name);
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const head = values[0].map(String);
  const tz = Session.getScriptTimeZone();
  return values.slice(1)
    .filter(function (r) { return r.join('') !== ''; })
    .map(function (r) {
      const o = {};
      head.forEach(function (h, i) {
        let v = r[i];
        if (v instanceof Date) {
          // Jam saja (Sheets menyimpan jam sebagai tanggal 1899-12-30)
          v = v.getFullYear() < 1900 ? Utilities.formatDate(v, tz, 'HH:mm') : Utilities.formatDate(v, tz, 'yyyy-MM-dd');
        }
        o[h] = v === null || v === undefined ? '' : String(v);
      });
      return o;
    });
}

function appendRow_(name, row) {
  const sh = sheet_(name);
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const line = head.map(function (h) { return row[h] === undefined ? '' : String(row[h]); });
  const r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, line.length).setNumberFormat('@').setValues([line]);
}

function updateRow_(name, key, id, patch) {
  const sh = sheet_(name);
  const values = sh.getDataRange().getValues();
  const head = values[0];
  const k = head.indexOf(key);
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][k]) === String(id)) {
      Object.keys(patch).forEach(function (f) {
        const c = head.indexOf(f);
        if (c >= 0) sh.getRange(i + 1, c + 1).setNumberFormat('@').setValue(String(patch[f]));
      });
      return true;
    }
  }
  return false;
}

/* ======================= SETUP ======================= */

/** Jalankan sekali: membuat tab, header, dan data contoh. Aman dijalankan ulang (tidak menduplikasi). */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SCHEMA).forEach(function (name) {
    const sh = sheet_(name);
    const cols = SCHEMA[name].length;
    sh.getRange(1, 1, 1, cols).setValues([SCHEMA[name]])
      .setFontWeight('bold').setBackground('#1F5BD8').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), cols).setNumberFormat('@');
  });

  if (readSheet_('Profesional').length === 0) seedRows_('Profesional', SEED_PROFESIONAL);
  if (readSheet_('Artikel').length === 0) seedRows_('Artikel', SEED_ARTIKEL);
  if (readSheet_('Komunitas').length === 0) seedRows_('Komunitas', SEED_KOMUNITAS);
  if (readSheet_('Jadwal').length === 0) seedRows_('Jadwal', buildJadwal_(14));

  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet 1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  SpreadsheetApp.flush();
}

/** Tambah slot jadwal 14 hari ke depan (bisa dijadikan trigger mingguan). */
function tambahJadwal14Hari() {
  const existing = readSheet_('Jadwal').map(function (r) { return r.id; });
  const rows = buildJadwal_(14).filter(function (r) { return existing.indexOf(r.id) < 0; });
  if (rows.length) seedRows_('Jadwal', rows);
}

function seedRows_(name, rows) {
  rows.forEach(function (r) { appendRow_(name, r); });
}

function buildJadwal_(days) {
  const tz = Session.getScriptTimeZone();
  const slots = [['10:00', '10:50'], ['13:00', '13:50'], ['19:00', '19:50']];
  const rows = [];
  SEED_PROFESIONAL.forEach(function (p) {
    for (let d = 1; d <= days; d++) {
      const dt = new Date(); dt.setDate(dt.getDate() + d);
      if (dt.getDay() === 0) continue; // Minggu libur
      const tgl = Utilities.formatDate(dt, tz, 'yyyy-MM-dd');
      slots.forEach(function (s) {
        rows.push({
          id: 'J-' + p.id + '-' + tgl.replace(/-/g, '') + '-' + s[0].replace(':', ''),
          profesional_id: p.id, tanggal: tgl, jam_mulai: s[0], jam_selesai: s[1],
          mode: s[0] === '19:00' ? 'online' : 'online,offline', status: 'tersedia'
        });
      });
    }
  });
  return rows;
}

const SEED_PROFESIONAL = [
  { id: 'P01', nama: 'Nadia Putri, M.Psi.', peran: 'Psikolog klinis', topik: 'Stres · relasi · pengembangan diri', harga: '180000', lokasi_offline: 'Klinik Sehatin, Jakarta Selatan', aktif: 'TRUE' },
  { id: 'P02', nama: 'dr. Arga Pratama, Sp.KJ', peran: 'Psikiater', topik: 'Kecemasan · evaluasi medis', harga: '250000', lokasi_offline: 'Klinik Sehatin, Jakarta Selatan', aktif: 'TRUE' }
];

const SEED_ARTIKEL = [
  {
    id: 'A01', kategori: 'Perawatan diri', judul: 'Tidak apa-apa untuk beristirahat.', durasi: '4',
    ringkasan: 'Kenali sinyal tubuh dan beri dirimu jeda.',
    kutipan: 'Beristirahat bukan berarti menyerah. Itu cara kita kembali merawat diri.',
    isi: '## Dengarkan sinyal tubuhmu\nSulit fokus, cepat lelah, atau lebih mudah kesal bisa menjadi pengingat untuk mengambil jeda. Cobalah berhenti sejenak tanpa menyalahkan diri.\n\n## Mulai dari langkah sederhana\n1. Jauhkan layar selama beberapa menit.\n2. Tarik napas perlahan, sesuai kenyamananmu.\n3. Minum air dan regangkan tubuh.\n4. Hubungi orang yang kamu percaya.',
    unggulan: 'TRUE'
  },
  {
    id: 'A02', kategori: 'Edukasi', judul: 'Mengenali emosi sehari-hari', durasi: '5',
    ringkasan: 'Memberi nama pada perasaan membantu kita meresponsnya dengan lebih tenang.',
    kutipan: 'Perasaan yang dikenali lebih mudah untuk dirawat.',
    isi: '## Kenapa perlu mengenali emosi?\nSaat kita bisa menyebut apa yang dirasakan — sedih, cemas, kecewa, lega — kita punya ruang untuk memilih respons, bukan sekadar bereaksi.\n\n## Latihan kecil hari ini\n1. Berhenti sejenak dan tanyakan: apa yang sedang aku rasakan?\n2. Cari satu kata yang paling pas.\n3. Perhatikan di bagian tubuh mana perasaan itu terasa.\n4. Catat di jurnal harianmu.',
    unggulan: 'FALSE'
  },
  {
    id: 'A03', kategori: 'Relasi', judul: 'Menjaga batas yang sehat', durasi: '6',
    ringkasan: 'Batas bukan tembok — batas adalah cara menjaga relasi tetap sehat.',
    kutipan: 'Berkata tidak pada satu hal berarti berkata ya pada dirimu.',
    isi: '## Apa itu batas yang sehat?\nBatas adalah aturan pribadi tentang apa yang nyaman dan tidak nyaman bagimu. Batas membantu orang lain memahami cara memperlakukanmu.\n\n## Mulai menetapkan batas\n1. Kenali situasi yang membuatmu lelah atau tidak nyaman.\n2. Sampaikan dengan kalimat "aku", misalnya "Aku butuh waktu istirahat malam ini."\n3. Konsisten, walau terasa canggung di awal.\n4. Hargai juga batas orang lain.',
    unggulan: 'FALSE'
  }
];

const SEED_KOMUNITAS = [
  { id: 'K01', nama: 'Jeda untuk diri', deskripsi: 'Mengelola stres & rutinitas', jadwal: 'Selasa · 19.00 WIB', link_wa: '', aturan: 'Jaga kerahasiaan cerita anggota.|Dengarkan tanpa menghakimi.|Jangan membagikan saran obat.|Hormati batas dan kenyamanan bersama.', aktif: 'TRUE' },
  { id: 'K02', nama: 'Bertumbuh bersama', deskripsi: 'Berbagi pengalaman dan saling mendukung', jadwal: 'Sabtu · 10.00 WIB', link_wa: '', aturan: 'Jaga kerahasiaan cerita anggota.|Dengarkan tanpa menghakimi.|Jangan membagikan saran obat.|Hormati batas dan kenyamanan bersama.', aktif: 'TRUE' }
];
