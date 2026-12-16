/* SEHATIN — Mental Wellness web app
 * SPA vanilla JS (hash router). Data: Google Sheets via Apps Script (config.js → API_URL).
 * Tanpa API_URL → mode demo (localStorage).
 */
(function () {
  'use strict';

  const CFG = window.SEHATIN_CONFIG || {};
  const API = (CFG.API_URL || '').trim();
  const LS_USER = 'sehatin_user';
  const LS_DATA = 'sehatin_data_v1';

  /* =================== Helpers =================== */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p) => p + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = (d = new Date()) => `${pad(d.getHours())}.${pad(d.getMinutes())}`;
  const parseYmd = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtLong = (d) => d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtShort = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtDM = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const nowIso = () => new Date().toISOString();
  const jam = (s) => String(s || '').replace(':', '.');
  const firstName = (n) => String(n || '').trim().split(/\s+/)[0] || 'Kamu';
  const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  const MOODS = [
    { k: 'Senang', e: '😊', s: 5 },
    { k: 'Tenang', e: '😌', s: 4 },
    { k: 'Biasa', e: '😐', s: 3 },
    { k: 'Sedih', e: '😔', s: 2 },
    { k: 'Cemas', e: '😟', s: 1 }
  ];
  const moodBy = (k) => MOODS.find((m) => m.k === k) || MOODS[2];

  /* =================== Icons =================== */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    seno: '<path d="M4 4h16v12H9l-5 4z"/><path d="M9 8.5h.01M15 8.5h.01"/><path d="M9 11.5c1.6 1.2 4.4 1.2 6 0"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
    notebook: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    hospital: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 7v6M9 10h6"/><path d="M10 21v-4h4v4"/>',
    pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z"/><path d="m8.5 8.5 7 7"/>',
    book: '<path d="M2 5h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
    lotus: '<path d="M12 20c-4 0-8-2-8-6 3 0 6 1 8 4 2-3 5-4 8-4 0 4-4 6-8 6z"/><path d="M12 17.5c-2-2-3-5-1-8.5.3-.6.7-1.2 1-1.6.3.4.7 1 1 1.6 2 3.5 1 6.5-1 8.5z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .6 3.5 2.3 3.5 5.2"/>',
    heart: '<path d="M12 20s-8-4.5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.5 12 20 12 20z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    lockr: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.5"/><path d="M4 4v4.5h4.5"/><rect x="9.5" y="11" width="5" height="4.5" rx="1"/><path d="M10.5 11V9.8a1.5 1.5 0 0 1 3 0V11"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    clip: '<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.3-2.3L15.5 7.3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ticks: '<path d="m2 13 4 4 8-9"/><path d="m10 16 1 1 8-9"/>',
    leaf: '<path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z"/><path d="M5 19 13 11"/>',
    a11y: '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5V14m0 0-3 6.5M12 14l3 6.5"/>',
    ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-2.5 4-3.2 6-.5 1.6-1.5 3-3.3 3A2.5 2.5 0 0 1 8 15.5"/><path d="M10 9a2 2 0 0 1 4 0c0 1.3-1.2 1.6-1.5 2.6"/>',
    hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5V4a1.5 1.5 0 0 1 3 0v7m0-5.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4l-2-3.5a1.4 1.4 0 0 1 2.3-1.6L8 13"/>',
    brain: '<path d="M9.5 4A2.5 2.5 0 0 0 7 6.5 3 3 0 0 0 4.5 10a3 3 0 0 0 .5 5.5A3 3 0 0 0 9.5 20V4zM14.5 4A2.5 2.5 0 0 1 17 6.5a3 3 0 0 1 2.5 3.5 3 3 0 0 1-.5 5.5 3 3 0 0 1-4.5 4.5V4z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* =================== Seed (mode demo) =================== */
  function seedJadwal(pros, days = 14) {
    const ON = [['09:00', '09:30'], ['10:00', '10:30'], ['13:00', '13:30'], ['15:00', '15:30'], ['19:00', '19:30'], ['20:00', '20:30']];
    const OFF = [['10:00', '10:50'], ['13:00', '13:50'], ['16:00', '16:50']];
    const rows = [];
    pros.forEach((p) => {
      for (let d = 1; d <= days; d++) {
        const dt = new Date(); dt.setDate(dt.getDate() + d);
        if (dt.getDay() === 0) continue;
        const t = ymd(dt);
        [['online', ON], ['offline', OFF]].forEach(([m, slots]) => {
          if (!String(p.layanan || 'online').includes(m)) return;
          slots.forEach((sl) => rows.push({
            id: `J-${p.id}-${t.replace(/-/g, '')}-${sl[0].replace(':', '')}${m === 'offline' ? 'F' : ''}`, profesional_id: p.id, tanggal: t,
            jam_mulai: sl[0], jam_selesai: sl[1], mode: m, status: 'tersedia'
          }));
        });
      }
    });
    return rows;
  }
  const LINK_KOMUNITAS = 'https://chat.whatsapp.com/KiEBFtuvmkJJajF50bPNbi'; // grup WhatsApp komunitas (dipakai kalau kolom link_wa kosong)
  const RULES = 'Jaga kerahasiaan cerita anggota.|Dengarkan tanpa menghakimi.|Jangan membagikan saran obat.|Hormati batas dan kenyamanan bersama.';
  function seedContent() {
    // Data dokter DUMMY (fiktif) — sama dengan seed di Code.gs, tanpa kolom akun
    const Profesional = [
      { id: 'P01', nama: 'Nadia Putri, M.Psi.', peran: 'Psikolog klinis', topik: 'Stres · relasi · pengembangan diri', harga: '25000', lokasi_offline: '', aktif: 'TRUE', layanan: 'online', klinik: 'Sehatin Online', alamat_klinik: '', kota: '', lat: '', lng: '', pengalaman: '6', str: 'SIPP-DUMMY-0001', bio: 'Berpengalaman mendampingi dewasa muda menghadapi stres kerja, kecemasan sosial, dan masalah relasi dengan pendekatan CBT.' },
      { id: 'P02', nama: 'dr. Arga Pratama, Sp.KJ', peran: 'Psikiater', topik: 'Kecemasan · gangguan tidur · evaluasi medis', harga: '25000', lokasi_offline: '', aktif: 'TRUE', layanan: 'online', klinik: 'Sehatin Online', alamat_klinik: '', kota: '', lat: '', lng: '', pengalaman: '9', str: 'STR-DUMMY-0002', bio: 'Psikiater dengan fokus gangguan kecemasan, depresi, dan gangguan tidur. Dapat memberikan resep obat bila diperlukan.' },
      { id: 'P03', nama: 'dr. Rizky Hidayat, Sp.KJ', peran: 'Psikiater', topik: 'Depresi · bipolar · evaluasi medis', harga: '180000', lokasi_offline: 'Klinik Sehatin BSD', aktif: 'TRUE', layanan: 'offline', klinik: 'Klinik Sehatin BSD', alamat_klinik: 'Jl. Pahlawan Seribu, BSD City, Serpong', kota: 'Tangerang Selatan', lat: '-6.3016', lng: '106.6527', pengalaman: '11', str: 'STR-DUMMY-0003', bio: 'Psikiater dewasa dengan pengalaman menangani depresi, gangguan bipolar, dan gangguan cemas menyeluruh.' },
      { id: 'P04', nama: 'Laras Wulandari, M.Psi., Psikolog', peran: 'Psikolog klinis', topik: 'Kecemasan · trauma · keluarga', harga: '180000', lokasi_offline: 'Sehatin Care Bintaro', aktif: 'TRUE', layanan: 'offline', klinik: 'Sehatin Care Bintaro', alamat_klinik: 'Bintaro Jaya Sektor 9, Pondok Aren', kota: 'Tangerang Selatan', lat: '-6.2735', lng: '106.7176', pengalaman: '7', str: 'SIPP-DUMMY-0004', bio: 'Psikolog klinis yang mendampingi klien dengan kecemasan, pengalaman traumatis, dan dinamika keluarga.' },
      { id: 'P05', nama: 'dr. Dimas Saputra, Sp.KJ', peran: 'Psikiater', topik: 'Gangguan tidur · kecemasan', harga: '180000', lokasi_offline: 'Klinik Sehatin Pamulang', aktif: 'TRUE', layanan: 'offline', klinik: 'Klinik Sehatin Pamulang', alamat_klinik: 'Jl. Siliwangi, Pamulang', kota: 'Tangerang Selatan', lat: '-6.3424', lng: '106.7380', pengalaman: '8', str: 'STR-DUMMY-0005', bio: 'Fokus pada gangguan tidur, serangan panik, dan kecemasan yang berkaitan dengan pekerjaan.' },
      { id: 'P06', nama: 'Sekar Ayuningtyas, M.Psi., Psikolog', peran: 'Psikolog klinis', topik: 'Remaja · akademik · self-esteem', harga: '180000', lokasi_offline: 'Sehatin Care Ciputat', aktif: 'TRUE', layanan: 'offline', klinik: 'Sehatin Care Ciputat', alamat_klinik: 'Jl. Ir. H. Juanda, Ciputat', kota: 'Tangerang Selatan', lat: '-6.3110', lng: '106.7560', pengalaman: '5', str: 'SIPP-DUMMY-0006', bio: 'Mendampingi remaja dan mahasiswa dalam tekanan akademik, kepercayaan diri, dan penyesuaian diri.' },
      { id: 'P07', nama: 'dr. Fadli Ramadhan, Sp.KJ', peran: 'Psikiater', topik: 'Adiksi · depresi · evaluasi medis', harga: '180000', lokasi_offline: 'Klinik Sehatin Cikokol', aktif: 'TRUE', layanan: 'offline', klinik: 'Klinik Sehatin Cikokol', alamat_klinik: 'Jl. Jend. Sudirman, Cikokol', kota: 'Kota Tangerang', lat: '-6.1950', lng: '106.6330', pengalaman: '12', str: 'STR-DUMMY-0007', bio: 'Berpengalaman di layanan kesehatan jiwa rumah sakit, termasuk penanganan adiksi dan depresi berat.' },
      { id: 'P08', nama: 'Maya Kusuma, M.Psi., Psikolog', peran: 'Psikolog klinis', topik: 'Pasangan · pernikahan · relasi', harga: '180000', lokasi_offline: 'Sehatin Care Gading Serpong', aktif: 'TRUE', layanan: 'offline', klinik: 'Sehatin Care Gading Serpong', alamat_klinik: 'Jl. Boulevard Gading Serpong, Kelapa Dua', kota: 'Kabupaten Tangerang', lat: '-6.2400', lng: '106.6290', pengalaman: '9', str: 'SIPP-DUMMY-0008', bio: 'Konseling individu dan pasangan, terutama komunikasi dalam relasi dan persiapan pernikahan.' },
      { id: 'P09', nama: 'dr. Hana Prameswari, Sp.KJ', peran: 'Psikiater', topik: 'Kesehatan jiwa perempuan · pascapersalinan', harga: '180000', lokasi_offline: 'Klinik Sehatin Karawaci', aktif: 'TRUE', layanan: 'offline', klinik: 'Klinik Sehatin Karawaci', alamat_klinik: 'Jl. Imam Bonjol, Karawaci', kota: 'Kota Tangerang', lat: '-6.2240', lng: '106.6080', pengalaman: '10', str: 'STR-DUMMY-0009', bio: 'Menangani kesehatan jiwa perempuan, termasuk depresi pascapersalinan dan perubahan suasana hati.' },
      { id: 'P10', nama: 'Andre Wijaya, M.Psi., Psikolog', peran: 'Psikolog klinis', topik: 'Burnout · karier · stres kerja', harga: '180000', lokasi_offline: 'Sehatin Care Alam Sutera', aktif: 'TRUE', layanan: 'offline', klinik: 'Sehatin Care Alam Sutera', alamat_klinik: 'Jl. Alam Sutera Boulevard, Serpong Utara', kota: 'Tangerang Selatan', lat: '-6.2240', lng: '106.6540', pengalaman: '6', str: 'SIPP-DUMMY-0010', bio: 'Membantu profesional muda mengelola burnout, kebingungan karier, dan stres di tempat kerja.' }
    ];
    return {
      Profesional,
      Jadwal: seedJadwal(Profesional),
      Artikel: [
        { id: 'A01', kategori: 'Perawatan diri', judul: 'Tidak apa-apa untuk beristirahat.', durasi: '4', ringkasan: 'Kenali sinyal tubuh dan beri dirimu jeda.', kutipan: 'Beristirahat bukan berarti menyerah. Itu cara kita kembali merawat diri.', isi: '## Dengarkan sinyal tubuhmu\nSulit fokus, cepat lelah, atau lebih mudah kesal bisa menjadi pengingat untuk mengambil jeda. Cobalah berhenti sejenak tanpa menyalahkan diri.\n\n## Mulai dari langkah sederhana\n1. Jauhkan layar selama beberapa menit.\n2. Tarik napas perlahan, sesuai kenyamananmu.\n3. Minum air dan regangkan tubuh.\n4. Hubungi orang yang kamu percaya.', unggulan: 'TRUE' },
        { id: 'A02', kategori: 'Edukasi', judul: 'Mengenali emosi sehari-hari', durasi: '5', ringkasan: 'Memberi nama pada perasaan membantu kita meresponsnya dengan lebih tenang.', kutipan: 'Perasaan yang dikenali lebih mudah untuk dirawat.', isi: '## Kenapa perlu mengenali emosi?\nSaat kita bisa menyebut apa yang dirasakan — sedih, cemas, kecewa, lega — kita punya ruang untuk memilih respons, bukan sekadar bereaksi.\n\n## Latihan kecil hari ini\n1. Berhenti sejenak dan tanyakan: apa yang sedang aku rasakan?\n2. Cari satu kata yang paling pas.\n3. Perhatikan di bagian tubuh mana perasaan itu terasa.\n4. Catat di jurnal harianmu.', unggulan: 'FALSE' },
        { id: 'A03', kategori: 'Relasi', judul: 'Menjaga batas yang sehat', durasi: '6', ringkasan: 'Batas bukan tembok — batas adalah cara menjaga relasi tetap sehat.', kutipan: 'Berkata tidak pada satu hal berarti berkata ya pada dirimu.', isi: '## Apa itu batas yang sehat?\nBatas adalah aturan pribadi tentang apa yang nyaman dan tidak nyaman bagimu. Batas membantu orang lain memahami cara memperlakukanmu.\n\n## Mulai menetapkan batas\n1. Kenali situasi yang membuatmu lelah atau tidak nyaman.\n2. Sampaikan dengan kalimat "aku", misalnya "Aku butuh waktu istirahat malam ini."\n3. Konsisten, walau terasa canggung di awal.\n4. Hargai juga batas orang lain.', unggulan: 'FALSE' }
      ],
      Komunitas: [
        { id: 'K01', nama: 'Jeda untuk diri', deskripsi: 'Mengelola stres & rutinitas', jadwal: 'Selasa · 19.00 WIB', link_wa: LINK_KOMUNITAS, aturan: RULES, aktif: 'TRUE' },
        { id: 'K02', nama: 'Bertumbuh bersama', deskripsi: 'Berbagi pengalaman dan saling mendukung', jadwal: 'Sabtu · 10.00 WIB', link_wa: LINK_KOMUNITAS, aturan: RULES, aktif: 'TRUE' }
      ]
    };
  }
  const EMPTY_USER_DATA = () => ({ Mood: [], Jurnal: [], Booking: [], Pesanan_Obat: [], Laporan_Alamat: [], Aktivitas: [], Chat: [] });

  /* =================== Store =================== */
  const S = {
    user: null,
    data: Object.assign(seedContent(), EMPTY_USER_DATA()),
    online: !!API,
    loaded: false,
    chat: null,
    ui: {}
  };

  // Sesi: "Ingat saya" → localStorage (tetap masuk), selain itu sessionStorage (hilang saat browser ditutup)
  const store = () => (S.remember ? localStorage : sessionStorage);
  function persist() {
    if (!S.user) return;
    const strip = (k, v) => (k === '_pending' ? undefined : k === 'lampiran_data' && String(v).length > 400000 ? undefined : v);
    try { store().setItem(LS_DATA, JSON.stringify(S.data, strip)); } catch (e) { /* abaikan */ }
    try { store().setItem(LS_USER, JSON.stringify({ user: S.user, token: S.token, remember: S.remember })); } catch (e) { /* abaikan */ }
  }
  function restore() {
    let st = null;
    for (const s of [sessionStorage, localStorage]) {
      try { const x = JSON.parse(s.getItem(LS_USER) || 'null'); if (x && x.user && x.token) { st = s; S.user = x.user; S.token = x.token; S.remember = !!x.remember; break; } } catch (e) { /* abaikan */ }
    }
    if (!st) { try { localStorage.removeItem(LS_USER); localStorage.removeItem(LS_DATA); } catch (e) { /* data versi lama */ } return; }
    try {
      const d = JSON.parse(st.getItem(LS_DATA) || 'null');
      if (d && d.Profesional) {
        S.data = Object.assign(seedContent(), EMPTY_USER_DATA(), d);
        if (!API) { // mode demo: perpanjang jadwal kalau sudah lewat
          const future = S.data.Jadwal.filter((j) => j.tanggal > ymd());
          if (future.length < 10) S.data.Jadwal = S.data.Jadwal.concat(seedJadwal(S.data.Profesional).filter((n) => !S.data.Jadwal.some((o) => o.id === n.id)));
        }
      }
    } catch (e) { /* abaikan */ }
  }

  // Tambahkan kredensial pasien otomatis (kecuali permintaan dokter yang pakai PIN)
  const withAuth = (o) => (o.dok_token || !S.user || !S.token ? o : Object.assign({ user_id: S.user.user_id, token: S.token }, o));
  function checkAuth(j) {
    if (!j.ok && j.error === 'AUTH_DOKTER') { try { sessionStorage.removeItem('sehatin_dokter'); localStorage.removeItem('sehatin_dokter'); } catch (e) { /* abaikan */ } toast('Sesi dokter berakhir, silakan masuk lagi.'); go('#/dokter'); }
    if (!j.ok && j.error === 'AUTH') { toast('Sesi berakhir, silakan masuk lagi.'); logout(true); }
    if (!j.ok) throw new Error(j.error || 'Gagal');
    return j;
  }
  async function apiGet(params) {
    const url = API + '?' + new URLSearchParams(withAuth(params)).toString();
    const r = await fetch(url, { method: 'GET', redirect: 'follow' });
    return checkAuth(await r.json());
  }
  async function apiPost(body) {
    if (!API) return { ok: true };
    const r = await fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(withAuth(body)) });
    return checkAuth(await r.json());
  }

  async function bootstrap() {
    if (!API || !S.user) { S.loaded = true; return; }
    try {
      const j = await apiGet({ action: 'bootstrap' });
      const d = j.data || {};
      ['Profesional', 'Jadwal', 'Artikel', 'Komunitas'].forEach((k) => { if (Array.isArray(d[k]) && d[k].length) S.data[k] = d[k]; });
      Object.keys(EMPTY_USER_DATA()).forEach((k) => { if (Array.isArray(d[k])) S.data[k] = d[k]; });
      if (d.user) S.user = Object.assign({}, S.user, d.user);
      S.online = true;
      persist();
    } catch (e) {
      S.online = false;
      if (S.user) toast('Tidak terhubung ke server. Menampilkan data tersimpan di perangkat.');
    }
    S.loaded = true;
  }

  // Tulis baris baru: update lokal dulu (cepat), lalu kirim ke Sheets
  function add(sheet, row) {
    S.data[sheet] = S.data[sheet] || [];
    S.data[sheet].push(row);
    persist();
    apiPost({ action: 'append', sheet, row }).catch(() => toast('Gagal sinkron ke server — data tetap tersimpan di perangkat.'));
    return row;
  }
  function patch(sheet, id, fields, key = 'id') {
    const row = (S.data[sheet] || []).find((r) => r[key] === id);
    if (row) Object.assign(row, fields);
    persist();
    apiPost({ action: 'update', sheet, id, patch: fields }).catch(() => toast('Gagal sinkron ke server — data tetap tersimpan di perangkat.'));
    return row;
  }
  function logActivity(tipe, judul, keterangan, ref = '') {
    add('Aktivitas', { id: uid('ACT'), user_id: S.user.user_id, tipe, judul, keterangan, ref, created_at: nowIso() });
  }

  /* =================== UI shell =================== */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    if (typeof A11Y !== 'undefined' && A11Y.suara) speak(msg);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }
  function go(h) { location.hash = h; }
  function back(fallback = '#/') { if (history.length > 1 && S.ui.navCount > 1) history.back(); else go(fallback); }

  function topbar(opts) {
    const el = $('#topbar');
    el.style.display = '';
    if (opts === 'home') {
      el.className = 'topbar home';
      el.innerHTML = `<a href="#/" class="brand"><img src="assets/icon.png" alt="">Sehatin</a>
        <a href="#/profil" class="avatar" aria-label="Profil">${esc(initials(S.user && S.user.nama))}</a>`;
      return;
    }
    if (opts === 'none') { el.className = 'topbar'; el.innerHTML = ''; el.style.display = 'none'; return; }
    el.style.display = '';
    el.className = 'topbar';
    const { title, action = 'bell', fallback = '#/' } = opts;
    el.innerHTML = `<button class="back" aria-label="Kembali">${ic('back')}</button><h1>${esc(title)}</h1>
      ${action === 'bell' ? `<a class="act" href="#/riwayat" aria-label="Notifikasi">${ic('bell')}</a>` : action === 'shield' ? `<span class="act" title="Pendamping AI, bukan pengganti profesional">${ic('shield')}</span>` : ''}`;
    $('.back', el).onclick = () => back(fallback);
  }

  function tabbar(active) {
    const el = $('#tabbar');
    if (active === 'none') { el.style.display = 'none'; return; }
    el.style.display = '';
    const t = (k, href, icon, label) => `<a href="${href}" class="${active === k ? 'on' : ''}">${ic(icon)}<span>${label}</span></a>`;
    el.setAttribute('aria-label', 'Menu utama');
    el.innerHTML = t('home', '#/', 'home', 'Beranda') + t('riwayat', '#/riwayat', 'history', 'Riwayat') +
      `<a href="#/seno" class="seno"><span class="fab">${ic('seno')}</span><span>Seno</span></a>` +
      t('insight', '#/insight', 'chart', 'Insight') + t('profil', '#/profil', 'user', 'Profil');
  }

  function render(html) {
    const v = $('#view');
    v.innerHTML = `<div class="fade-in">${html}</div>`;
    window.scrollTo(0, 0);
    return v;
  }

  /* =================== Data queries =================== */
  const pros = () => S.data.Profesional.filter((p) => String(p.aktif).toUpperCase() !== 'FALSE');
  const proBy = (id) => S.data.Profesional.find((p) => p.id === id);
  const isPsikiater = (p) => p && /psikiater|sp\.?kj/i.test(p.peran + ' ' + p.nama);
  const byNewest = (a, b) => String(b.created_at).localeCompare(String(a.created_at));
  const myRows = (sheet) => (S.data[sheet] || []).filter((r) => !S.user || r.user_id === S.user.user_id);

  function dailyMood() { // mood terakhir per tanggal
    const m = {};
    myRows('Mood').slice().sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).forEach((r) => { m[r.tanggal] = r; });
    return m;
  }

  /* =================== Views =================== */
  const FEATURES = [
    ['smile', 'Mood\nCheck-in', '#/mood'],
    ['notebook', 'Jurnal\nHarian', '#/jurnal'],
    ['video', 'Konsul\nOnline', '#/konsul/online'],
    ['hospital', 'Konsul\nOffline', '#/konsul/offline'],
    ['pill', 'Pesan\nObat', '#/obat'],
    ['book', 'Edukasi', '#/edukasi'],
    ['lotus', 'Meditasi', '#/meditasi'],
    ['users', 'Komunitas', '#/komunitas'],
    ['seno', 'Seno AI', '#/seno']
  ];
  const featureGrid = (cls = '') => `<div class="features ${cls}">${FEATURES.map(([i, l, h]) =>
    `<a class="feature" href="${h}"><span class="icon-bubble">${ic(i)}</span>${l}</a>`).join('')}</div>`;

  const V = {};

  /* ---------- Akun: Masuk / Daftar / Lupa & reset kata sandi ---------- */
  const LS_ACC = 'sehatin_accounts_demo';
  async function sha(s) {
    if (window.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    return s;
  }
  // Mode demo (tanpa API): akun disimpan di browser
  const demoAcc = () => { try { return JSON.parse(localStorage.getItem(LS_ACC) || '{}'); } catch (e) { return {}; } };
  async function authCall(action, payload) {
    if (API) { const j = await apiPost(Object.assign({ action }, payload)); return j.data || {}; }
    const acc = demoAcc(); const email = String(payload.email || '').trim().toLowerCase();
    if (action === 'register') {
      if (acc[email]) throw new Error('Email sudah terdaftar. Silakan masuk.');
      const user = { user_id: uid('U'), nama: payload.nama, email, telepon: payload.telepon, alamat: '', created_at: nowIso() };
      acc[email] = { user, hash: await sha(email + payload.password) };
      localStorage.setItem(LS_ACC, JSON.stringify(acc));
      return { user, token: 'demo' };
    }
    if (action === 'login') {
      const a = acc[email];
      if (!a || a.hash !== await sha(email + payload.password)) throw new Error('Email atau kata sandi salah.');
      return { user: a.user, token: 'demo' };
    }
    if (action === 'forgot') return {};
    if (action === 'logout') return {};
    throw new Error('Reset kata sandi butuh koneksi server (isi API_URL).');
  }

  function startSession(user, token, remember) {
    S.user = user; S.token = token; S.remember = !!remember;
    S.data = Object.assign(seedContent(), EMPTY_USER_DATA());
    S.chat = null;
    persist();
  }

  const authShell = (inner) => `<div class="auth"><i class="blob b1"></i><i class="blob b2"></i><span class="deco heart">${ic('heart')}</span><span class="deco leaf">${ic('leaf')}</span>
    <div class="auth-brand"><img src="assets/logo.png" alt="Sehatin"><p>Pahami, Rawat, Pulih.</p></div>${inner}</div>`;
  const inField = (icon, name, label, type, ph, extra = '') => `<label class="f2"><span>${label}</span><div class="in2">${ic(icon)}<input name="${name}" type="${type}" placeholder="${ph}" ${extra}>${type === 'password' ? `<button type="button" class="eye" aria-label="Tampilkan kata sandi">${ic('eyeoff')}</button>` : ''}</div></label>`;
  function wireEyes(v) {
    v.querySelectorAll('.eye').forEach((b) => (b.onclick = () => {
      const i = b.parentElement.querySelector('input'); const show = i.type === 'password';
      i.type = show ? 'text' : 'password'; b.innerHTML = ic(show ? 'eye' : 'eyeoff');
    }));
  }
  const busyBtn = (btn, on, txt) => { btn.disabled = on; if (txt) btn.textContent = txt; };

  V.masuk = function () {
    topbar('none'); tabbar('none');
    const remembered = (() => { try { return localStorage.getItem('sehatin_last_email') || ''; } catch (e) { return ''; } })();
    const v = render(authShell(`${a11yBanner()}<form class="auth-card" id="f" novalidate>
        <h1>Selamat Datang Kembali!</h1><p class="auth-sub">Temukan ruang aman untuk memahami dan merawat kesehatan mentalmu.</p>
        ${inField('mail', 'email', 'Alamat Email', 'email', 'Masukkan email kamu', `autocomplete="email" required value="${esc(remembered)}"`)}
        ${inField('lock', 'password', 'Kata Sandi', 'password', 'Masukkan kata sandi', 'autocomplete="current-password" required')}
        <div class="row between auth-row"><label class="chk"><input type="checkbox" name="ingat" ${remembered ? 'checked' : ''}> Ingat saya</label><button type="button" class="link sm" id="lupa">Lupa kata sandi?</button></div>
        <button class="btn pill" id="go">Masuk</button>
      </form>
      <p class="auth-alt">Belum punya akun? <a href="#/daftar">Daftar sekarang</a></p>
      ${API ? '' : '<p class="small center">Mode demo — akun tersimpan di browser ini saja.</p>'}`));
    wireEyes(v); wireBanner(v);
    $('#lupa', v).onclick = () => lupaSheet($('input[name=email]', v).value);
    $('#f', v).onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const email = String(f.get('email') || '').trim(), password = String(f.get('password') || '');
      if (!email || !password) return toast('Isi email dan kata sandi dulu, ya.');
      const btn = $('#go', v); busyBtn(btn, true, 'Memproses…');
      try {
        const d = await authCall('login', { email, password });
        const ingat = !!f.get('ingat');
        try { ingat ? localStorage.setItem('sehatin_last_email', email) : localStorage.removeItem('sehatin_last_email'); } catch (er) { /* abaikan */ }
        startSession(d.user, d.token, ingat);
        await bootstrap();
        toast(`Halo lagi, ${firstName(S.user.nama)}!`);
        go('#/');
      } catch (err) { busyBtn(btn, false, 'Masuk'); toast(err.message || 'Gagal masuk.'); }
    };
  };

  function lupaSheet(prefill) {
    const s = openSheet(`<form id="lf"><h3>Lupa kata sandi?</h3><p class="small" style="font-size:13.5px">Masukkan email akunmu untuk menerima tautan pengaturan ulang kata sandi.</p>
      <label class="f2"><span>Alamat Email</span><div class="in2"><input name="email" type="email" required value="${esc(prefill || '')}" placeholder="nama@email.com"></div></label>
      <button class="btn pill" id="kirim">Kirim tautan reset</button><button type="button" class="btn link-btn" data-close>Kembali ke masuk</button></form>`);
    $('#lf', s.el).onsubmit = async (e) => {
      e.preventDefault();
      const email = String(new FormData(e.target).get('email') || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('Format email tidak valid.');
      busyBtn($('#kirim', s.el), true, 'Mengirim…');
      try { await authCall('forgot', { email, origin: location.origin + location.pathname.replace(/index\.html$/, '') }); } catch (err) { /* tetap tampilkan pesan yang sama */ }
      $('.sheet', s.el).innerHTML = `<h3>Periksa emailmu</h3><p class="small" style="font-size:13.5px;margin-bottom:20px">Tautan pengaturan ulang kata sandi telah dikirim ke email akunmu (jika terdaftar). Periksa juga folder spam.${API ? '' : '<br><br><b>Mode demo:</b> email tidak benar-benar dikirim.'}</p><button class="btn pill" data-close>Kembali ke masuk</button>`;
    };
  }

  V.daftar = function () {
    topbar('none'); tabbar('none');
    const v = render(authShell(`<form class="auth-card" id="f" novalidate>
        <h1>Buat Akun Baru</h1><p class="auth-sub">Mulai perjalananmu menuju kesehatan mental yang lebih baik bersama Sehatin.</p>
        ${inField('user', 'nama', 'Nama Lengkap', 'text', 'Masukkan nama lengkap kamu', 'autocomplete="name" maxlength="60"')}
        ${inField('mail', 'email', 'Email', 'email', 'Masukkan alamat email kamu', 'autocomplete="email"')}
        ${inField('phone', 'telepon', 'Nomor Telepon', 'tel', 'Masukkan nomor telepon aktif', 'autocomplete="tel" inputmode="tel"')}
        ${inField('lock', 'password', 'Kata Sandi', 'password', 'Buat kata sandi (min. 8 karakter)', 'autocomplete="new-password"')}
        ${inField('lockr', 'password2', 'Konfirmasi Kata Sandi', 'password', 'Masukkan kembali kata sandi', 'autocomplete="new-password"')}
        <label class="chk top"><input type="checkbox" name="setuju"> <span>Saya menyetujui <a href="#/daftar" id="sk">Syarat &amp; Ketentuan</a> dan <a href="#/daftar" id="kp">Kebijakan Privasi</a></span></label>
        <button class="btn pill" id="go">Daftar Sekarang</button>
      </form>
      <p class="auth-alt">Sudah punya akun? <a href="#/masuk">Masuk</a></p>`));
    wireEyes(v);
    const legal = (e) => { e.preventDefault(); openSheet(`<h3>Syarat &amp; Kebijakan Privasi</h3><div class="small" style="font-size:13px;line-height:1.6">
      <p>• Sehatin adalah layanan pendamping kesehatan mental dan <b>bukan</b> layanan gawat darurat. Dalam keadaan darurat hubungi ${esc(CFG.NOMOR_DARURAT || '112')}.</p>
      <p>• Data mood, jurnal, dan percakapan konsultasi hanya digunakan untuk layananmu dan hanya dapat diakses olehmu serta profesional yang menanganimu.</p>
      <p>• Jangan membagikan kata sandi akunmu kepada orang lain.</p><p>• Kamu dapat meminta penghapusan akun dan data kepada admin Sehatin.</p></div>
      <button class="btn pill mt" data-close>Mengerti</button>`); };
    $('#sk', v).onclick = legal; $('#kp', v).onclick = legal;
    $('#f', v).onsubmit = async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      const err = !f.nama || f.nama.trim().length < 2 ? 'Nama lengkap wajib diisi.'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) ? 'Format email tidak valid.'
        : !/^[0-9+\s-]{9,16}$/.test(f.telepon.trim()) ? 'Nomor telepon tidak valid.'
        : f.password.length < 8 ? 'Kata sandi minimal 8 karakter.'
        : f.password !== f.password2 ? 'Konfirmasi kata sandi tidak sama.'
        : !f.setuju ? 'Setujui Syarat & Ketentuan dulu, ya.' : '';
      if (err) return toast(err);
      const btn = $('#go', v); busyBtn(btn, true, 'Membuat akun…');
      try {
        const d = await authCall('register', { nama: f.nama.trim(), email: f.email.trim(), telepon: f.telepon.trim(), password: f.password });
        startSession(d.user, d.token, true);
        try { localStorage.setItem('sehatin_last_email', f.email.trim()); } catch (er) { /* abaikan */ }
        await bootstrap();
        toast(`Selamat datang, ${firstName(S.user.nama)}! 💙`);
        go('#/');
      } catch (er) { busyBtn(btn, false, 'Daftar Sekarang'); toast(er.message || 'Gagal mendaftar.'); }
    };
  };

  V.reset = function (token) {
    topbar('none'); tabbar('none');
    const v = render(authShell(`<form class="auth-card" id="f" novalidate>
        <h1>Atur Kata Sandi Baru</h1><p class="auth-sub">Buat kata sandi baru untuk akun Sehatin kamu.</p>
        ${inField('lock', 'password', 'Kata Sandi Baru', 'password', 'Minimal 8 karakter', 'autocomplete="new-password"')}
        ${inField('lockr', 'password2', 'Konfirmasi Kata Sandi', 'password', 'Masukkan kembali kata sandi', 'autocomplete="new-password"')}
        <button class="btn pill" id="go">Simpan kata sandi</button></form>
      <p class="auth-alt"><a href="#/masuk">Kembali ke masuk</a></p>`));
    wireEyes(v);
    $('#f', v).onsubmit = async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      if (f.password.length < 8) return toast('Kata sandi minimal 8 karakter.');
      if (f.password !== f.password2) return toast('Konfirmasi kata sandi tidak sama.');
      const btn = $('#go', v); busyBtn(btn, true, 'Menyimpan…');
      try { await authCall('reset', { token_reset: token, password: f.password }); toast('Kata sandi diperbarui. Silakan masuk.'); go('#/masuk'); }
      catch (er) { busyBtn(btn, false, 'Simpan kata sandi'); toast(er.message || 'Gagal menyimpan.'); }
    };
  };

  async function logout(silent) {
    const u = S.user, t = S.token;
    if (u && API && t) apiPost({ action: 'logout', user_id: u.user_id, token: t }).catch(() => {});
    [localStorage, sessionStorage].forEach((st) => { try { st.removeItem(LS_USER); st.removeItem(LS_DATA); } catch (e) { /* abaikan */ } });
    S.user = null; S.token = null; S.chat = null; S.data = Object.assign(seedContent(), EMPTY_USER_DATA());
    if (!silent) toast('Kamu sudah keluar.');
    go('#/masuk');
  }

  V.home = function () {
    topbar('home'); tabbar('home');
    const today = new Date();
    const todayMood = dailyMood()[ymd()];
    render(`
      <div class="date-cap">${esc(fmtLong(today))}</div>
      <h1 class="h-xl" style="margin-bottom:6px">Halo, ${esc(firstName(S.user.nama))}! 👋</h1>
      <p class="sub">Semoga harimu menyenangkan &amp; damai.</p>
      <section class="card blue hero">
        <div class="eyebrow">Refleksi harian</div>
        <h2>${todayMood ? 'Terima kasih sudah check-in hari ini' : 'Bagaimana kabarmu hari ini?'}</h2>
        <p>${todayMood ? `Perasaanmu tadi: <b>${esc(todayMood.mood)}</b> ${moodBy(todayMood.mood).e}. Mau perbarui?` : 'Catat perasaanmu sekarang untuk refleksi diri yang lebih baik.'}</p>
        <div class="mood-mini">${MOODS.map((m) => `<a href="#/mood/${m.k}"><span class="e">${m.e}</span>${m.k}</a>`).join('')}</div>
        <a class="btn white" href="#/mood">Yuk, cek suasana hatimu hari ini →</a>
      </section>
      <div class="row between" style="margin:30px 0 18px"><h2 class="h-md" style="margin:0">Fitur untuk Kamu</h2><a class="link" style="font-size:13px" href="#/fitur">Lihat Semua ›</a></div>
      ${featureGrid()}
    `);
  };

  V.fitur = function () {
    topbar('home'); tabbar('home');
    render(`<h1 class="h-xl">Satu ruang, banyak cara untuk merawat diri.</h1>
      <p class="sub">Pilih dukungan yang kamu butuhkan hari ini.</p>
      ${featureGrid('roomy')}
      <div class="card soft mt-l" style="font-size:14px;line-height:1.6">Mulai dari langkah yang paling nyaman.<br>Tidak perlu terburu-buru.</div>`);
  };

  V.mood = function (pre) {
    topbar({ title: 'Mood check-in' }); tabbar('home');
    let sel = MOODS.some((m) => m.k === pre) ? pre : 'Tenang';
    const v = render(`<h1 class="h-xl">Ruang kecil untuk mendengarkan dirimu.</h1>
      <p class="sub">Tidak ada perasaan yang salah. Pilih yang paling menggambarkan harimu sekarang.</p>
      <div class="mood-pick" role="radiogroup">${MOODS.map((m) => `<button type="button" role="radio" data-k="${m.k}"><span class="e">${m.e}</span>${m.k}</button>`).join('')}</div>
      <div class="mood-name" id="mn"></div><div class="small">Perasaanmu saat ini</div>
      <h3 style="margin:30px 0 12px;font-size:17px">Semua perasaanmu valid.</h3>
      <p class="sub" id="mt"></p>
      <button class="btn mt-l" id="save">Simpan refleksi →</button>
      <div class="note mt">${ic('shield')}<div>Catatan perasaanmu bersifat pribadi.<br>Hanya kamu yang bisa melihatnya.</div></div>`);
    const TXT = {
      Senang: 'Nikmati momen baik ini. Apa yang membuatmu merasa senang? Mencatatnya bisa jadi pengingat di hari yang berat.',
      Tenang: 'Ambil jeda, dengarkan tubuhmu, dan beri ruang untuk perasaan yang hadir hari ini.',
      Biasa: 'Hari yang biasa juga berarti. Ambil jeda, dengarkan tubuhmu, dan beri ruang untuk perasaan yang hadir hari ini.',
      Sedih: 'Tidak apa-apa merasa sedih. Pelan-pelan saja — kamu boleh beristirahat dan bercerita pada orang yang kamu percaya.',
      Cemas: 'Rasa cemas itu wajar. Coba tarik napas perlahan; kalau terasa berat, latihan napas atau bicara dengan profesional bisa membantu.'
    };
    const paint = () => {
      v.querySelectorAll('.mood-pick button').forEach((b) => { const on = b.dataset.k === sel; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      $('#mn', v).textContent = sel; $('#mt', v).textContent = TXT[sel];
    };
    v.querySelectorAll('.mood-pick button').forEach((b) => (b.onclick = () => { sel = b.dataset.k; paint(); }));
    paint();
    $('#save', v).onclick = () => {
      const d = new Date();
      const row = add('Mood', { id: uid('M'), user_id: S.user.user_id, tanggal: ymd(d), waktu: hm(d), mood: sel, skor: moodBy(sel).s, created_at: nowIso() });
      logActivity('mood', 'Mood check-in', sel, row.id);
      go('#/refleksi/' + row.id);
    };
  };

  V.refleksi = function (id) {
    topbar({ title: 'Refleksi tersimpan', fallback: '#/' }); tabbar('home');
    const r = myRows('Mood').find((m) => m.id === id) || myRows('Mood').sort(byNewest)[0];
    if (!r) return go('#/mood');
    const low = r.mood === 'Sedih' || r.mood === 'Cemas';
    render(`<div class="check-circle">${ic('check')}</div>
      <h1 class="h-lg center">Terima kasih sudah menyapa dirimu.</h1>
      <p class="sub center">Refleksi hari ini sudah tersimpan.<br>Pelan-pelan, kamu sedang bertumbuh.</p>
      <div class="card row between mt-l"><div><div class="eyebrow muted">Perasaan hari ini</div><div style="font-size:24px;font-weight:700;color:var(--primary)">${esc(r.mood)} ${moodBy(r.mood).e}</div></div>
      <div class="small">${esc(fmtShort(parseYmd(r.tanggal)))}</div></div>
      <div class="mt-l"><a class="btn" href="#/insight">Lihat perkembangan mood</a><a class="btn ghost" href="#/jurnal">Lanjut menulis jurnal</a>
      ${low ? '<a class="btn ghost" href="#/napas">Coba latihan napas</a>' : ''}</div>
      <p class="small center mt-l">Kamu tidak harus menjalani semuanya sendirian.</p>`);
  };

  const PROMPTS = ['Apa satu hal kecil yang membuatmu tersenyum hari ini?', 'Apa yang sedang paling banyak kamu pikirkan?', 'Hal apa yang ingin kamu lepaskan hari ini?', 'Siapa yang membuatmu merasa didukung belakangan ini?', 'Apa satu hal baik yang kamu lakukan untuk dirimu hari ini?'];
  V.jurnal = function () {
    topbar({ title: 'Jurnal harian' }); tabbar('home');
    const prompt = PROMPTS[new Date().getDate() % PROMPTS.length];
    const list = myRows('Jurnal').sort(byNewest);
    const v = render(`<h1 class="h-xl" style="margin-bottom:4px">Ceritakan, tanpa dihakimi.</h1>
      <div class="small" style="margin-bottom:20px">${esc(fmtLong(new Date()))}</div>
      <div class="note" style="margin-bottom:16px">${ic('notebook')}<div style="font-size:14px;font-weight:500">${esc(prompt)}</div></div>
      <form id="f" class="card">
        <label class="field"><span>KATEGORI</span><select class="input" name="kategori"><option>Hal yang aku syukuri</option><option>Yang sedang kupikirkan</option><option>Pelajaran hari ini</option><option>Catatan bebas</option></select></label>
        <label class="field"><span>JUDUL</span><input class="input" name="judul" maxlength="80" placeholder="cth. Belajar memberi jeda"></label>
        <label class="field" style="margin:0"><span>CERITAMU</span><textarea class="textarea" name="isi" required placeholder="Tulis apa saja yang ingin kamu ceritakan..."></textarea></label>
      </form>
      <button class="btn mt" id="save">Simpan jurnal</button>
      <p class="small center mt-s">Jurnalmu pribadi dan aman.</p>
      <h2 class="h-md">Jurnal pribadiku</h2>
      <div class="stack" id="list">${list.length ? list.map((j) => `<div class="card journal-entry"><div class="eyebrow">${esc(j.kategori)}</div><h3>${esc(j.judul || 'Tanpa judul')}</h3><p>${esc(j.isi)}</p><div class="meta">${esc(fmtLong(parseYmd(j.tanggal)))}</div></div>`).join('') : '<div class="empty">Belum ada jurnal. Tulisan pertamamu akan muncul di sini.</div>'}</div>`);
    $('#save', v).onclick = () => {
      const f = new FormData($('#f', v));
      const isi = String(f.get('isi') || '').trim();
      if (!isi) { toast('Tulis dulu ceritamu, ya.'); return; }
      const row = add('Jurnal', { id: uid('JR'), user_id: S.user.user_id, tanggal: ymd(), kategori: f.get('kategori'), judul: String(f.get('judul') || '').trim(), isi, created_at: nowIso() });
      logActivity('jurnal', 'Jurnal harian', row.judul || row.kategori, row.id);
      toast('Jurnal tersimpan 💙');
      V.jurnal();
    };
  };

  V.obat = function () {
    topbar({ title: 'Konfirmasi pesanan' }); tabbar('home');
    const bookings = myRows('Booking').sort(byNewest).filter((b) => b.status === 'Terjadwal' && isPsikiater(proBy(b.profesional_id)));
    if (!bookings.length) {
      render(`<h1 class="h-lg">Obat dari dokter, langsung ke rumahmu.</h1>
        <p class="sub">Pemesanan obat hanya tersedia setelah kamu berkonsultasi dengan psikiater. Instruksi obat diteruskan langsung oleh dokter — kamu tidak perlu mengunggah resep.</p>
        <div class="note">${ic('shield')}<div>Jangan mengonsumsi obat penenang atau antidepresan tanpa arahan dokter.</div></div>
        <a class="btn mt-l" href="#/konsul/online">Cari jadwal psikiater</a>`);
      return;
    }
    const doc = proBy(bookings[0].profesional_id);
    const pending = myRows('Pesanan_Obat').find((o) => o.status === 'Menunggu pembayaran' && new Date(o.bayar_batas) > new Date());
    const v = render(`<h1 class="h-lg">Obat dari dokter, langsung ke rumahmu.</h1>
      <p class="sub">Resep dari psikiatermu sudah siap. Instruksi obat diteruskan langsung oleh dokter — kamu tidak perlu mengunggah resep.</p>
      ${pending ? `<a class="note warn" href="#/bayar-obat/${esc(pending.id)}" style="margin-bottom:12px">${ic('clock')}<div><b>Ada pesanan obat yang belum dibayar.</b><br>Lanjutkan pembayaran pesanan #${esc(pending.id)} →</div></a>` : ''}
      <div class="card soft"><div class="eyebrow">Resep dari</div><div style="font-size:17px;font-weight:600">${esc(doc.nama)}</div><div class="small" style="color:var(--primary)">${esc(doc.peran)} · tindak lanjut konsultasi</div></div>
      <div class="card mt-s row" style="align-items:flex-start"><span class="icon-bubble">${ic('pill')}</span><div class="grow"><div class="eyebrow muted">Paket perawatan</div><h3>Obat sesuai resep dokter</h3><div class="small">Isi resep dikelola tim medis dan tidak ditampilkan demi privasi.</div></div></div>
      <div class="card mt-s addr"><div class="eyebrow">Alamat pengiriman</div>
        <label class="field" style="margin:8px 0 0"><span class="sr-only">Alamat pengiriman</span><textarea class="textarea" id="alamat" style="min-height:90px" placeholder="Nama penerima · alamat lengkap · kode pos">${esc(S.user.alamat || '')}</textarea></label></div>
      <div class="sum-card mt-s"><div class="eyebrow">Rincian harga</div>
        <div class="kv2"><span>Harga obat (sesuai resep)</span><b>${rupiah(HARGA_OBAT)}</b></div>
        <div class="kv2"><span>Biaya pengiriman</span><b>${rupiah(ONGKIR_OBAT)}</b></div>
        <div class="kv2 total"><span>Total bayar</span><b>${rupiah(HARGA_OBAT + ONGKIR_OBAT)}</b></div></div>
      <p class="small mt-s">Bayar lewat QRIS atau Virtual Account. Obat disiapkan apotek setelah pembayaran terverifikasi.</p>
      <button class="btn mt" id="ok">Lanjut ke pembayaran →</button>`);
    $('#ok', v).onclick = async () => {
      const alamat = $('#alamat', v).value.trim();
      if (alamat.length < 10) { toast('Isi alamat pengiriman dengan lengkap, ya.'); return; }
      if (alamat !== S.user.alamat) { S.user.alamat = alamat; persist(); patch('Users', S.user.user_id, { alamat, updated_at: nowIso() }, 'user_id'); }
      const btn = $('#ok', v); btn.disabled = true; btn.textContent = 'Memproses…';
      let row = { id: 'SHT-' + Date.now().toString().slice(-6), user_id: S.user.user_id, profesional_id: doc.id, alamat, created_at: nowIso() };
      try {
        if (API) row = (await apiPost({ action: 'append', sheet: 'Pesanan_Obat', row })).data;
        else Object.assign(row, { paket: 'Obat sesuai resep dokter', harga_obat: String(HARGA_OBAT), ongkir: String(ONGKIR_OBAT), total: String(HARGA_OBAT + ONGKIR_OBAT),
          status: 'Menunggu pembayaran', bayar_batas: new Date(Date.now() + BATAS_BAYAR_MENIT * 60e3).toISOString(), eta: '',
          waktu_dikonfirmasi: '', waktu_disiapkan: '', waktu_diantar: '', waktu_sampai: '', waktu_diterima: '' });
      } catch (err) { btn.disabled = false; btn.textContent = 'Lanjut ke pembayaran →'; toast(err.message || 'Gagal membuat pesanan.'); return; }
      S.data.Pesanan_Obat.push(row); persist();
      logActivity('obat', 'Pesanan obat', 'Pesanan #' + row.id + ' · menunggu pembayaran', row.id);
      go('#/bayar-obat/' + row.id);
    };
  };

  /* ---------- Pembayaran pesanan obat ---------- */
  V.bayarObat = function (id) {
    const o = myRows('Pesanan_Obat').find((x) => x.id === id);
    if (!o) { toast('Pesanan tidak ditemukan.'); return go('#/riwayat'); }
    if (o.status === 'Menunggu pembayaran' && o.bayar_batas && new Date(o.bayar_batas) < new Date()) { o.status = 'Kedaluwarsa'; persist(); }
    if (['Menunggu pembayaran', 'Kedaluwarsa', 'Dibatalkan'].indexOf(o.status) < 0) return go('#/lacak/' + id);
    const doc = proBy(o.profesional_id) || { nama: 'Dokter', peran: '' };
    topbar({ title: 'Pembayaran obat', fallback: '#/riwayat' }); tabbar('home');
    const ringkas = `<div class="card soft"><div class="eyebrow">Pesanan obat · #${esc(o.id)}</div><div style="font-size:16px;font-weight:600">Obat sesuai resep dokter</div><div class="small" style="color:var(--primary)">Resep dari ${esc(doc.nama)}</div></div>
      <div class="mt-s">${addrCard(o, 'Dikirim ke')}</div>
      <div class="sum-card mt-s"><div class="kv2"><span>Harga obat</span><b>${rupiah(o.harga_obat || HARGA_OBAT)}</b></div><div class="kv2"><span>Biaya pengiriman</span><b>${rupiah(o.ongkir || ONGKIR_OBAT)}</b></div>
        <div class="kv2 total"><span>Total bayar</span><b>${rupiah(o.total)}</b></div></div>`;
    if (o.status !== 'Menunggu pembayaran') {
      render(`<div class="paid-banner fail">${ic('clock')}<div><b>${o.status === 'Kedaluwarsa' ? 'Waktu pembayaran habis' : 'Pesanan dibatalkan'}</b><span>Pesanan obat ini tidak diproses.</span></div></div>${ringkas}<a class="btn mt" href="#/obat">Buat pesanan obat lagi</a>`);
      return;
    }
    const v = render(ringkas + payHTML('Batalkan pesanan obat'));
    mountPay(v, {
      id: o.id, amount: o.total, batas: o.bayar_batas,
      successText: 'Apotek mulai menyiapkan obatmu.', nextLabel: 'Lacak pengiriman', next: () => go('#/lacak/' + o.id), reload: () => V.bayarObat(id),
      cancelText: 'Pesanan obat ini tidak akan diproses.',
      onExpired: () => { o.status = 'Kedaluwarsa'; persist(); toast('Waktu pembayaran habis.'); V.bayarObat(id); },
      submit: async ({ file, dataUrl, hash, metode }) => {
        if (API) return (await apiPost({ action: 'buktiObat', pesanan_id: o.id, tipe: file.type, data: dataUrl.split(',')[1], hash, metode })).data;
        if (new Date(o.bayar_batas) < new Date()) throw new Error('Waktu pembayaran habis. Silakan buat pesanan obat lagi.');
        const eta = new Date(Date.now() + 2 * 3600e3);
        return { status: 'Dikonfirmasi', waktu_dikonfirmasi: hm(), eta: `${hm(eta)}–${hm(new Date(eta.getTime() + 1800e3))} WIB`, metode_bayar: metode, bukti_hash: hash, dibayar_at: nowIso() };
      },
      onPaid: (patchRow, metode) => { Object.assign(o, patchRow); persist(); logActivity('obat', 'Pembayaran obat berhasil', `Pesanan #${o.id} · ${rupiah(o.total)} · ${metode}`, o.id); },
      cancel: async () => { if (API) await apiPost({ action: 'batalObat', pesanan_id: o.id }); o.status = 'Dibatalkan'; persist(); }
    });
  };

  const ORDER_STEPS = [
    ['Dikonfirmasi', 'Pesanan dikonfirmasi', 'instruksi diterima dari dokter', 'waktu_dikonfirmasi'],
    ['Disiapkan', 'Obat selesai disiapkan', 'paket diteruskan ke kurir', 'waktu_disiapkan'],
    ['Diantar', 'Sedang diantar', 'kurir menuju alamat tujuan', 'waktu_diantar'],
    ['Sampai', 'Sampai di tujuan', 'menunggu konfirmasi penerimaan', 'waktu_sampai']
  ];
  const orderBy = (id) => myRows('Pesanan_Obat').find((o) => o.id === id);
  const addrCard = (o, label = 'Alamat tujuan') => `<div class="card soft addr"><div class="eyebrow">${label}</div><div class="n">${esc(S.user.nama)}</div><div class="a">${esc(o.alamat)}</div></div>`;

  V.lacak = function (id) {
    const o = orderBy(id); if (!o) return go('#/riwayat');
    if (['Menunggu pembayaran', 'Kedaluwarsa', 'Dibatalkan'].indexOf(o.status) >= 0) return V.bayarObat(id);
    topbar({ title: 'Lacak pengiriman', fallback: '#/riwayat' }); tabbar('home');
    const idx = Math.max(0, ORDER_STEPS.findIndex((s) => s[0] === o.status));
    const done = ['Diterima', 'Salah alamat'].includes(o.status);
    const stepIdx = done ? 3 : idx;
    const v = render(`<div class="eyebrow">Pesanan #${esc(o.id)}</div>
      <h1 class="h-lg">${o.status === 'Diterima' ? 'Obatmu sudah diterima.' : o.status === 'Salah alamat' ? 'Paket sedang ditelusuri.' : o.status === 'Sampai' ? 'Paket ditandai sudah sampai.' : 'Obatmu sedang menuju rumah.'}</h1>
      <div class="card blue"><div class="eyebrow">${o.status === 'Sampai' || done ? 'Status' : 'Estimasi tiba'}</div><div style="font-size:24px;font-weight:700">${o.status === 'Sampai' || done ? esc(o.status) : esc(o.eta)}</div><div class="small" style="color:#fff;opacity:.85">Diantar oleh kurir apotek</div></div>
      <div class="card mt-s"><h3 style="margin-bottom:16px">Status pengiriman</h3><ul class="timeline">${ORDER_STEPS.map((s, i) => `<li class="${i === stepIdx ? 'now' : i > stepIdx ? 'todo' : ''}"><div class="t">${s[1]}</div><div class="s">${o[s[3]] ? esc(o[s[3]]) + ' · ' : ''}${s[2]}</div></li>`).join('')}</ul></div>
      <div class="mt-s">${addrCard(o, 'Tujuan pengiriman')}</div>
      <div class="mt">${o.status === 'Sampai' ? `<a class="btn" href="#/terima/${o.id}">Konfirmasi penerimaan →</a>` :
        done ? `<a class="btn" href="#/riwayat">Kembali ke Riwayat</a>` : `<button class="btn" id="next">Perbarui status (simulasi kurir) →</button>`}</div>
      <p class="small center mt-s">${done ? '' : 'Status asli diperbarui admin/apotek di spreadsheet (kolom <b>status</b>).'}</p>`);
    const nb = $('#next', v);
    if (nb) nb.onclick = () => {
      const n = ORDER_STEPS[Math.min(idx + 1, 3)];
      patch('Pesanan_Obat', o.id, { status: n[0], [n[3]]: hm() });
      V.lacak(id);
    };
  };

  V.terima = function (id) {
    const o = orderBy(id); if (!o) return go('#/riwayat');
    topbar({ title: 'Konfirmasi penerimaan', fallback: '#/lacak/' + id }); tabbar('home');
    const v = render(`<div class="eyebrow">Pesanan #${esc(o.id)}</div>
      <h1 class="h-lg">Paket ditandai sudah sampai.</h1>
      <p class="sub">Pastikan paket benar-benar kamu terima sebelum mengonfirmasi.</p>
      <div class="card blue"><div style="font-size:17px;font-weight:600">Sampai di tujuan${o.waktu_sampai ? ' · ' + esc(o.waktu_sampai) + ' WIB' : ''}</div><div class="small" style="color:#fff;opacity:.85">Status dari kurir apotek</div></div>
      <div class="mt-s">${addrCard(o)}</div>
      <h2 class="h-md">Apakah paket diterima di alamat yang benar?</h2>
      <button class="btn" id="ya">Ya, paket sudah saya terima</button>
      <a class="btn ghost" href="#/lapor/${o.id}">Tidak, paket salah alamat</a>
      <p class="small mt">Jangan konfirmasi jika paket belum kamu terima.</p>`);
    $('#ya', v).onclick = () => {
      patch('Pesanan_Obat', o.id, { status: 'Diterima', waktu_diterima: hm() });
      logActivity('obat', 'Obat diterima', 'Pesanan #' + o.id, o.id);
      go('#/diterima/' + o.id);
    };
  };

  V.diterima = function (id) {
    const o = orderBy(id); if (!o) return go('#/riwayat');
    topbar({ title: 'Pesanan diterima', fallback: '#/riwayat' }); tabbar('home');
    render(`<div class="check-circle">${ic('check')}</div>
      <h1 class="h-lg center">Paket sudah diterima. Perawatanmu berlanjut.</h1>
      <p class="sub center">Terima kasih sudah mengonfirmasi pengiriman ke alamat yang benar.</p>
      ${addrCard(o)}
      <div class="card mt-s"><h3>Ikuti arahan dokter</h3><p class="small" style="font-size:13px">Gunakan obat sesuai petunjuk pada kemasan dan arahan dokter. Jangan mengubah dosis sendiri tanpa berkonsultasi.</p></div>
      <a class="btn mt" href="#/riwayat">Kembali ke Riwayat</a>`);
  };

  V.lapor = function (id) {
    const o = orderBy(id); if (!o) return go('#/riwayat');
    topbar({ title: 'Bantuan pengiriman', action: '', fallback: '#/terima/' + id }); tabbar('home');
    const v = render(`<h1 class="h-lg">Paket bukan di alamatmu?</h1>
      <p class="sub">Laporkan agar tim pengiriman dapat menelusuri paket dan membantu pengantaran.</p>
      ${addrCard(o)}
      <div class="card mt-s"><div class="eyebrow">Kendala pengiriman</div>
        <select class="input mt-s" id="k"><option>Paket ditandai sampai, tetapi belum saya terima di alamat tujuan.</option><option>Paket diterima orang lain / alamat berbeda.</option><option>Lainnya</option></select>
        <textarea class="textarea mt-s" id="ket" style="min-height:80px" placeholder="Keterangan tambahan (opsional)"></textarea></div>
      <div class="card soft mt-s"><h3>Permintaan bantuan</h3><p style="font-size:12.5px">Telusuri lokasi paket dan bantu pengantaran ke alamat tujuan yang tertera di atas.</p></div>
      <button class="btn mt" id="kirim">Kirim laporan salah alamat</button>
      <a class="btn ghost" href="#/terima/${o.id}">Kembali ke konfirmasi</a>`);
    $('#kirim', v).onclick = () => {
      const ket = $('#ket', v).value.trim();
      const row = add('Laporan_Alamat', { id: 'LAP-' + o.id, pesanan_id: o.id, user_id: S.user.user_id, kendala: $('#k', v).value + (ket ? ' — ' + ket : ''), status: 'Menunggu tindak lanjut', created_at: nowIso() });
      patch('Pesanan_Obat', o.id, { status: 'Salah alamat' });
      logActivity('obat', 'Laporan salah alamat', 'Pesanan #' + o.id, o.id);
      go('#/laporan/' + row.id);
    };
  };

  V.laporan = function (id) {
    const l = myRows('Laporan_Alamat').find((r) => r.id === id); if (!l) return go('#/riwayat');
    const o = orderBy(l.pesanan_id) || { alamat: '' };
    topbar({ title: 'Status laporan', action: '', fallback: '#/riwayat' }); tabbar('home');
    render(`<div class="check-circle">${ic('check')}</div>
      <h1 class="h-lg center">Laporan salah alamat sudah tercatat.</h1>
      <p class="small center">#${esc(l.id)}</p>
      <div class="card soft mt-l"><div class="eyebrow">${esc(l.status)}</div><p style="font-size:13.5px;line-height:1.6">Tim pengiriman akan menelusuri paket dan membantu pengantaran ke alamatmu. Pesanan belum ditandai diterima.</p></div>
      <div class="mt-s">${addrCard(o)}</div>
      <a class="btn mt" href="#/lacak/${esc(l.pesanan_id)}">Kembali ke pelacakan</a>`);
  };

  V.edukasi = function () {
    topbar({ title: 'Ruang belajar' }); tabbar('home');
    const arts = S.data.Artikel;
    const feat = arts.find((a) => String(a.unggulan).toUpperCase() === 'TRUE') || arts[0];
    const rest = arts.filter((a) => a !== feat);
    render(`<h1 class="h-xl">Kenali dirimu, sedikit demi sedikit.</h1>
      <p class="sub">Wawasan ringan untuk pikiran yang lebih tenang.</p>
      ${feat ? `<a class="card blue hero" style="display:block" href="#/artikel/${feat.id}"><div class="eyebrow">Bacaan pilihan · ${esc(feat.durasi)} menit</div><h2>${esc(feat.judul)}</h2><p>${esc(feat.ringkasan)}</p><span class="btn white mt">Baca selengkapnya →</span></a>` : ''}
      <h2 class="h-md">Ruang untuk belajar</h2>
      <div class="stack">${rest.map((a) => `<a class="list-item" href="#/artikel/${a.id}"><span class="icon-bubble">${ic(/relasi/i.test(a.kategori) ? 'shield' : 'book')}</span><div class="grow"><div class="t">${esc(a.judul)}</div><div class="s">${esc(String(a.kategori).toUpperCase())} · ${esc(a.durasi)} MENIT</div></div></a>`).join('')}</div>
      <a class="btn ghost mt" href="#/meditasi">Jeda sebentar dengan meditasi</a>`);
  };

  function mini(md) {
    const out = []; let ol = null;
    String(md || '').split('\n').forEach((ln) => {
      const t = ln.trim();
      const m = t.match(/^\d+[.)]\s+(.*)/);
      if (m) { if (!ol) { ol = []; } ol.push(`<li>${esc(m[1])}</li>`); return; }
      if (ol) { out.push(`<ol>${ol.join('')}</ol>`); ol = null; }
      if (!t) return;
      if (t.startsWith('## ')) out.push(`<h3>${esc(t.slice(3))}</h3>`); else out.push(`<p>${esc(t)}</p>`);
    });
    if (ol) out.push(`<ol>${ol.join('')}</ol>`);
    return out.join('');
  }

  V.artikel = function (id) {
    const a = S.data.Artikel.find((x) => x.id === id); if (!a) return go('#/edukasi');
    topbar({ title: 'Ruang baca', fallback: '#/edukasi' }); tabbar('home');
    render(`<div class="eyebrow">${esc(a.kategori)} · ${esc(a.durasi)} menit</div>
      <h1 class="h-xl">${esc(a.judul)}</h1><div class="small">Tim editorial Sehatin</div>
      ${a.kutipan ? `<div class="quote">“${esc(a.kutipan)}”</div>` : ''}
      <div class="prose">${mini(a.isi)}</div>
      <p class="small mt">Jika keluhan menetap dan mengganggu aktivitas, pertimbangkan bantuan tenaga profesional.</p>
      <a class="btn mt" href="#/napas">Coba latihan napas →</a>`);
    if (!S.ui['read_' + id]) { S.ui['read_' + id] = 1; logActivity('edukasi', 'Membaca artikel', a.judul, a.id); }
  };

  /* =================== Musik penenang (dibuat langsung di browser, bebas hak cipta) =================== */
  const TRACKS = [
    { k: 'hujan', e: '🌧️', n: 'Hujan lembut', d: 'Rintik hujan yang menenangkan' },
    { k: 'ombak', e: '🌊', n: 'Ombak pantai', d: 'Debur ombak perlahan' },
    { k: 'pad', e: '🎹', n: 'Ambient tenang', d: 'Akor lembut yang mengalun' },
    { k: 'mangkuk', e: '🔔', n: 'Mangkuk meditasi', d: 'Dentang mangkuk yang bergema' }
  ];
  const Music = { ctx: null, master: null, cur: null, track: null, vol: 0.6, endAt: 0, min: 0, endTimer: null, tick: null };

  function musicCtx() {
    if (!Music.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('Browser ini belum mendukung pemutar musik.');
      Music.ctx = new AC();
      Music.master = Music.ctx.createGain(); Music.master.gain.value = 0;
      Music.master.connect(Music.ctx.destination);
    }
    if (Music.ctx.state === 'suspended') Music.ctx.resume();
    return Music.ctx;
  }
  function noiseBuffer(ctx, type) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else { // pink (Paul Kellet)
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      }
    }
    return buf;
  }
  function loopNoise(ctx, type) { const s = ctx.createBufferSource(); s.buffer = noiseBuffer(ctx, type); s.loop = true; s.start(); return s; }
  const filt = (ctx, type, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };

  // Tiap lagu mengembalikan { stop() }
  const BUILD = {
    hujan(ctx, out) {
      const n = loopNoise(ctx, 'pink'), hp = filt(ctx, 'highpass', 500), lp = filt(ctx, 'lowpass', 7000), g = ctx.createGain(); g.gain.value = 0.55;
      n.connect(hp).connect(lp).connect(g).connect(out);
      const r = loopNoise(ctx, 'brown'), rl = filt(ctx, 'lowpass', 350), rg = ctx.createGain(); rg.gain.value = 0.35;
      r.connect(rl).connect(rg).connect(out);
      const dropBuf = noiseBuffer(ctx, 'pink');
      const drop = () => { // tetesan air
        const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = dropBuf;
        const bp = filt(ctx, 'bandpass', 2500 + Math.random() * 3500, 8), e = ctx.createGain();
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.25 * Math.random(), t + 0.005); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        s.connect(bp).connect(e).connect(out); s.start(t, Math.random() * 3, 0.08);
      };
      const iv = setInterval(drop, 90);
      return { stop() { clearInterval(iv); n.stop(); r.stop(); } };
    },
    ombak(ctx, out) {
      const n = loopNoise(ctx, 'pink'), lp = filt(ctx, 'lowpass', 900), g = ctx.createGain(); g.gain.value = 0.35;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.085; lg.gain.value = 0.32; lfo.connect(lg).connect(g.gain);
      const lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = 0.085; lg2.gain.value = 550; lfo2.connect(lg2).connect(lp.frequency);
      n.connect(lp).connect(g).connect(out); lfo.start(); lfo2.start();
      const b = loopNoise(ctx, 'brown'), bl = filt(ctx, 'lowpass', 200), bg = ctx.createGain(); bg.gain.value = 0.3; b.connect(bl).connect(bg).connect(out);
      return { stop() { n.stop(); b.stop(); lfo.stop(); lfo2.stop(); } };
    },
    pad(ctx, out) {
      const CH = [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 392], [164.81, 196, 246.94, 329.63]]; // Am7 · Fmaj7 · G · Em
      const lp = filt(ctx, 'lowpass', 1600), dl = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
      dl.delayTime.value = 0.42; fb.gain.value = 0.38; wet.gain.value = 0.35;
      lp.connect(out); lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(out);
      let i = 0, oscs = [];
      const play = () => {
        const t = ctx.currentTime;
        CH[i++ % CH.length].forEach((f, k) => [0, 3].forEach((det) => {
          const o = ctx.createOscillator(), e = ctx.createGain();
          o.type = det ? 'sine' : 'triangle'; o.frequency.value = f * (k === 0 ? 0.5 : 1); o.detune.value = det;
          e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.045, t + 3); e.gain.setValueAtTime(0.045, t + 7); e.gain.linearRampToValueAtTime(0, t + 10.5);
          o.connect(e).connect(lp); o.start(t); o.stop(t + 11); oscs.push(o);
        }));
        oscs = oscs.slice(-40);
      };
      play(); const iv = setInterval(play, 8000);
      return { stop() { clearInterval(iv); oscs.forEach((o) => { try { o.stop(); } catch (e) { /* sudah berhenti */ } }); } };
    },
    mangkuk(ctx, out) {
      const P = [[1, 1], [2.71, 0.5], [5.12, 0.25], [8.4, 0.1]], BASE = [196, 220, 174.61];
      let oscs = [];
      const strike = () => {
        const t = ctx.currentTime, f = BASE[Math.floor(Math.random() * BASE.length)];
        P.forEach(([m, a]) => [0, 1.6].forEach((beat) => {
          const o = ctx.createOscillator(), e = ctx.createGain();
          o.frequency.value = f * m + beat;
          e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.09 * a, t + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, t + 9 / Math.sqrt(m));
          o.connect(e).connect(out); o.start(t); o.stop(t + 10); oscs.push(o);
        }));
        oscs = oscs.slice(-48);
      };
      strike(); const iv = setInterval(strike, 7000);
      return { stop() { clearInterval(iv); oscs.forEach((o) => { try { o.stop(); } catch (e) { /* sudah berhenti */ } }); } };
    }
  };

  function musicPlay(k) {
    let ctx; try { ctx = musicCtx(); } catch (e) { toast(e.message); return; }
    musicStop(true);
    Music.cur = BUILD[k](ctx, Music.master); Music.track = k;
    Music.master.gain.cancelScheduledValues(ctx.currentTime);
    Music.master.gain.setTargetAtTime(Music.vol, ctx.currentTime, 0.6); // fade in
    musicUI();
  }
  function musicStop(quick) {
    clearTimeout(Music.endTimer); Music.endAt = 0; Music.min = 0;
    if (!Music.cur) { musicUI(); return; }
    const cur = Music.cur, ctx = Music.ctx;
    Music.cur = null; Music.track = null;
    if (quick) cur.stop(); else { Music.master.gain.setTargetAtTime(0, ctx.currentTime, 0.5); setTimeout(() => { cur.stop(); }, 1800); }
    musicUI();
  }
  function musicTimer(min) {
    clearTimeout(Music.endTimer); Music.endAt = 0; Music.min = min;
    if (min) { Music.endAt = Date.now() + min * 60e3; Music.endTimer = setTimeout(() => { musicStop(); toast('Waktu musik selesai. Semoga lebih tenang 💙'); }, min * 60e3); }
    musicUI();
  }
  function musicVolume(v) { Music.vol = v; if (Music.ctx && Music.cur) Music.master.gain.setTargetAtTime(v, Music.ctx.currentTime, 0.1); }
  const trackBy = (k) => TRACKS.find((t) => t.k === k);
  const sisa = () => { const l = Math.max(0, Music.endAt - Date.now()); return `${Math.floor(l / 60000)}:${pad(Math.floor(l / 1000) % 60)}`; };

  // Pemutar mini yang tetap tampil di semua halaman selama musik diputar
  function musicUI() {
    let bar = $('#mini-player');
    if (!Music.track) { if (bar) bar.remove(); clearInterval(Music.tick); Music.tick = null; }
    else {
      if (!bar) { bar = document.createElement('div'); bar.id = 'mini-player'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Pemutar musik'); document.body.appendChild(bar); }
      const t = trackBy(Music.track);
      bar.innerHTML = `<span class="mp-eq" aria-hidden="true"><i></i><i></i><i></i></span><a href="#/meditasi" class="grow"><b>${t.e} ${esc(t.n)}</b><small id="mp-sub">${Music.endAt ? 'Berhenti dalam ' + sisa() : 'Sedang diputar'}</small></a>
        <button id="mp-stop" aria-label="Hentikan musik">${ic('stop')}</button>`;
      $('#mp-stop', bar).onclick = () => musicStop();
      if (!Music.tick) Music.tick = setInterval(() => { const s = $('#mp-sub'); if (s && Music.endAt) s.textContent = 'Berhenti dalam ' + sisa(); }, 1000);
    }
    const box = $('#music'); if (box) drawMusicBox(box);
  }
  function drawMusicBox(box) {
    box.innerHTML = `<div class="row between"><h2 class="h-md" style="margin:0">Musik penenang</h2>${Music.track ? '<span class="badge">● Diputar</span>' : ''}</div>
      <p class="small" style="margin:6px 0 14px">Putar sambil latihan napas atau sebelum tidur. Musik tetap berjalan saat kamu pindah halaman.</p>
      <div class="tracks">${TRACKS.map((t) => { const on = Music.track === t.k; return `<button class="track ${on ? 'on' : ''}" data-k="${t.k}" aria-pressed="${on}" aria-label="${on ? 'Jeda' : 'Putar'} ${esc(t.n)}">
        <span class="te" aria-hidden="true">${t.e}</span><span class="grow"><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span><span class="tp">${ic(on ? 'pause' : 'play')}</span></button>`; }).join('')}</div>
      <label class="vol"><span>${ic('speaker')}<span class="sr-only">Volume</span></span><input type="range" id="vol" min="0" max="1" step="0.05" value="${Music.vol}" aria-label="Volume musik"></label>
      <div class="chips-row" role="group" aria-label="Pengatur waktu tidur">${[0, 5, 15, 30].map((m) => `<button class="fchip ${Music.min === m ? 'on' : ''}" data-m="${m}">${m ? m + ' menit' : 'Tanpa batas'}</button>`).join('')}</div>`;
    box.querySelectorAll('.track').forEach((b) => (b.onclick = () => (Music.track === b.dataset.k ? musicStop() : musicPlay(b.dataset.k))));
    $('#vol', box).oninput = (e) => musicVolume(Number(e.target.value));
    box.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { if (!Music.track) { toast('Pilih musik dulu, ya.'); return; } musicTimer(Number(b.dataset.m)); }));
  }

  V.meditasi = function () {
    topbar({ title: 'Jeda untuk dirimu' }); tabbar('home');
    const first = S.data.Artikel[0];
    const v = render(`<h1 class="h-xl" style="margin-bottom:6px">Kembali ke saat ini.</h1>
      <p class="sub">Tidak perlu sempurna. Cukup hadir dan bernapas.</p>
      <div class="breath-preview"><div class="eyebrow">Latihan napas terpandu</div>
        <div class="breath-wrap" style="margin:26px 0 20px"><div class="breath-outer"><div class="breath-mid"><div class="breath-core"><div>${ic('lotus').replace('class="i"', 'class="i" style="width:34px;height:34px"')}<div style="font-weight:600;margin-top:4px">Tenang</div></div></div></div></div></div>
        <p class="center link" style="font-size:12.5px;font-weight:500">Tarik 4 dtk · tahan 4 dtk · hembus 6 dtk</p></div>
      <a class="btn mt" href="#/napas">Mulai latihan napas</a>
      <p class="small mt">Ikuti ritme yang nyaman untukmu.<br>Hentikan latihan jika kamu merasa pusing.</p>
      ${first ? `<a class="list-item mt" href="#/artikel/${first.id}"><span style="color:var(--primary)">${ic('play')}</span><div class="grow t" style="font-weight:500">Jeda singkat untuk pikiranmu</div></a>` : ''}
      <section id="music" class="music-box mt-l" aria-label="Musik penenang"></section>`);
    drawMusicBox($('#music', v));
  };

  V.napas = function () {
    topbar({ title: 'Jeda untuk dirimu', fallback: '#/meditasi' }); tabbar('home');
    const PH = [['Tarik napas', 'Tarik perlahan melalui hidung.', 4, true], ['Tahan sejenak', 'Lembut saja, jangan dipaksakan.', 4, true], ['Hembuskan', 'Hembuskan perlahan melalui mulut.', 6, false]];
    const v = render(`<h1 class="h-lg center" style="margin-top:6px">Satu napas, satu waktu.</h1>
      <div class="eyebrow center">Latihan napas terpandu</div>
      <div class="breath-wrap"><div class="breath-outer"><div class="breath-mid" id="mid"><div class="breath-core"><div><b id="n">4</b><small>DETIK</small></div></div></div></div></div>
      <h2 class="center" style="font-size:24px;margin:0 0 8px" id="ph"></h2>
      <p class="sub center" id="hint"></p>
      <button class="btn ghost mt" id="stop">Akhiri latihan</button>
      <p class="small center mt-s">Siklus berulang otomatis · berhenti kapan saja · <span id="cyc">siklus 1</span></p>`);
    const start = Date.now();
    let p = 0, left = PH[0][2], cyc = 1;
    const mid = $('#mid', v);
    const setPhase = () => {
      const [t, h, d, big] = PH[p];
      $('#ph', v).textContent = t; $('#hint', v).textContent = h; left = d; $('#n', v).textContent = left;
      mid.style.setProperty('--dur', d + 's');
      mid.classList.toggle('big', big);
      cue('phase'); if (A11Y.suara) speak(`${t}, ${d} detik`);
    };
    setPhase();
    const timer = setInterval(() => {
      if (!document.body.contains(mid)) { clearInterval(timer); return; }
      left -= 1;
      if (left <= 0) { p = (p + 1) % 3; if (p === 0) { cyc++; $('#cyc', v).textContent = 'siklus ' + cyc; } setPhase(); } else $('#n', v).textContent = left;
    }, 1000);
    S.ui.cleanup = () => clearInterval(timer);
    $('#stop', v).onclick = () => {
      clearInterval(timer);
      const sec = Math.round((Date.now() - start) / 1000);
      if (sec >= 10) logActivity('meditasi', 'Latihan napas', `${Math.floor(sec / 60)} mnt ${sec % 60} dtk · ${cyc} siklus`);
      toast('Kerja bagus. Terima kasih sudah memberi jeda untuk dirimu 💙');
      go('#/meditasi');
    };
  };

  V.komunitas = function () {
    topbar({ title: 'Ruang bertumbuh' }); tabbar('home');
    const ks = S.data.Komunitas.filter((k) => String(k.aktif).toUpperCase() !== 'FALSE');
    render(`<h1 class="h-xl">Kamu tidak sendirian.</h1>
      <p class="sub">Temukan dukungan dalam ruang yang hangat dan saling menghargai.</p>
      <div class="card blue row" style="padding:24px 20px">${ic('users')}<div><div style="font-weight:600;font-size:16px">Didengar. Dipahami. Ditemani.</div><div class="small" style="color:#fff;opacity:.85">Kelompok dukungan via WhatsApp</div></div></div>
      <h2 class="h-md">Pilih ruangmu</h2>
      <div class="stack">${ks.map((k) => `<div class="pro"><div class="row" style="align-items:flex-start"><span class="icon-bubble">${ic('users')}</span><div><div class="name">${esc(k.nama)}</div><div class="topic" style="margin-top:6px">${esc(k.deskripsi)}</div></div></div>
        <div class="foot"><span class="small">${esc(k.jadwal)}</span><a class="btn ghost sm" href="#/komunitas/${k.id}">Info bergabung</a></div></div>`).join('')}</div>
      <div class="note mt">${ic('shield')}<div>Jaga privasi dan saling menghormati. Nomor WhatsApp-mu hanya terlihat oleh anggota grup.</div></div>`);
  };

  V.komunitasInfo = function (id) {
    const k = S.data.Komunitas.find((x) => x.id === id); if (!k) return go('#/komunitas');
    topbar({ title: 'Ruang bertumbuh', fallback: '#/komunitas' }); tabbar('home');
    const rules = String(k.aturan || RULES).split('|').filter(Boolean);
    const link = k.link_wa || LINK_KOMUNITAS;
    const v = render(`<h1 class="h-xl">Ruang yang aman dimulai dari kita.</h1>
      <p class="link" style="font-size:13px">${esc(k.nama)} · ${esc(k.jadwal)}</p>
      <div class="card mt"><h3 style="font-size:18px">Sebelum bergabung</h3><ul class="rules">${rules.map((r, i) => `<li><b>${pad(i + 1)}</b>${esc(r)}</li>`).join('')}</ul></div>
      <label class="row mt" style="font-size:13.5px;color:var(--ink-2)"><input type="checkbox" id="agree" style="width:18px;height:18px;accent-color:var(--primary)"> Saya setuju dengan aturan komunitas.</label>
      <button class="btn mt" id="join" disabled>Gabung via WhatsApp</button>
      <p class="small center mt-s">Centang persetujuan dulu untuk membuka grup WhatsApp.</p>
      <a class="btn ghost" href="#/komunitas" style="margin-top:12px">Kembali ke komunitas</a>`);
    const j = $('#join', v);
    if (j) {
      $('#agree', v).onchange = (e) => (j.disabled = !e.target.checked);
      j.onclick = () => { logActivity('komunitas', 'Gabung komunitas', k.nama, k.id); window.open(link, '_blank', 'noopener'); };
    }
  };

  /* ---------- Seno (pendamping berbasis skrip, bukan AI diagnosis) ---------- */
  const CRISIS = /(bunuh diri|ingin mati|pengen mati|mau mati|akhiri hidup|mengakhiri hidup|menyakiti diri|melukai diri|self.?harm|gak mau hidup|tidak ingin hidup)/i;
  const SENO_FLOWS = {
    start: { text: (n) => `Halo, ${n}. Aku di sini untuk mendengarkanmu. Apa yang sedang kamu rasakan hari ini?\n\nKamu boleh mulai dari hal yang kecil.`, chips: ['Aku sedang kewalahan', 'Aku ingin menenangkan pikiran', 'Aku merasa sedih', 'Aku susah tidur'] },
    'Aku sedang kewalahan': { text: (n) => `Terima kasih sudah cerita, ${n}. Rasanya banyak hal datang bersamaan, ya.\n\nKamu tidak harus menyelesaikan semuanya sekaligus. Mau ambil jeda dan mencoba latihan napas, atau bicara dengan tenaga profesional?`, actions: [['Coba latihan napas', '#/napas', 1], ['Cari bantuan profesional', '#/konsul/online']] },
    'Aku ingin menenangkan pikiran': { text: () => 'Pilihan yang baik. Coba duduk nyaman, rilekskan bahu, lalu ikuti ritme napas 4–4–6 bersamaku. Atau, tuliskan isi kepalamu di jurnal supaya terasa lebih ringan.', actions: [['Mulai latihan napas', '#/napas', 1], ['Tulis di jurnal', '#/jurnal']] },
    'Aku merasa sedih': { text: () => 'Aku ikut merasakannya. Sedih itu valid, dan kamu tidak perlu buru-buru merasa baik-baik saja.\n\nMau mencatat perasaanmu dulu? Kalau sedihnya sudah berlangsung lama dan mengganggu aktivitas, bicara dengan psikolog bisa sangat membantu.', actions: [['Catat mood-ku', '#/mood/Sedih', 1], ['Lihat psikolog', '#/konsul/online']] },
    'Aku susah tidur': { text: () => 'Susah tidur memang melelahkan. Beberapa hal kecil yang bisa dicoba: jauhkan layar 30 menit sebelum tidur, redupkan lampu, dan lakukan latihan napas perlahan.\n\nKalau berlangsung lebih dari beberapa minggu, sebaiknya konsultasikan ke profesional.', actions: [['Latihan napas sebelum tidur', '#/napas', 1], ['Baca: Tidak apa-apa beristirahat', '#/artikel/A01']] },
    fallback: { text: () => 'Terima kasih sudah berbagi. Aku mendengarkan.\n\nAku masih belajar memahami cerita yang panjang — kamu bisa pilih salah satu topik di bawah, atau tuliskan di jurnal agar lebih lega.', chips: ['Aku sedang kewalahan', 'Aku ingin menenangkan pikiran', 'Aku merasa sedih'], actions: [['Tulis di jurnal', '#/jurnal']] },
    crisis: { text: () => `Aku sangat peduli dengan keselamatanmu. Kamu tidak harus menanggung ini sendirian.\n\nTolong hubungi bantuan sekarang:\n• Darurat: ${CFG.NOMOR_DARURAT || '112'}\n• Layanan kesehatan jiwa: ${CFG.LAYANAN_JIWA || '119 ext. 8'}\n\nAtau hubungi orang yang kamu percaya dan minta ia menemanimu.`, actions: [[`Telepon ${CFG.NOMOR_DARURAT || '112'}`, 'tel:' + String(CFG.NOMOR_DARURAT || '112').replace(/\D/g, ''), 1], ['Cari bantuan profesional', '#/konsul/online']] }
  };
  function senoReply(key) {
    const f = SENO_FLOWS[key] || SENO_FLOWS.fallback;
    S.chat.push({ who: 'bot', text: f.text(firstName(S.user.nama)), chips: f.chips || null, actions: f.actions || null });
  }
  V.seno = function () {
    topbar({ title: 'Seno', action: 'shield' }); tabbar('seno');
    if (!S.chat) { S.chat = []; S.chat.t = hm(); senoReply('start'); }
    const draw = () => {
      const last = S.chat[S.chat.length - 1];
      const v = render(`<div class="note" style="margin-bottom:16px">${ic('shield')}<div>Pendamping berbasis panduan, bukan pengganti profesional. Percakapan tidak disimpan.</div></div>
        <div class="chat-time">HARI INI · ${S.chat.t}</div>
        <div class="chat mt-s">${S.chat.map((m) => m.who === 'me' ? `<div class="bubble me">${esc(m.text)}</div>` :
          `<div class="bubble bot"><div class="who">${ic('seno')}Seno</div>${esc(m.text)}</div>`).join('')}</div>
        ${last.chips ? `<div class="eyebrow muted mt">Mulai dari sini</div><div class="chips">${last.chips.map((c) => `<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
        ${last.actions ? `<div class="mt">${last.actions.map(([l, h, pri]) => `<a class="btn ${pri ? '' : 'ghost'}" href="${h}">${esc(l)}</a>`).join('')}<button class="btn ghost" id="reset">Mulai percakapan baru</button></div>` : ''}
        <p class="small mt">Jika kamu dalam bahaya langsung, hubungi layanan darurat ${esc(CFG.NOMOR_DARURAT || '112')} atau orang tepercaya.</p>
        <form class="composer" id="cf"><input id="ci" placeholder="Tulis pesan untuk Seno..." autocomplete="off" maxlength="300"><button aria-label="Kirim">${ic('send')}</button></form>`);
      v.querySelectorAll('.chip').forEach((b) => (b.onclick = () => say(b.dataset.c, b.dataset.c)));
      const r = $('#reset', v); if (r) r.onclick = () => { S.chat = null; V.seno(); };
      $('#cf', v).onsubmit = (e) => { e.preventDefault(); const t = $('#ci', v).value.trim(); if (t) say(t); };
      window.scrollTo(0, document.body.scrollHeight);
    };
    const say = (text, key) => {
      S.chat.push({ who: 'me', text });
      if (!key) {
        if (CRISIS.test(text)) key = 'crisis';
        else if (/kewalahan|capek|lelah|stres|stress|banyak tugas|burnout|overwhelm/i.test(text)) key = 'Aku sedang kewalahan';
        else if (/sedih|nangis|menangis|kecewa|hampa|kesepian|sendiri/i.test(text)) key = 'Aku merasa sedih';
        else if (/tidur|insomnia|begadang/i.test(text)) key = 'Aku susah tidur';
        else if (/cemas|panik|takut|khawatir|gelisah|tenang|pikiran/i.test(text)) key = 'Aku ingin menenangkan pikiran';
        else key = 'fallback';
      }
      draw();
      setTimeout(() => { senoReply(key); draw(); }, 600);
    };
    draw();
  };

  V.riwayat = function () {
    topbar({ title: 'Riwayat', action: '' }); tabbar('riwayat');
    const today = ymd();
    expireLocal();
    const up = myRows('Booking').filter((b) => b.tanggal >= today && (b.status === 'Terjadwal' || b.status === 'Menunggu pembayaran')).sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam))[0];
    const unpaid = up && up.status === 'Menunggu pembayaran';
    const acts = myRows('Aktivitas').sort(byNewest);
    const groups = {};
    acts.forEach((a) => { const d = new Date(a.created_at); const k = isNaN(d) ? 'Lainnya' : ymd(d); (groups[k] = groups[k] || []).push(a); });
    const ICON = { mood: 'smile', jurnal: 'notebook', konsul: 'video', obat: 'pill', edukasi: 'book', meditasi: 'lotus', komunitas: 'users' };
    const link = (a) => a.tipe === 'mood' ? '#/insight' : a.tipe === 'jurnal' ? '#/jurnal' : a.tipe === 'obat' ? '#/lacak/' + a.ref : a.tipe === 'edukasi' ? '#/artikel/' + a.ref : a.tipe === 'konsul' ? bookingLink(myRows('Booking').find((b) => b.id === a.ref)) : a.tipe === 'meditasi' ? '#/meditasi' : '#/komunitas';
    const upPro = up && proBy(up.profesional_id);
    render(`<h1 class="h-xl">Setiap langkahmu berarti.</h1>
      <p class="sub">Catatan perjalanan merawat diri, dalam satu tempat.</p>
      ${up ? `<a class="card ${unpaid ? 'warn-card' : 'blue'}" style="display:block" href="${bookingLink(up)}"><div class="eyebrow">${unpaid ? 'Menunggu pembayaran' : 'Jadwal mendatang'} · ${esc(up.mode)}</div><div style="font-size:19px;font-weight:700;margin:6px 0">${esc(upPro ? upPro.nama : '-')}</div>
        <div style="font-size:13px;opacity:.9">${esc(fmtLong(parseYmd(up.tanggal)))} · ${esc(String(up.jam).split('-').map(jam).join('–'))} WIB</div>
        <div style="font-size:12px;opacity:.85;margin-top:6px">${unpaid ? `Bayar ${rupiah(up.biaya)} sebelum ${hm(new Date(up.bayar_batas))} WIB, atau jadwal dilepas.` : up.mode === 'offline' ? esc(upPro ? (upPro.klinik || upPro.lokasi_offline) : '') : 'Chat & telepon dengan dokter lewat ruang konsultasi.'}</div>
        <span class="btn white mt">${unpaid ? 'Selesaikan pembayaran →' : up.mode === 'offline' ? 'Lihat detail &amp; chat dokter →' : 'Masuk ruang konsultasi →'}</span></a>` :
        `<div class="card soft"><div style="font-weight:600">Belum ada jadwal konsultasi.</div><a class="link" href="#/konsul/online" style="font-size:13px">Cari jadwal profesional →</a></div>`}
      <h2 class="h-md">Aktivitas sebelumnya</h2>
      ${acts.length ? Object.keys(groups).map((k) => `<div class="eyebrow muted" style="margin:18px 0 10px">${k === 'Lainnya' ? k : esc(parseYmd(k).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
        <div class="stack">${groups[k].map((a) => `<a class="list-item" href="${link(a)}"><span class="icon-bubble">${ic(ICON[a.tipe] || 'heart')}</span><div class="grow"><div class="t">${esc(a.judul)}</div><div class="s">${esc(a.keterangan)}</div></div><span class="time">${isNaN(new Date(a.created_at)) ? '' : hm(new Date(a.created_at))}</span></a>`).join('')}</div>`).join('')
        : '<div class="empty">Belum ada aktivitas. Mulai dari mood check-in, yuk.</div>'}`);
  };

  V.insight = function () {
    topbar({ title: 'Insight mood', action: '' }); tabbar('insight');
    const dm = dailyMood();
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const pts = days.map((d) => { const r = dm[ymd(d)]; return r ? moodBy(r.mood).s : null; });
    // streak
    let streak = 0; const d0 = new Date();
    if (!dm[ymd(d0)]) d0.setDate(d0.getDate() - 1);
    while (dm[ymd(d0)]) { streak++; d0.setDate(d0.getDate() - 1); }
    const counts = {}; pts.forEach((s) => { if (s) { const k = MOODS.find((m) => m.s === s).k; counts[k] = (counts[k] || 0) + 1; } });
    const dom = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    const total = pts.filter(Boolean).length;
    // chart
    const W = 320, H = 190, L = 52, R = 12, T = 12, B = 30;
    const x = (i) => L + i * ((W - L - R) / 6), y = (s) => T + (5 - s) * ((H - T - B) / 4);
    const grid = MOODS.map((m) => `<text x="0" y="${y(m.s) + 4}" font-size="10" fill="#6B7590">${m.k}</text><line x1="${L - 6}" x2="${W - R}" y1="${y(m.s)}" y2="${y(m.s)}" stroke="#E6EBF3"/>`).join('');
    const labels = days.map((d, i) => `<text x="${x(i)}" y="${H - 8}" font-size="10" fill="#6B7590" text-anchor="middle">${d.toLocaleDateString('id-ID', { weekday: 'short' }).slice(0, 3)}</text>`).join('');
    let path = '', seg = [];
    pts.forEach((s, i) => { if (s) seg.push(`${x(i)},${y(s)}`); else if (seg.length) { path += `<polyline points="${seg.join(' ')}" fill="none" stroke="#1F5BD8" stroke-width="2.4" stroke-linejoin="round"/>`; seg = []; } });
    if (seg.length) path += `<polyline points="${seg.join(' ')}" fill="none" stroke="#1F5BD8" stroke-width="2.4" stroke-linejoin="round"/>`;
    const dots = pts.map((s, i) => s ? `<circle cx="${x(i)}" cy="${y(s)}" r="4.5" fill="#fff" stroke="#1F5BD8" stroke-width="2"><title>${MOODS.find((m) => m.s === s).k}</title></circle>` : '').join('');
    const TIP = {
      Senang: 'Kamu banyak merasa senang minggu ini. Catat apa yang membuatmu bahagia supaya bisa diulang.',
      Tenang: 'Kamu lebih sering merasa tenang minggu ini. Luangkan lima menit untuk jeda dan refleksi.',
      Biasa: 'Minggumu cukup stabil. Coba tambahkan satu aktivitas kecil yang kamu sukai setiap hari.',
      Sedih: 'Minggu ini terasa berat. Pelan-pelan saja — berbagi cerita dengan orang tepercaya atau psikolog bisa membantu.',
      Cemas: 'Rasa cemas cukup sering muncul. Latihan napas rutin dan konsultasi dengan profesional bisa membantu.'
    };
    render(`<h1 class="h-xl" style="margin-bottom:6px">Kenali pola, rayakan progres kecil.</h1>
      <p class="small" style="margin-bottom:20px">${esc(fmtDM(days[0]))} – ${esc(fmtShort(days[6]))}</p>
      <div class="card chart"><h3 style="margin-bottom:14px">Perjalanan suasana hatimu</h3>
        ${total ? `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik mood 7 hari">${grid}${labels}${path}${dots}</svg>` : '<div class="empty" style="box-shadow:none">Belum ada check-in dalam 7 hari terakhir.</div>'}
        <div class="small" style="color:var(--primary);margin-top:8px">● Mood harian · catatan pribadi, bukan diagnosis</div></div>
      <div class="stat-grid"><div><b>${streak} hari</b><span>rutin menyapa diri</span></div><div><b>${dom || '-'}</b><span>paling sering dirasakan</span></div></div>
      <h2 class="h-md">Satu hal yang bisa kamu coba</h2>
      <p class="sub">${esc(dom ? TIP[dom] : 'Mulai dengan check-in hari ini untuk melihat pola suasana hatimu.')}</p>
      <a class="btn" href="#/mood">${dm[ymd()] ? 'Perbarui check-in hari ini' : 'Lanjutkan check-in hari ini'}</a>`);
  };

  V.profil = function () {
    topbar({ title: 'Profil saya', action: '' }); tabbar('profil');
    const item = (icn, label, href) => `<a class="list-item" href="${href}"><span style="color:var(--primary)">${ic(icn)}</span><div class="grow t" style="font-weight:500">${label}</div><span class="chev">${ic('chev')}</span></a>`;
    const v = render(`<div class="center"><div class="avatar lg">${esc(initials(S.user.nama))}</div>
      <h1 class="h-lg" style="margin:14px 0 4px">${esc(S.user.nama)}</h1><p class="small">Ruang amanmu untuk tumbuh, setiap hari.</p></div>
      <div class="card soft row mt">${ic('shield')}<div><div style="font-weight:600">Privasi adalah prioritas</div><div class="small" style="color:var(--primary)">Data pribadi tetap milikmu</div></div></div>
      <div class="stack mt">${item('history', 'Riwayat perawatanku', '#/riwayat')}${item('notebook', 'Jurnal pribadiku', '#/jurnal')}${item('smile', 'Insight suasana hati', '#/insight')}${item('users', 'Komunitas dukungan', '#/komunitas')}${item('book', 'Panduan merawat diri', '#/edukasi')}
        <button type="button" class="list-item" id="a11y-prof" style="width:100%;text-align:left"><span style="color:var(--primary)">${ic('a11y')}</span><div class="grow t" style="font-weight:500">Aksesibilitas<div class="s">Ukuran teks, suara, kontras, getar</div></div><span class="chev">${ic('chev')}</span></button></div>
      <h2 class="h-md">Data diri</h2>
      <form id="f" class="card"><label class="field"><span>NAMA</span><input class="input" name="nama" value="${esc(S.user.nama)}" maxlength="40" required></label>
        <label class="field"><span>NOMOR TELEPON</span><input class="input" name="telepon" value="${esc(S.user.telepon || '')}" inputmode="tel" maxlength="16"></label>
        <label class="field"><span>ALAMAT PENGIRIMAN</span><textarea class="textarea" name="alamat" style="min-height:80px" placeholder="Alamat lengkap untuk pengiriman obat">${esc(S.user.alamat || '')}</textarea></label>
        <button class="btn">Simpan perubahan</button></form>
      <div class="card mt-s"><div class="eyebrow muted">Akun</div><div class="row" style="gap:10px;font-size:14px">${ic('mail')}<span>${esc(S.user.email || '-')}</span></div>
        <p class="small mt-s">Lupa kata sandi? Keluar, lalu pilih "Lupa kata sandi?" di halaman masuk.</p></div>
      <button class="btn ghost mt" id="out">Keluar</button>
      <p class="small center mt-l">SEHATIN 1.1 · ${S.online ? 'Tersinkron ke server' : API ? 'Offline — data tersimpan di perangkat' : 'Mode demo'} · Dirancang untuk menemanimu</p>`);
    $('#f', v).onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      S.user.nama = String(f.get('nama')).trim() || S.user.nama; S.user.telepon = String(f.get('telepon')).trim(); S.user.alamat = String(f.get('alamat')).trim(); S.user.updated_at = nowIso();
      persist();
      apiPost({ action: 'update', sheet: 'Users', id: S.user.user_id, patch: { nama: S.user.nama, telepon: S.user.telepon, alamat: S.user.alamat } }).catch(() => toast('Gagal sinkron ke server.'));
      toast('Profil tersimpan ✓'); V.profil();
    };
    $('#a11y-prof', v).onclick = a11yPanel;
    $('#out', v).onclick = () => {
      const s = openSheet(`<h3>Keluar dari akun?</h3><p class="small" style="font-size:13.5px;margin-bottom:18px">Datamu tetap tersimpan. Kamu bisa masuk lagi kapan saja dengan email dan kata sandi.</p>
        <button class="btn pill" id="yes">Ya, keluar</button><button class="btn ghost" data-close>Batal</button>`);
      $('#yes', s.el).onclick = () => { s.close(); logout(); };
    };
  };

  /* ---------- Ruang chat konsultasi (v2) ---------- */
  const toDate = (tgl, j) => { const d = parseYmd(tgl); const [h, m] = String(j || '00:00').split(':').map(Number); d.setHours(h || 0, m || 0, 0, 0); return d; };
  function sesiInfo(b) {
    const [a, z] = String(b.jam || '').split('-');
    const start = toDate(b.tanggal, a), end = toDate(b.tanggal, z || a);
    const now = Date.now();
    const state = now < start ? 'belum' : now <= end.getTime() + 30 * 60e3 ? 'berlangsung' : 'selesai';
    return { start, end, state, label: `${fmtLong(start)} · ${jam(a)}–${jam(z)} WIB` };
  }
  const mergeMsgs = (list, add) => {
    const ids = new Set(list.map((m) => m.id));
    add.forEach((m) => { if (!ids.has(m.id)) { list.push(m); ids.add(m.id); } else Object.assign(list.find((x) => x.id === m.id), m, { _pending: false }); });
    list.sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)));
    return list;
  };
  const dayChip = (d) => {
    const t = new Date(); const y = new Date(); y.setDate(t.getDate() - 1);
    const dm = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
    return ymd(d) === ymd(t) ? 'Hari ini, ' + dm : ymd(d) === ymd(y) ? 'Kemarin, ' + dm : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const fileSize = (n) => { n = Number(n || 0); return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; };
  const EMOJIS = ['😊', '🙂', '😌', '🥲', '😔', '😢', '😟', '😰', '😴', '😮‍💨', '🙏', '👍', '💙', '🤍', '🌿', '☀️', '🌙', '✨', '🤗', '💪', '👌', '🙌', '😅', '🫶'];
  const LAMPIRAN_OK = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

  function openSheet(html) {
    const el = document.createElement('div');
    el.className = 'sheet-wrap';
    el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 200); };
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) close(); });
    return { el, close };
  }

  async function openLampiran(m, dok) {
    if (m.lampiran_data) { const w = window.open(); if (w) w.location = m.lampiran_data; return; }
    const w = window.open('', '_blank');
    if (w) w.document.write('<p style="font-family:sans-serif;padding:20px">Membuka lampiran…</p>');
    try {
      const j = await apiGet(Object.assign({ action: 'lampiran', id: m.id }, dok || {}));
      const bin = atob(j.data.data); const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([arr], { type: j.data.tipe }));
      if (w) w.location = url; else window.open(url, '_blank');
    } catch (e) { if (w) w.close(); toast('Lampiran gagal dibuka.'); }
  }

  const readB64 = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); });

  /** Ruang chat — dipakai pasien & dokter. */
  function chatRoom(o) {
    const si = sesiInfo(o.booking);
    const closed = o.me === 'pasien' && si.state === 'selesai';
    const status = si.state === 'berlangsung' ? '<span class="on-dot"></span><b class="ok">Online</b>' : si.state === 'belum' ? `Terjadwal · ${esc(fmtDM(si.start))} ${esc(jam(String(o.booking.jam).split('-')[0]))}` : 'Sesi selesai';
    const el = $('#topbar'); el.style.display = ''; el.className = 'topbar chat-head';
    el.innerHTML = `<button class="back" aria-label="Kembali">${ic('back')}</button>
      <div class="chat-ava">${esc(initials(o.otherName.replace(/^dr\.?\s*/i, '')))}${si.state === 'berlangsung' ? '<i></i>' : ''}</div>
      <div class="grow"><div class="cn">${esc(o.otherName)}</div><div class="cs">${status} · ${esc(o.otherRole)}</div></div>
      ${o.call ? `<button class="act" id="vcall" aria-label="Panggilan video">${ic('video')}</button><button class="act" id="acall" aria-label="Panggilan suara">${ic('phone')}</button>` : ''}
      <button class="act" id="info" aria-label="Informasi konsultasi">${ic('info')}</button>`;
    $('.back', el).onclick = () => back(o.fallback);
    const v = render(`<div class="lock-note">${ic('lock')}<span>Konsultasi berlangsung secara privat, aman, dan tanpa menghakimi.</span></div>
      <div id="msgs" class="chat2"></div>
      ${closed ? `<div class="note mt">${ic('shield')}<div>Sesi sudah selesai. Riwayat percakapan tetap bisa kamu baca.</div></div><a class="btn ghost mt" href="#/konsul/${esc(o.booking.mode)}">Buat jadwal konsultasi lagi</a>` : ''}`);
    v.classList.add('chat-view');
    let composer = null;
    if (!closed) {
      composer = document.createElement('form');
      composer.className = 'composer2' + (o.me === 'dokter' ? ' no-tab' : '');
      composer.innerHTML = `<button type="button" class="ib" id="att" aria-label="Lampirkan file">${ic('clip')}</button>
        <div class="field2"><div id="draft" class="draft" hidden></div><input id="ci" placeholder="${o.me === 'dokter' ? 'Balas pasien…' : 'Ceritakan apa yang sedang kamu rasakan…'}" autocomplete="off" maxlength="1000"><button type="button" class="ib" id="emo" aria-label="Pilih emoji">${ic('smile')}</button></div>
        <button class="send" aria-label="Kirim">${ic('send')}</button>
        <input type="file" id="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" hidden>`;
      v.appendChild(composer);
    }
    const box = $('#msgs', v);
    let file = null;
    const draw = (stick) => {
      const msgs = o.messages();
      let lastDay = '';
      box.innerHTML = msgs.length ? msgs.map((m) => {
        const d = new Date(m.created_at); const day = isNaN(d) ? '' : ymd(d);
        const chip = day && day !== lastDay ? `<div class="day-chip">${esc(dayChip(d))}</div>` : ''; lastDay = day || lastDay;
        const mine = m.pengirim === o.me;
        const att = m.lampiran_nama ? `<button class="att" data-id="${esc(m.id)}">${ic(/image/.test(m.lampiran_tipe) ? 'image' : 'file')}<span><b>${esc(m.lampiran_nama)}</b><small>${/pdf/.test(m.lampiran_tipe) ? 'PDF' : 'Gambar'} · ${fileSize(m.lampiran_ukuran)}${m._pending ? ' · mengunggah…' : ''}</small></span></button>` : '';
        const tick = mine ? (m._pending ? `<span class="tk">${ic('clock')}</span>` : m._fail ? '<span class="tk fail">gagal</span>' : `<span class="tk">${ic('ticks')}</span>`) : '';
        return `${chip}<div class="msg ${mine ? 'me' : 'them'}">${att}${m.pesan ? `<div class="tx">${esc(m.pesan)}</div>` : ''}<div class="meta">${isNaN(d) ? '' : hm(d)}${tick}</div></div>`;
      }).join('') : `<div class="day-chip">${esc(dayChip(new Date()))}</div><div class="empty" style="margin-top:10px">${esc(o.emptyText)}</div>`;
      box.querySelectorAll('.att').forEach((b) => (b.onclick = () => openLampiran(o.messages().find((m) => m.id === b.dataset.id), o.dok)));
      if (stick !== false) window.scrollTo(0, document.body.scrollHeight);
    };
    draw();

    $('#info').onclick = () => {
      const s = openSheet(`<h3>Informasi konsultasi</h3><div class="si-name">${esc(o.otherName)}</div><div class="small">${esc(o.booking.mode === 'offline' ? 'Offline' : 'Online')} · ${esc(o.otherRole)}</div>
        <p class="si-p">Konsultasi berlangsung secara privat, aman, dan tanpa menghakimi.</p>
        <div class="small">${si.state === 'berlangsung' ? 'Percakapan aktif' : si.state === 'belum' ? 'Sesi terjadwal' : 'Sesi selesai'}</div><div class="small" style="margin-bottom:18px">${esc(si.label)}</div>
        ${o.booking.mode === 'offline' && o.lokasi ? `<div class="small" style="margin:-10px 0 18px">📍 ${esc(o.lokasi)}</div>` : ''}
        ${o.booking.kebutuhan ? `<div class="note" style="margin:-6px 0 18px">${ic('a11y')}<div><b>Kebutuhan khusus:</b> ${esc(o.booking.kebutuhan)}</div></div>` : ''}
        <button class="btn" data-close>Kembali ke percakapan</button>`);
      return s;
    };
    // kirim pesan teks (dipakai juga untuk catatan panggilan)
    const sendText = async (t) => {
      const row = { id: uid('C'), booking_id: o.booking.id, user_id: o.booking.user_id, profesional_id: o.booking.profesional_id, pengirim: o.me, pesan: t, created_at: nowIso(), _pending: !!API };
      o.add(row); draw();
      try { if (API) await apiPost(Object.assign({ action: 'append', sheet: 'Chat', row: Object.assign({}, row, { _pending: undefined }) }, o.dok || {})); row._pending = false; }
      catch (err) { row._pending = false; row._fail = true; }
      o.onSent && o.onSent(row); draw();
    };
    if (o.call) ['acall', 'vcall'].forEach((idb) => {
      const btn = $('#' + idb); if (!btn) return;
      btn.onclick = () => startCall({ name: o.otherName, role: o.otherRole, video: idb === 'vcall',
        onEnd: (txt) => sendText(`📞 ${idb === 'vcall' ? 'Panggilan video' : 'Panggilan suara'} ${txt}`) });
    });
    if (!composer) return draw;

    const inp = $('#ci', composer), dr = $('#draft', composer), fi = $('#file', composer);
    const showDraft = () => {
      inp.placeholder = file ? 'Tambahkan pesan (opsional)…' : (o.me === 'dokter' ? 'Balas pasien…' : 'Ceritakan apa yang sedang kamu rasakan…');
      if (!file) { dr.hidden = true; dr.innerHTML = ''; return; }
      dr.hidden = false;
      dr.innerHTML = `${ic('clip')}<span>Lampiran: ${esc(file.name)} · ${fileSize(file.size)}</span><button type="button" aria-label="Hapus lampiran">×</button>`;
      $('button', dr).onclick = () => { file = null; fi.value = ''; showDraft(); };
    };
    $('#emo', composer).onclick = () => {
      const s = openSheet(`<h3>Pilih emoji</h3><p class="small">Pilih emoji untuk ditambahkan ke pesan.</p><div class="emoji-grid">${EMOJIS.map((e) => `<button type="button" data-e="${e}">${e}</button>`).join('')}</div><button class="btn ghost mt" data-close>Batal</button>`);
      s.el.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { inp.value += b.dataset.e; s.close(); inp.focus(); }));
    };
    $('#att', composer).onclick = () => {
      const s = openSheet(`<h3>Lampirkan file</h3><p class="small">PDF, JPG, atau PNG · maksimal 5 MB. File hanya bisa dibuka olehmu dan dokter yang menangani.</p>
        <button class="btn mt" id="pick">Pilih file</button><button class="btn ghost" data-close>Batal</button>`);
      $('#pick', s.el).onclick = () => { s.close(); fi.click(); };
    };
    fi.onchange = () => {
      const f = fi.files[0]; if (!f) return;
      if (LAMPIRAN_OK.indexOf(f.type) < 0) { toast('Format file harus PDF, JPG, atau PNG.'); fi.value = ''; return; }
      if (f.size > 5 * 1024 * 1024) { toast('Ukuran file maksimal 5 MB.'); fi.value = ''; return; }
      file = f; showDraft(); inp.focus();
    };
    composer.onsubmit = async (e) => {
      e.preventDefault();
      const t = inp.value.trim(); const f = file;
      if (!t && !f) return;
      inp.value = ''; file = null; fi.value = ''; showDraft();
      const row = { id: uid('C'), booking_id: o.booking.id, user_id: o.booking.user_id, profesional_id: o.booking.profesional_id, pengirim: o.me, pesan: t, created_at: nowIso() };
      if (f) Object.assign(row, { lampiran_nama: f.name, lampiran_tipe: f.type, lampiran_ukuran: String(f.size) });
      row._pending = true;
      o.add(row); draw();
      try {
        if (f) {
          const dataUrl = await readB64(f);
          if (API) {
            const j = await apiPost(Object.assign({ action: 'upload', id: row.id, booking_id: row.booking_id, pesan: t, nama: f.name, tipe: f.type, data: dataUrl.split(',')[1], created_at: row.created_at }, o.dok || {}));
            Object.assign(row, j.data);
          } else row.lampiran_data = dataUrl;
        } else if (API) {
          await apiPost(Object.assign({ action: 'append', sheet: 'Chat', row: Object.assign({}, row, { _pending: undefined }) }, o.dok || {}));
        }
        row._pending = false;
      } catch (err) { row._pending = false; row._fail = true; toast(err.message && err.message.length < 80 ? err.message : 'Pesan gagal terkirim.'); }
      o.onSent && o.onSent(row);
      draw();
    };

    // polling pesan baru tiap 4 detik
    let busy = false;
    const timer = API ? setInterval(async () => {
      if (busy || document.hidden || !document.body.contains(box)) return;
      busy = true;
      try {
        const before = o.messages().length;
        await o.poll();
        if (o.messages().length !== before) {
          draw(window.innerHeight + window.scrollY > document.body.scrollHeight - 200);
          const last = o.messages()[o.messages().length - 1];
          if (last && last.pengirim !== o.me) { cue('msg'); announce(`Pesan baru dari ${o.otherName}: ${last.pesan || 'lampiran'}`); }
        }
      } catch (e) { /* coba lagi */ }
      busy = false;
    }, 4000) : null;
    S.ui.cleanup = () => { if (timer) clearInterval(timer); document.querySelectorAll('.sheet-wrap').forEach((x) => x.remove()); };
    return draw;
  }

  V.chat = async function (bookingId) {
    let b = myRows('Booking').find((x) => x.id === bookingId);
    if (!b && API) {
      render('<div class="empty">Memuat ruang chat…</div>');
      try { const j = await apiGet({ action: 'chat', booking_id: bookingId }); b = j.data.booking; S.data.Booking.push(b); mergeMsgs(S.data.Chat, j.data.messages); persist(); } catch (e) { /* lanjut */ }
    }
    if (!b) { toast('Jadwal konsultasi tidak ditemukan.'); return go('#/riwayat'); }
    if (b.status === 'Menunggu pembayaran' || BATAL.indexOf(b.status) >= 0) return go('#/bayar/' + b.id);
    const p = proBy(b.profesional_id) || { nama: 'Dokter', peran: '' };
    tabbar('home');
    const msgs = () => S.data.Chat.filter((m) => m.booking_id === b.id);
    const draw = chatRoom({
      booking: b, me: 'pasien', otherName: p.nama, otherRole: p.peran, lokasi: [p.klinik, p.alamat_klinik].filter(Boolean).join(' · ') || p.lokasi_offline, fallback: '#/riwayat', call: b.mode === 'online',
      emptyText: 'Belum ada pesan. Sapa dokter dan ceritakan apa yang ingin kamu bahas.',
      messages: msgs,
      add: (row) => { S.data.Chat.push(row); },
      onSent: () => {
        persist();
        if (!API && !msgs().some((m) => m.pengirim === 'dokter')) setTimeout(() => {
          S.data.Chat.push({ id: uid('C'), booking_id: b.id, user_id: b.user_id, profesional_id: b.profesional_id, pengirim: 'dokter', pesan: `Halo ${firstName(S.user.nama)}, terima kasih sudah mau berbagi. Ceritakan senyamannya, tidak perlu terburu-buru. (simulasi mode demo)`, created_at: nowIso() });
          persist(); draw();
        }, 1500);
      },
      poll: async () => {
        const last = msgs().filter((m) => !m._pending).map((m) => m.created_at).sort().pop() || '';
        const j = await apiGet({ action: 'chat', booking_id: b.id, since: last });
        mergeMsgs(S.data.Chat, j.data.messages); persist();
      }
    });
    if (API) apiGet({ action: 'chat', booking_id: b.id }).then((j) => { mergeMsgs(S.data.Chat, j.data.messages); persist(); if ($('#msgs')) draw(); }).catch(() => {});
  };

  /* =================== Konsultasi: tarif, kuota, lokasi =================== */
  const TARIF = { online: { harga: 25000, durasi: 30 }, offline: { harga: 180000, durasi: 50 } };
  const GRATIS_PERCOBAAN = 3, GRATIS_BULANAN = 1, BATAS_BAYAR_MENIT = 60;
  const HARGA_OBAT = 150000, ONGKIR_OBAT = 15000; // sama dengan Code.gs (server yang menentukan)
  const DEFAULT_POS = { lat: -6.2886, lng: 106.7179, label: 'Tangerang Selatan', source: 'default' };
  const BATAL = ['Dibatalkan', 'Kedaluwarsa'];
  const addMin = (hhmm, m) => { const [h, mm] = String(hhmm).split(':').map(Number); const t = h * 60 + mm + m; return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`; };
  const monthKey = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  const layananOf = (p) => String((p && p.layanan) || 'online');

  function kuota() {
    const mine = myRows('Booking').filter((b) => b.mode === 'online' && BATAL.indexOf(b.status) < 0);
    const now = monthKey(new Date());
    return {
      percobaan: Math.max(0, GRATIS_PERCOBAAN - mine.filter((b) => b.gratis === 'percobaan').length),
      bulanan: Math.max(0, GRATIS_BULANAN - mine.filter((b) => b.gratis === 'bulanan' && monthKey(b.created_at) === now).length)
    };
  }
  // Pesanan lewat batas bayar → Kedaluwarsa, slot dilepas (server juga melakukan hal yang sama)
  function expireLocal() {
    let changed = false;
    myRows('Booking').forEach((b) => {
      if (b.status === 'Menunggu pembayaran' && b.bayar_batas && new Date(b.bayar_batas) < new Date()) {
        b.status = 'Kedaluwarsa'; changed = true;
        const j = S.data.Jadwal.find((x) => x.id === b.jadwal_id); if (j) j.status = 'tersedia';
      }
    });
    if (changed) persist();
  }
  const bookingLink = (b) => (!b ? '#/riwayat' : b.status === 'Terjadwal' ? '#/chat/' + b.id : '#/bayar/' + b.id);

  function jarakKm(a, b) {
    const R = 6371, rad = (x) => (x * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtKm = (km) => (km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1).replace('.', ',') + ' km');
  const proPos = (p) => (p && p.lat && p.lng ? { lat: Number(p.lat), lng: Number(p.lng) } : null);
  const mapsUrl = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.lat + ',' + p.lng)}`;
  function ambilLokasi() {
    return new Promise((ok) => {
      if (!navigator.geolocation) return ok(Object.assign({ err: 'Perangkat tidak mendukung GPS.' }, DEFAULT_POS));
      navigator.geolocation.getCurrentPosition(
        (p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), source: 'gps' }),
        (e) => ok(Object.assign({ err: e.code === 1 ? 'Izin lokasi ditolak.' : 'Lokasi tidak bisa didapat.' }, DEFAULT_POS)),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 });
    });
  }

  /* ---------- Halaman Konsultasi (online / offline) ---------- */
  V.konsul = function (mode) {
    mode = mode === 'offline' ? 'offline' : 'online';
    expireLocal();
    topbar({ title: 'Konsultasi ' + mode }); tabbar('home');
    const head = `<h1 class="h-lg">Bantuan yang tepat, di waktu yang kamu butuhkan.</h1>
      <div class="seg"><button data-m="online" class="${mode === 'online' ? 'on' : ''}">Online</button><button data-m="offline" class="${mode === 'offline' ? 'on' : ''}">Offline</button></div>`;
    if (mode === 'online') {
      const k = kuota(); const gratis = k.percobaan + k.bulanan;
      const v = render(`${head}
        <div class="price-card mt"><div><div class="eyebrow">Konsultasi online</div><div class="pc-price">${rupiah(TARIF.online.harga)}<small>/sesi</small></div>
          <div class="pc-feat">${ic('clock')}30 menit · ${ic('seno')}Chat · ${ic('phone')}Telepon</div></div><span class="icon-bubble">${ic('video')}</span></div>
        <div class="quota ${gratis ? '' : 'empty-q'}">${ic('heart')}<div>${gratis
          ? `<b>Kamu punya ${gratis} sesi gratis</b><span>${k.percobaan ? `${k.percobaan} dari ${GRATIS_PERCOBAAN} percobaan pengguna baru` : 'Percobaan pengguna baru sudah terpakai'} · ${k.bulanan ? '1 gratis bulan ini' : 'gratis bulan ini terpakai'}</span>`
          : `<b>Sesi gratis bulan ini sudah terpakai</b><span>Sesi berikutnya ${rupiah(TARIF.online.harga)}. Kuota gratis baru tiap tanggal 1.</span>`}</div></div>
        <h2 class="h-md">Profesional untukmu</h2>
        <div class="stack">${pros().filter((p) => layananOf(p).includes('online')).map((p) => `<a class="pro" href="#/jadwal/${p.id}/online" style="display:block"><div class="row" style="align-items:flex-start"><span class="ava">${esc(initials(p.nama.replace(/^dr\.?\s*/i, '')))}</span>
          <div class="grow"><div class="name">${esc(p.nama)}</div><div class="role">${esc(p.peran)}${p.pengalaman ? ' · ' + esc(p.pengalaman) + ' th' : ''}</div><div class="topic">${esc(p.topik)}</div></div></div>
          <div class="foot"><span class="price">${gratis ? '<span class="free">Gratis</span>' : rupiah(TARIF.online.harga)}</span><span class="btn ghost sm">Pilih jadwal</span></div></a>`).join('')}</div>
        <p class="small center mt">Privat, aman, dan tanpa menghakimi.</p>`);
      v.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => go('#/konsul/' + b.dataset.m)));
      return;
    }
    // ---- OFFLINE: cari dokter/psikiater terdekat ----
    const st = S.ui.konsulOff || (S.ui.konsulOff = { filter: 'Semua', pos: null });
    const draw = () => {
      const pos = st.pos || DEFAULT_POS;
      let list = pros().filter((p) => layananOf(p).includes('offline') && proPos(p)).map((p) => ({ p, km: jarakKm(pos, proPos(p)) }));
      if (st.filter !== 'Semua') list = list.filter((x) => (st.filter === 'Psikiater' ? /psikiater/i.test(x.p.peran) : !/psikiater/i.test(x.p.peran)));
      list.sort((a, b) => a.km - b.km);
      const v = render(`${head}
        <div class="price-card mt"><div><div class="eyebrow">Konsultasi tatap muka</div><div class="pc-price">${rupiah(TARIF.offline.harga)}<small>/sesi</small></div>
          <div class="pc-feat">${ic('clock')}50 menit · ${ic('hospital')}Di klinik terdekat</div></div><span class="icon-bubble">${ic('hospital')}</span></div>
        <div class="loc-bar">${ic('pin')}<div class="grow">${st.pos && st.pos.source === 'gps'
          ? `<b>Lokasimu terdeteksi</b><span>Akurasi ±${st.pos.acc} m · diurutkan dari yang terdekat</span>`
          : `<b>${st.pos && st.pos.err ? esc(st.pos.err) : 'Cari yang terdekat darimu'}</b><span>Sementara diurutkan dari ${DEFAULT_POS.label}</span>`}</div>
          <button class="btn sm" id="gps">${st.loading ? 'Mencari…' : st.pos && st.pos.source === 'gps' ? 'Perbarui' : 'Pakai GPS'}</button></div>
        <div class="chips-row">${['Semua', 'Psikolog', 'Psikiater'].map((f) => `<button class="fchip ${st.filter === f ? 'on' : ''}" data-f="${f}">${f}</button>`).join('')}</div>
        <div class="stack mt-s">${list.length ? list.map(({ p, km }) => `<a class="pro" href="#/jadwal/${p.id}/offline" style="display:block">
          <div class="row" style="align-items:flex-start"><span class="ava">${esc(initials(p.nama.replace(/^dr\.?\s*/i, '')))}</span>
          <div class="grow"><div class="row between" style="gap:8px"><div class="name">${esc(p.nama)}</div><span class="dist">${fmtKm(km)}</span></div>
          <div class="role">${esc(p.peran)}${p.pengalaman ? ' · ' + esc(p.pengalaman) + ' th pengalaman' : ''}</div>
          <div class="topic">${ic('pin')}${esc(p.klinik)} · ${esc(p.kota)}</div></div></div>
          <div class="foot"><span class="price">${rupiah(TARIF.offline.harga)}</span><span class="btn ghost sm">Lihat jadwal</span></div></a>`).join('') : '<div class="empty">Belum ada profesional di kategori ini.</div>'}</div>
        <p class="small center mt">Data dokter & klinik pada prototipe ini adalah contoh (dummy).</p>`);
      v.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => go('#/konsul/' + b.dataset.m)));
      v.querySelectorAll('.fchip').forEach((b) => (b.onclick = () => { st.filter = b.dataset.f; draw(); }));
      $('#gps', v).onclick = async () => { st.loading = true; draw(); st.pos = await ambilLokasi(); st.loading = false; if (st.pos.err) toast(st.pos.err + ' Memakai lokasi perkiraan.'); if (location.hash === '#/konsul/offline') draw(); };
    };
    draw();
    // kalau izin lokasi sudah pernah diberikan, langsung pakai GPS
    if (!st.pos && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then((r) => { if (r.state === 'granted') $('#gps') && $('#gps').click(); }).catch(() => {});
  };

  /* ---------- Pilih jadwal ---------- */
  V.jadwal = function (proId, mode) {
    mode = mode === 'offline' ? 'offline' : 'online';
    expireLocal();
    const p = proBy(proId);
    if (!p) return go('#/konsul/' + mode);
    topbar({ title: 'Pilih jadwal', fallback: '#/konsul/' + mode }); tabbar('home');
    const today = ymd();
    const slots = S.data.Jadwal.filter((j) => j.profesional_id === p.id && String(j.status).toLowerCase() === 'tersedia' && j.tanggal > today && String(j.mode).toLowerCase().includes(mode))
      .sort((a, b) => (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai));
    const days = [...new Set(slots.map((s) => s.tanggal))].slice(0, 10);
    let day = days[0], sel = null;
    const k = kuota();
    const gratis = mode === 'online' ? (k.percobaan ? 'percobaan' : k.bulanan ? 'bulanan' : '') : '';
    const pos = (S.ui.konsulOff && S.ui.konsulOff.pos) || DEFAULT_POS;
    const v = render(`<div class="card row" style="align-items:flex-start"><span class="ava lg">${esc(initials(p.nama.replace(/^dr\.?\s*/i, '')))}</span>
        <div class="grow"><div style="font-weight:700;font-size:16px">${esc(p.nama)}</div><div class="small" style="color:var(--primary);margin:3px 0">${esc(p.peran)} · sesi ${TARIF[mode].durasi} menit</div>
        <div class="small">${mode === 'offline' ? `${ic('pin')} ${esc(p.klinik)} · ${proPos(p) ? fmtKm(jarakKm(pos, proPos(p))) : ''}` : 'Online · chat & telepon'}</div></div></div>
      <h2 class="h-md">Jadwal tersedia</h2>
      ${days.length ? `<div class="day-scroll">${days.map((d) => { const dt = parseYmd(d); return `<button class="dchip" data-d="${d}"><small>${dt.toLocaleDateString('id-ID', { weekday: 'short' })}</small><b>${dt.getDate()}</b><small>${dt.toLocaleDateString('id-ID', { month: 'short' })}</small></button>`; }).join('')}</div>
        <div class="time-grid" id="tg"></div>` : '<div class="empty">Belum ada jadwal tersedia. Coba profesional lain atau cek lagi nanti.</div>'}
      <div class="sum-card mt"><div class="row between"><span>Biaya konsultasi</span><b>${gratis ? `<s>${rupiah(TARIF[mode].harga)}</s> <span class="free">Gratis</span>` : rupiah(TARIF[mode].harga)}</b></div>
        ${gratis ? `<div class="small mt-s">${gratis === 'percobaan' ? `Memakai 1 dari ${k.percobaan} sisa sesi percobaan pengguna baru.` : 'Memakai sesi gratis bulan ini.'}</div>` : `<div class="small mt-s">${mode === 'offline' ? 'Bayar lewat QRIS atau Virtual Account setelah memilih jadwal. Batas bayar 1 jam.' : 'Kuota gratismu sudah terpakai. Bayar lewat QRIS atau Virtual Account.'}</div>`}</div>
      <fieldset class="needs mt"><legend>Kebutuhan khusus <small>(opsional)</small></legend>
        <label class="chk"><input type="checkbox" name="need" value="Juru bahasa isyarat (BISINDO)"> Juru bahasa isyarat (BISINDO)</label>
        ${mode === 'offline' ? `<label class="chk"><input type="checkbox" name="need" value="Akses kursi roda"> Akses kursi roda</label>
        <label class="chk"><input type="checkbox" name="need" value="Datang dengan pendamping"> Datang dengan pendamping</label>` : '<label class="chk"><input type="checkbox" name="need" value="Lebih nyaman lewat chat (tanpa telepon)"> Lebih nyaman lewat chat (tanpa telepon)</label>'}
        <label class="chk"><input type="checkbox" name="need" value="Butuh dokumen huruf besar / dibacakan"> Butuh materi huruf besar / dibacakan</label>
      </fieldset>
      <button class="btn mt" id="ok" disabled>Oke, pilih jadwal</button>`);
    const drawTimes = () => {
      v.querySelectorAll('.dchip').forEach((b) => b.classList.toggle('on', b.dataset.d === day));
      const tg = $('#tg', v); if (!tg) return;
      tg.innerHTML = slots.filter((s) => s.tanggal === day).map((s) => `<button class="tchip ${s.id === sel ? 'on' : ''}" data-id="${s.id}">${jam(s.jam_mulai)}<small>–${jam(mode === 'online' ? addMin(s.jam_mulai, 30) : s.jam_selesai)}</small></button>`).join('');
      tg.querySelectorAll('.tchip').forEach((b) => (b.onclick = () => { sel = b.dataset.id; drawTimes(); $('#ok', v).disabled = false; }));
    };
    v.querySelectorAll('.dchip').forEach((b) => (b.onclick = () => { day = b.dataset.d; sel = null; $('#ok', v).disabled = true; drawTimes(); }));
    drawTimes();
    $('#ok', v).onclick = async () => {
      const s = S.data.Jadwal.find((j) => j.id === sel); if (!s) return;
      const btn = $('#ok', v); btn.disabled = true; btn.textContent = 'Memproses…';
      const kebutuhan = Array.from(v.querySelectorAll('input[name=need]:checked')).map((x) => x.value).join('; ');
      let row = { id: uid('B'), user_id: S.user.user_id, profesional_id: p.id, jadwal_id: s.id, mode, kebutuhan, created_at: nowIso() };
      try {
        if (API) {
          const j = await apiPost({ action: 'append', sheet: 'Booking', row });
          row = j.data;
        } else {
          Object.assign(row, { tanggal: s.tanggal, durasi: String(TARIF[mode].durasi), jam: `${s.jam_mulai}-${mode === 'online' ? addMin(s.jam_mulai, 30) : s.jam_selesai}`, gratis,
            biaya: String(gratis ? 0 : TARIF[mode].harga), status: gratis ? 'Terjadwal' : 'Menunggu pembayaran',
            bayar_batas: gratis ? '' : new Date(Date.now() + BATAS_BAYAR_MENIT * 60e3).toISOString() });
        }
      } catch (err) {
        toast(err.message || 'Gagal memesan jadwal.');
        if (/diambil/.test(err.message || '')) { s.status = 'dipesan'; persist(); }
        return V.jadwal(proId, mode);
      }
      S.data.Booking.push(row); s.status = 'dipesan'; persist();
      logActivity('konsul', 'Konsultasi ' + mode, `${p.nama} · ${fmtDM(parseYmd(row.tanggal))} ${jam(s.jam_mulai)}${row.gratis ? ' · gratis' : ''}`, row.id);
      if (row.status === 'Terjadwal') { toast('Jadwal gratis berhasil dipesan ✓'); go('#/chat/' + row.id); }
      else go('#/bayar/' + row.id);
    };
  };

  /* ---------- Profil dokter + pembayaran (QRIS / VA dummy) ---------- */
  const BANKS = [['BCA', '39358'], ['BNI', '98820'], ['BRI', '12610'], ['Mandiri', '89022']];
  const vaNumber = (bookingId, kode) => { let h = 0; for (const c of bookingId) h = (h * 31 + c.charCodeAt(0)) >>> 0; return kode + String(h).padStart(10, '0').slice(-10) + ''; };
  function fakeQR(seed) {
    // Pola mirip QR dari hash kode pesanan — DUMMY, tidak bisa dipindai untuk membayar
    const N = 29; let h = 2166136261;
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    let cells = '';
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#16264A"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#16264A"/>`;
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    return `<svg viewBox="-2 -2 ${N + 4} ${N + 4}" class="qr" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><g fill="#16264A">${cells}</g>${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}</svg>`;
  }
  const readImage = (file) => new Promise((ok, no) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { ok({ w: img.naturalWidth, h: img.naturalHeight, url }); };
    img.onerror = () => no(new Error('File gambar tidak bisa dibaca.'));
    img.src = url;
  });

  V.bayar = function (id) {
    expireLocal();
    const b = myRows('Booking').find((x) => x.id === id);
    if (!b) { toast('Pesanan tidak ditemukan.'); return go('#/riwayat'); }
    const p = proBy(b.profesional_id) || { nama: 'Dokter', peran: '' };
    topbar({ title: b.status === 'Menunggu pembayaran' ? 'Pembayaran' : 'Detail pesanan', fallback: '#/riwayat' }); tabbar('home');
    const si = sesiInfo(b);
    const pos = (S.ui.konsulOff && S.ui.konsulOff.pos) || DEFAULT_POS;
    const profile = `<div class="prof">
        <span class="ava xl">${esc(initials(p.nama.replace(/^dr\.?\s*/i, '')))}</span>
        <h1>${esc(p.nama)}</h1><div class="prof-role">${esc(p.peran)}</div>
        <div class="prof-badges">${p.pengalaman ? `<span>${ic('shield')}${esc(p.pengalaman)} th pengalaman</span>` : ''}${p.str ? `<span>${ic('file')}${esc(p.str)}</span>` : ''}</div>
        ${p.bio ? `<p>${esc(p.bio)}</p>` : ''}
        ${p.topik ? `<div class="prof-topics">${String(p.topik).split('·').map((t) => `<span>${esc(t.trim())}</span>`).join('')}</div>` : ''}
      </div>
      ${b.mode === 'offline' && proPos(p) ? `<div class="card mt-s row" style="align-items:flex-start">${ic('hospital')}<div class="grow"><div style="font-weight:600">${esc(p.klinik)}</div><div class="small">${esc(p.alamat_klinik)}, ${esc(p.kota)} · ${fmtKm(jarakKm(pos, proPos(p)))}</div>
        <a class="link" style="font-size:13px" target="_blank" rel="noopener" href="${mapsUrl(p)}">Buka di Google Maps →</a></div></div>` : ''}
      <div class="sum-card mt-s">
        <div class="eyebrow">Ringkasan pesanan · #${esc(b.id)}</div>
        <div class="kv2"><span>Jadwal</span><b>${esc(si.label)}</b></div>
        <div class="kv2"><span>Layanan</span><b>Konsultasi ${esc(b.mode)} · ${esc(b.durasi || TARIF[b.mode].durasi)} menit</b></div>
        ${b.kebutuhan ? `<div class="kv2"><span>Kebutuhan khusus</span><b>${esc(b.kebutuhan)}</b></div>` : ''}
        <div class="kv2 total"><span>Total</span><b>${Number(b.biaya) ? rupiah(b.biaya) : 'Gratis'}</b></div>
      </div>`;

    if (b.status === 'Terjadwal') {
      render(`<div class="paid-banner">${ic('check')}<div><b>${Number(b.biaya) ? 'Pembayaran berhasil' : 'Jadwal terkonfirmasi'}</b><span>${Number(b.biaya) ? 'Bukti pembayaran sudah terverifikasi.' : 'Sesi gratis dipakai.'}</span></div></div>
        ${profile}
        ${b.mode === 'offline' ? `<div class="note mt-s">${ic('info')}<div>Tunjukkan kode <b>#${esc(b.id)}</b> ke resepsionis ${esc(p.klinik || 'klinik')} dan datang 10 menit sebelum jadwal.</div></div>` : ''}
        <a class="btn mt" href="#/chat/${esc(b.id)}">${b.mode === 'online' ? 'Masuk ruang konsultasi' : 'Chat dengan dokter'}</a>
        <a class="btn ghost" href="#/riwayat">Lihat di Riwayat</a>`);
      return;
    }
    if (b.status !== 'Menunggu pembayaran') {
      render(`<div class="paid-banner fail">${ic('clock')}<div><b>${b.status === 'Kedaluwarsa' ? 'Waktu pembayaran habis' : 'Pesanan dibatalkan'}</b><span>Jadwal sudah dilepas untuk pasien lain.</span></div></div>
        ${profile}<a class="btn mt" href="#/jadwal/${esc(p.id)}/${esc(b.mode)}">Pilih jadwal lagi</a>`);
      return;
    }

    const v = render(profile + payHTML('Batalkan pesanan'));
    mountPay(v, {
      id: b.id, amount: b.biaya, batas: b.bayar_batas,
      successText: 'Jadwalmu sudah terkonfirmasi.', nextLabel: 'Lihat pesanan', next: () => V.bayar(id), reload: () => V.bayar(id),
      cancelText: `Jadwal ${si.label} akan dilepas untuk pasien lain.`,
      onExpired: () => { expireLocal(); toast('Waktu pembayaran habis. Jadwal dilepas.'); V.bayar(id); },
      onStale: () => expireLocal(),
      submit: async ({ file, dataUrl, hash, metode }) => {
        if (API) return (await apiPost({ action: 'bukti', booking_id: b.id, tipe: file.type, data: dataUrl.split(',')[1], hash, metode })).data;
        if (new Date(b.bayar_batas) < new Date()) throw new Error('Waktu pembayaran habis. Jadwal sudah dilepas — silakan pilih jadwal lagi.');
        return { status: 'Terjadwal', metode_bayar: metode, bukti_hash: hash, dibayar_at: nowIso() };
      },
      onPaid: (patchRow, metode) => { Object.assign(b, patchRow); persist(); logActivity('konsul', 'Pembayaran berhasil', `${p.nama} · ${rupiah(b.biaya)} · ${metode}`, b.id); },
      cancel: async () => {
        if (API) await apiPost({ action: 'batal', booking_id: b.id });
        b.status = 'Dibatalkan'; const j = S.data.Jadwal.find((x) => x.id === b.jadwal_id); if (j) j.status = 'tersedia'; persist();
      }
    });
  };

  /* ---------- Panel pembayaran (QRIS / VA dummy + bukti) — dipakai konsultasi & obat ---------- */
  const payHTML = (cancelLabel) => `
      <div class="pay-timer" id="timer">${ic('clock')}<span>Selesaikan pembayaran dalam <b id="cd">--:--</b></span></div>
      <h2 class="h-md">Metode pembayaran</h2>
      <div class="seg" role="tablist"><button data-t="qris" class="on" role="tab">QRIS</button><button data-t="va" role="tab">Virtual Account</button></div>
      <div id="pay" class="mt-s"></div>
      <h2 class="h-md">Bukti pembayaran</h2>
      <label class="drop" id="drop"><input type="file" id="bf" accept="image/png,image/jpeg,image/webp" aria-label="Unggah bukti pembayaran">
        <div id="dropin">${ic('image')}<b>Unggah bukti pembayaran</b><span>Foto/screenshot JPG atau PNG · maks 5 MB<br>Pastikan nominal & waktu transaksi terlihat jelas</span></div></label>
      <button class="btn mt" id="kirim" disabled>Kirim &amp; verifikasi</button>
      <button class="btn ghost" id="batal">${cancelLabel}</button>
      <p class="small center mt">Prototipe: QRIS & VA di atas adalah <b>dummy</b> — jangan transfer uang sungguhan.</p>`;

  function mountPay(v, cfg) {
    const st = { tab: 'qris', bank: 'BCA', file: null, img: null };
    const amount = rupiah(cfg.amount);
    const drawPay = () => {
      v.querySelectorAll('[data-t]').forEach((x) => { x.classList.toggle('on', x.dataset.t === st.tab); x.setAttribute('aria-selected', x.dataset.t === st.tab); });
      if (st.tab === 'qris') {
        $('#pay', v).innerHTML = `<div class="qris-card"><div class="qris-top"><b>QRIS</b><span>DUMMY</span></div>
          <div class="qris-m">SEHATIN GROUP</div><div class="small">NMID: ID10DUMMY${esc(cfg.id.slice(-6))}</div>${fakeQR(cfg.id)}
          <div class="qris-amt">${amount}</div><div class="small">Pindai dengan aplikasi e-wallet / m-banking (simulasi)</div></div>`;
      } else {
        const kode = BANKS.find((x) => x[0] === st.bank)[1]; const no = vaNumber(cfg.id, kode);
        $('#pay', v).innerHTML = `<div class="chips-row">${BANKS.map(([n]) => `<button class="fchip ${st.bank === n ? 'on' : ''}" data-bank="${n}">${n}</button>`).join('')}</div>
          <div class="va-card"><div class="small">Nomor Virtual Account ${esc(st.bank)} (dummy)</div><div class="va-no">${no.replace(/(\d{4})(?=\d)/g, '$1 ')}</div>
          <button class="btn ghost sm" id="copy">${ic('file')} Salin nomor</button>
          <div class="kv2 total" style="margin-top:14px"><span>Total transfer</span><b>${amount}</b></div>
          <ol class="steps"><li>Buka m-banking ${esc(st.bank)} → Transfer → Virtual Account.</li><li>Masukkan nomor VA di atas, cek nama <b>SEHATIN GROUP</b>.</li><li>Bayar sesuai total, lalu screenshot bukti transfer.</li></ol></div>`;
        $('#pay', v).querySelectorAll('[data-bank]').forEach((x) => (x.onclick = () => { st.bank = x.dataset.bank; drawPay(); }));
        $('#copy', v).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(no) : Promise.reject()).then(() => toast('Nomor VA disalin'), () => toast(no)); };
      }
    };
    v.querySelectorAll('[data-t]').forEach((x) => (x.onclick = () => { st.tab = x.dataset.t; drawPay(); }));
    drawPay();

    // hitung mundur batas bayar
    const tick = () => {
      const left = new Date(cfg.batas) - Date.now();
      if (left <= 0) { clearInterval(timer); cfg.onExpired(); return; }
      $('#cd', v).textContent = `${pad(Math.floor(left / 60000))}:${pad(Math.floor(left / 1000) % 60)}`;
      $('#timer', v).classList.toggle('warn', left < 5 * 60e3);
    };
    const timer = setInterval(() => { if (!document.body.contains(v) || !$('#cd', v)) return clearInterval(timer); tick(); }, 1000);
    tick();
    S.ui.cleanup = () => clearInterval(timer);

    const bf = $('#bf', v);
    bf.onchange = async () => {
      const f = bf.files[0]; if (!f) return;
      const reset = (msg) => { st.file = null; bf.value = ''; $('#kirim', v).disabled = true; toast(msg); };
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return reset('Bukti pembayaran harus berupa gambar JPG atau PNG.');
      if (f.size > 5 * 1024 * 1024) return reset('Ukuran gambar maksimal 5 MB.');
      try { st.img = await readImage(f); } catch (e) { return reset(e.message); }
      st.file = f;
      $('#dropin', v).innerHTML = `<img src="${st.img.url}" alt="Pratinjau bukti pembayaran"><b>${esc(f.name)}</b><span>${fileSize(f.size)} · ${st.img.w}×${st.img.h}px · ketuk untuk ganti</span>`;
      $('#drop', v).classList.add('has');
      $('#kirim', v).disabled = false;
    };
    $('#kirim', v).onclick = async () => {
      if (!st.file) return;
      const steps = ['Membaca bukti pembayaran', `Mencocokkan nominal ${amount}`, 'Memeriksa rekening tujuan SEHATIN GROUP'];
      const sh = openSheet(`<h3>Memverifikasi pembayaran…</h3><ul class="verify" aria-live="polite">${steps.map((s, i) => `<li data-i="${i}"><i></i>${esc(s)}</li>`).join('')}</ul><div id="vres" aria-live="assertive"></div>`);
      sh.el.onclick = null; // jangan tertutup saat diproses
      const mark = (i, cls) => { const li = sh.el.querySelector(`[data-i="${i}"]`); if (li) li.className = cls; };
      const fail = (msg) => {
        sh.el.querySelectorAll('li:not(.done)').forEach((li) => { li.className = 'skip'; });
        $('#vres', sh.el).innerHTML = `<div class="note warn mt">${ic('info')}<div><b>Verifikasi gagal.</b><br>${esc(msg)}</div></div><button class="btn mt" id="vclose">Unggah ulang</button>`;
        $('#vclose', sh.el).onclick = () => sh.close();
      };
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      try {
        mark(0, 'run'); await wait(900);
        // cek kualitas gambar (dummy OCR): terlalu kecil = tidak terbaca
        if (Math.min(st.img.w, st.img.h) < 300) { mark(0, 'bad'); return fail('Gambar terlalu kecil atau buram, nominal tidak terbaca. Unggah screenshot asli dengan resolusi lebih tinggi.'); }
        mark(0, 'done'); mark(1, 'run');
        const dataUrl = await readB64(st.file);
        const hash = await sha(dataUrl);
        if (!API && [...myRows('Booking'), ...myRows('Pesanan_Obat')].some((x) => x.bukti_hash === hash && x.id !== cfg.id)) { await wait(700); mark(1, 'bad'); return fail('Bukti pembayaran ini sudah pernah dipakai untuk pesanan lain.'); }
        const metode = st.tab === 'qris' ? 'QRIS' : 'VA ' + st.bank;
        const [patchRow] = await Promise.all([cfg.submit({ file: st.file, dataUrl, hash, metode }), wait(900)]);
        mark(1, 'done'); mark(2, 'run'); await wait(800); mark(2, 'done');
        cfg.onPaid(patchRow, metode);
        $('#vres', sh.el).innerHTML = `<div class="paid-banner mt">${ic('check')}<div><b>Pembayaran terverifikasi</b><span>${esc(cfg.successText)}</span></div></div><button class="btn mt" id="vok">${esc(cfg.nextLabel)}</button>`;
        $('#vok', sh.el).onclick = () => { sh.close(); cfg.next(); };
      } catch (err) {
        sh.el.querySelectorAll('li.run').forEach((li) => { li.className = 'bad'; });
        fail(err.message || 'Terjadi kesalahan, coba lagi.');
        if (/habis|dibatalkan|lunas/i.test(err.message || '')) { cfg.onStale && cfg.onStale(); $('#vclose', sh.el).textContent = 'Tutup'; $('#vclose', sh.el).onclick = () => { sh.close(); cfg.reload(); }; }
      }
    };
    $('#batal', v).onclick = () => {
      const sh = openSheet(`<h3>Batalkan pesanan?</h3><p class="small" style="font-size:13.5px;margin-bottom:18px">${esc(cfg.cancelText)}</p>
        <button class="btn pill" id="yes">Ya, batalkan</button><button class="btn ghost" data-close>Kembali</button>`);
      $('#yes', sh.el).onclick = async () => {
        try { await cfg.cancel(); } catch (e) { toast(e.message); return; }
        sh.close(); toast('Pesanan dibatalkan.'); cfg.reload();
      };
    };
  }

  /* ---------- Panggilan (tampilan seperti WA, hanya sampai berdering) ---------- */
  function startCall(o) {
    const el = document.createElement('div');
    el.className = 'call';
    el.innerHTML = `<div class="call-top">${ic('lock')}<span>Panggilan privat Sehatin</span></div>
      <div class="call-mid"><div class="call-ava"><i></i><i></i><span>${esc(initials(o.name.replace(/^dr\.?\s*/i, '')))}</span></div>
        <h2>${esc(o.name)}</h2><div class="call-st" id="cst">Memanggil…</div><div class="call-kind"><span id="ckind">${o.video ? 'Panggilan video' : 'Panggilan suara'}</span> · ${esc(o.role)}</div></div>
      <div class="call-btns">
        <button data-k="spk" class="on" aria-label="Speaker">${ic('speaker')}<small>Speaker</small></button>
        <button data-k="vid" class="${o.video ? 'on' : ''}" aria-label="Video">${ic('video')}<small>Video</small></button>
        <button data-k="mic" aria-label="Bisukan">${ic('mic')}<small>Bisukan</small></button>
        <button data-k="end" class="end" aria-label="Akhiri">${ic('phone')}<small>Akhiri</small></button></div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    // nada sambung (425 Hz, 1 detik bunyi / 4 detik jeda — seperti di Indonesia)
    let ctx = null, gain = null, osc = null, sound = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      osc = ctx.createOscillator(); gain = ctx.createGain();
      osc.frequency.value = 425; gain.gain.value = 0; osc.connect(gain).connect(ctx.destination); osc.start();
    } catch (e) { ctx = null; }
    let t = 0, done = false;
    const beat = setInterval(() => {
      t++;
      if (t === 2) { $('#cst', el).textContent = 'Berdering…'; announce('Berdering'); }
      if (t >= 2 && (t - 2) % 5 === 0) cue('ring');
      if (ctx && t >= 2) { const on = sound && (t - 2) % 5 === 0; gain.gain.setTargetAtTime(on ? 0.12 : 0, ctx.currentTime, 0.02); if (on) setTimeout(() => gain && gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02), 1000); }
      if (t >= 32) finish('Tidak dijawab', 'tidak dijawab');
    }, 1000);
    function finish(label, logTxt) {
      if (done) return; done = true; clearInterval(beat);
      $('#cst', el).textContent = label;
      try { osc && osc.stop(); ctx && ctx.close(); } catch (e) { /* abaikan */ }
      if (logTxt && o.onEnd) o.onEnd(logTxt);
      setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 250); }, 1100);
    }
    el.querySelectorAll('.call-btns button').forEach((b) => (b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'end') return finish('Panggilan diakhiri', 'dibatalkan');
      b.classList.toggle('on');
      if (k === 'spk') { sound = b.classList.contains('on'); if (!sound && gain) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02); }
      if (k === 'vid') $('#ckind', el).textContent = b.classList.contains('on') ? 'Panggilan video' : 'Panggilan suara';
    }));
    const prevCleanup = S.ui.cleanup;
    S.ui.cleanup = () => { finish('', ''); prevCleanup && prevCleanup(); };
  }

  /* ---------- Panel dokter (#/dokter) ---------- */
  const DOC_KEY = 'sehatin_dokter';
  // "Ingat saya" dokter → localStorage, selain itu sessionStorage
  const docSess = () => { for (const st of [sessionStorage, localStorage]) { try { const x = JSON.parse(st.getItem(DOC_KEY) || 'null'); if (x && x.token) return x; } catch (e) { /* abaikan */ } } return null; };
  const docCred = (sess) => ({ dok_id: sess.proId, dok_token: sess.token });
  S.docMsgs = {};

  V.dokter = async function () {
    tabbar('none');
    if (!API) { topbar('none'); render(`<h1 class="h-lg">Panel dokter</h1><div class="note warn">${ic('shield')}<div>Panel dokter butuh koneksi ke Apps Script. Isi API_URL di config.js dulu.</div></div>`); return; }
    const sess = docSess();
    if (!sess) {
      topbar('none');
      const v = render(authShell(`<form class="auth-card" id="f" novalidate>
          <div class="center" style="margin-bottom:6px"><span class="badge">Khusus tenaga profesional</span></div>
          <h1>Masuk Dokter</h1><p class="auth-sub">Masuk untuk melihat jadwal dan membalas pesan pasien Anda.</p>
          ${inField('user', 'username', 'Username', 'text', 'Contoh: nadia', 'autocomplete="username" autocapitalize="none"')}
          ${inField('lock', 'password', 'Password', 'password', 'Masukkan password', 'autocomplete="current-password"')}
          <div class="auth-row"><label class="chk"><input type="checkbox" name="ingat"> Ingat saya di perangkat ini</label></div>
          <button class="btn pill" id="go">Masuk</button></form>
        <p class="auth-alt" style="font-size:12.5px;color:var(--muted)">Lupa password? Hubungi admin Sehatin.</p>`));
      wireEyes(v);
      $('#f', v).onsubmit = async (e) => {
        e.preventDefault(); const f = new FormData(e.target);
        const username = String(f.get('username') || '').trim(), password = String(f.get('password') || '');
        if (!username || !password) return toast('Isi username dan password dulu.');
        const btn = $('#go', v); busyBtn(btn, true, 'Memproses…');
        try {
          const j = await apiPost({ action: 'dokterLogin', username, password });
          const d = { proId: j.data.dokter.id, nama: j.data.dokter.nama, token: j.data.token };
          (f.get('ingat') ? localStorage : sessionStorage).setItem(DOC_KEY, JSON.stringify(d));
          toast(`Selamat datang, ${d.nama}`);
          V.dokter();
        } catch (err) { busyBtn(btn, false, 'Masuk'); toast(err.message && err.message.length < 80 ? err.message : 'Gagal masuk. Coba lagi.'); }
      };
      return;
    }
    const el = $('#topbar'); el.style.display = ''; el.className = 'topbar home';
    el.innerHTML = `<span class="brand"><img src="assets/icon.png" alt="">Sehatin <span class="badge" style="margin-left:4px">Dokter</span></span><button class="link" id="lo">Keluar</button>`;
    $('#lo').onclick = () => {
      apiPost(Object.assign({ action: 'dokterLogout' }, docCred(sess))).catch(() => {});
      [sessionStorage, localStorage].forEach((st) => { try { st.removeItem(DOC_KEY); } catch (e) { /* abaikan */ } });
      V.dokter();
    };
    render('<div class="empty">Memuat daftar pasien…</div>');
    let list = [];
    try { const j = await apiGet(Object.assign({ action: 'dokter' }, docCred(sess))); list = j.data.Booking; S.docList = list; if (j.data.Profesional.length) S.data.Profesional = j.data.Profesional; }
    catch (e) { if (docSess()) toast('Gagal memuat data. Periksa koneksi.'); return; }
    const p = proBy(sess.proId) || { nama: sess.nama || '' };
    const now = ymd();
    list = list.filter((b) => ['Dibatalkan', 'Kedaluwarsa'].indexOf(b.status) < 0);
    const aktif = list.filter((b) => b.tanggal >= now).sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam));
    const lewat = list.filter((b) => b.tanggal < now).sort((a, b) => (b.tanggal + b.jam).localeCompare(a.tanggal + a.jam));
    const item = (b) => { const si = sesiInfo(b); const unread = b.pengirim_terakhir === 'pasien';
      return `<a class="list-item" href="#/dokter/chat/${esc(b.id)}"><span class="icon-bubble">${ic(b.mode === 'offline' ? 'hospital' : 'video')}</span><div class="grow"><div class="t">${esc(b.nama_pasien)} ${unread ? '<span class="badge belum">Pesan baru</span>' : ''}${b.status === 'Menunggu pembayaran' ? '<span class="badge selesai">Belum dibayar</span>' : ''}</div>
        ${b.kebutuhan ? `<div class="s need-s">${ic('a11y')} ${esc(b.kebutuhan)}</div>` : ''}
        <div class="s">${esc(fmtDM(si.start))} · ${esc(String(b.jam).split('-').map(jam).join('–'))} · ${esc(b.mode)}</div>${b.pesan_terakhir ? `<div class="s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b.pengirim_terakhir === 'dokter' ? 'Anda: ' : ''}${esc(b.pesan_terakhir)}</div>` : ''}</div><span class="chev">${ic('chev')}</span></a>`; };
    render(`<div class="eyebrow">${esc(p.nama)}</div><h1 class="h-lg">Pasien Anda</h1>
      <h2 class="h-md">Jadwal mendatang</h2><div class="stack">${aktif.length ? aktif.map(item).join('') : '<div class="empty">Belum ada jadwal.</div>'}</div>
      ${lewat.length ? `<h2 class="h-md">Sesi sebelumnya</h2><div class="stack">${lewat.map(item).join('')}</div>` : ''}
      <button class="btn ghost mt" onclick="location.reload()">Muat ulang</button>`);
  };

  V.dokterChat = async function (bookingId) {
    const sess = docSess(); if (!sess || !API) return go('#/dokter');
    tabbar('none');
    render('<div class="empty">Memuat percakapan…</div>');
    let b;
    try { const j = await apiGet(Object.assign({ action: 'chat', booking_id: bookingId }, docCred(sess))); b = j.data.booking; S.docMsgs[bookingId] = mergeMsgs([], j.data.messages); }
    catch (e) { toast('Gagal memuat percakapan.'); return go('#/dokter'); }
    const info = (S.docList || []).find((x) => x.id === bookingId);
    chatRoom({
      booking: b, me: 'dokter', dok: docCred(sess), otherName: info ? info.nama_pasien : 'Pasien', otherRole: 'Pasien · konsultasi ' + b.mode, fallback: '#/dokter',
      emptyText: 'Belum ada pesan dari pasien.',
      messages: () => S.docMsgs[bookingId],
      add: (row) => { S.docMsgs[bookingId].push(row); },
      poll: async () => {
        const last = S.docMsgs[bookingId].filter((m) => !m._pending).map((m) => m.created_at).sort().pop() || '';
        const j = await apiGet(Object.assign({ action: 'chat', booking_id: b.id, since: last }, docCred(sess)));
        mergeMsgs(S.docMsgs[bookingId], j.data.messages);
      }
    });
  };

  /* =================== Aksesibilitas ♿ =================== */
  // Pengaturan disimpan di perangkat (berlaku juga sebelum login)
  const A11Y_KEY = 'sehatin_a11y';
  const A11Y_DEFAULT = { teks: 1, kontras: false, gelap: false, font: false, suara: false, sentuh: false, isyarat: false, besar: false, sederhana: false, tenang: false, seen: false };
  const A11Y = (() => { try { return Object.assign({}, A11Y_DEFAULT, JSON.parse(localStorage.getItem(A11Y_KEY) || '{}')); } catch (e) { return Object.assign({}, A11Y_DEFAULT); } })();
  const a11ySave = () => { try { localStorage.setItem(A11Y_KEY, JSON.stringify(A11Y)); } catch (e) { /* abaikan */ } };

  function a11yApply() {
    const h = document.documentElement;
    h.style.zoom = A11Y.teks === 1 ? '' : String(A11Y.teks);
    [['kontras', 'a11y-contrast'], ['gelap', 'a11y-dark'], ['font', 'a11y-font'], ['besar', 'a11y-big'], ['sederhana', 'a11y-simple'], ['tenang', 'a11y-calm']]
      .forEach(([k, c]) => h.classList.toggle(c, !!A11Y[k]));
    if (A11Y.sederhana) h.classList.add('a11y-calm');
    if (A11Y.font && !document.getElementById('font-atkinson')) {
      const l = document.createElement('link'); l.id = 'font-atkinson'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';
      document.head.appendChild(l);
    }
    const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = A11Y.gelap ? '#0F1724' : '#1F5BD8';
  }

  // ---- Suara (text-to-speech bawaan browser, bahasa Indonesia) ----
  const canSpeak = () => 'speechSynthesis' in window;
  let idVoice = null;
  const pickVoice = () => { if (!canSpeak()) return; const vs = speechSynthesis.getVoices(); idVoice = vs.find((v) => /^id|ind/i.test(v.lang)) || null; };
  if (canSpeak()) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, force) {
    if (!canSpeak() || (!force && !A11Y.suara && !A11Y.sentuh)) return;
    const t = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 1500); if (!t) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; if (idVoice) u.voice = idVoice; u.rate = 0.95;
    speechSynthesis.speak(u);
  }
  // Pengumuman untuk screen reader (selalu) + pemandu suara (kalau aktif)
  function announce(text, speakIt = true) {
    const live = $('#a11y-live'); if (live) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 30); }
    if (speakIt && A11Y.suara) speak(text);
  }
  // Isyarat visual & getar (untuk pengguna tuli / tunarungu)
  function cue(kind) {
    if (!A11Y.isyarat) return;
    try { navigator.vibrate && navigator.vibrate(kind === 'ring' ? [400, 200, 400] : kind === 'phase' ? 120 : 200); } catch (e) { /* abaikan */ }
    document.body.classList.remove('a11y-flash'); void document.body.offsetWidth; document.body.classList.add('a11y-flash');
  }
  function readPage() {
    const h = ($('#topbar h1') || {}).textContent || '';
    const body = Array.from($('#view').querySelectorAll('h1,h2,h3,p,li,.t,.s,.name,.role,.price,b,label,.btn,.small'))
      .filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden=true]')).map((el) => el.innerText.trim()).filter(Boolean);
    const uniq = body.filter((x, i) => body.indexOf(x) === i);
    speak([h, ...uniq].join('. '), true);
  }
  // "Baca saat disentuh": sentuh teks/tombol apa pun → dibacakan (klik tetap berjalan)
  document.addEventListener('click', (e) => {
    if (!A11Y.sentuh) return;
    const el = e.target.closest('button,a,h1,h2,h3,p,li,label,.t,.s,.msg,.price,.kv2,.small,b,span');
    if (!el || el.closest('#a11y-panel-skip')) return;
    const txt = el.getAttribute('aria-label') || el.innerText;
    if (txt) { speak(txt, true); el.classList.add('a11y-read'); setTimeout(() => el.classList.remove('a11y-read'), 900); }
  }, true);

  // ---- Tombol melayang & panel ----
  function a11yFab() {
    if ($('#a11y-fab')) return;
    const b = document.createElement('button');
    b.id = 'a11y-fab'; b.type = 'button'; b.setAttribute('aria-label', 'Pengaturan aksesibilitas'); b.title = 'Aksesibilitas';
    b.innerHTML = ic('a11y');
    b.onclick = a11yPanel;
    document.body.appendChild(b);
  }
  const sw = (k, label, hint) => `<button type="button" class="a11y-sw" role="switch" aria-checked="${!!A11Y[k]}" data-k="${k}"><span class="grow"><b>${label}</b><small>${hint}</small></span><i aria-hidden="true"></i></button>`;
  function a11yPanel() {
    A11Y.seen = true; a11ySave(); const ban = $('#a11y-banner'); if (ban) ban.remove();
    const s = openSheet(`<div class="row between"><h3 style="margin:0">Aksesibilitas</h3><button type="button" class="btn ghost sm" data-close>Selesai</button></div>
      <p class="small" style="margin:6px 0 4px">Atur tampilan & suara sesuai kebutuhanmu. Tersimpan di perangkat ini.</p>
      <div class="a11y-sec"><div class="a11y-h">${ic('eye')}<b>Penglihatan</b><span>tunanetra, katarak, low vision</span></div>
        <div class="a11y-size" role="group" aria-label="Ukuran teks">${[[1, 'A', 'Normal'], [1.15, 'A+', 'Besar'], [1.3, 'A++', 'Sangat besar']].map(([z, l, n]) => `<button type="button" data-z="${z}" class="${A11Y.teks === z ? 'on' : ''}" aria-pressed="${A11Y.teks === z}" aria-label="Ukuran teks ${n}"><span style="font-size:${13 * z}px">${l}</span><small>${n}</small></button>`).join('')}</div>
        ${sw('kontras', 'Kontras tinggi', 'Teks hitam pekat, garis tegas')}
        ${sw('gelap', 'Mode gelap', 'Mengurangi silau, nyaman untuk katarak')}
        ${sw('font', 'Huruf mudah dibaca', 'Huruf Atkinson Hyperlegible, lebih renggang')}
        ${sw('suara', 'Pemandu suara', 'Membacakan nama halaman, hasil, dan latihan napas')}
        ${sw('sentuh', 'Baca saat disentuh', 'Sentuh teks atau tombol untuk mendengarnya')}
        <button type="button" class="btn ghost mt-s" id="a11y-read">${ic('speaker')} Bacakan halaman ini</button>
        ${canSpeak() ? '' : '<p class="small">Browser ini belum mendukung fitur suara.</p>'}
        <p class="small" style="margin-top:8px">Sehatin juga bisa dipakai dengan pembaca layar bawaan HP (TalkBack / VoiceOver).</p></div>
      <div class="a11y-sec"><div class="a11y-h">${ic('ear')}<b>Pendengaran</b><span>tuli, tunarungu</span></div>
        ${sw('isyarat', 'Isyarat visual & getar', 'Layar berkedip & HP bergetar untuk pesan baru, panggilan, dan latihan napas')}
        <p class="small">Saat memesan konsultasi, kamu bisa meminta <b>juru bahasa isyarat (BISINDO)</b> atau memilih konsultasi lewat chat.</p></div>
      <div class="a11y-sec"><div class="a11y-h">${ic('hand')}<b>Gerak</b><span>motorik, tremor</span></div>
        ${sw('besar', 'Tombol & area sentuh besar', 'Lebih mudah ditekan')}</div>
      <div class="a11y-sec"><div class="a11y-h">${ic('brain')}<b>Fokus</b><span>kognitif, disleksia, mudah lelah</span></div>
        ${sw('sederhana', 'Mode sederhana', 'Tampilan lebih ringkas, menu lebih besar')}
        ${sw('tenang', 'Kurangi animasi', 'Tanpa gerakan dan efek berkedip')}</div>
      <button type="button" class="btn ghost" id="a11y-reset">Kembalikan ke pengaturan awal</button>`);
    s.el.querySelector('.sheet').id = 'a11y-panel-skip';
    s.el.querySelectorAll('.a11y-sw').forEach((b) => (b.onclick = () => {
      const k = b.dataset.k; A11Y[k] = !A11Y[k]; b.setAttribute('aria-checked', A11Y[k]);
      a11ySave(); a11yApply();
      if (k === 'suara' && A11Y.suara) speak('Pemandu suara aktif.', true);
      if (k === 'isyarat' && A11Y.isyarat) cue('test');
      announce(`${b.querySelector('b').textContent} ${A11Y[k] ? 'aktif' : 'nonaktif'}`, false);
    }));
    s.el.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => {
      A11Y.teks = Number(b.dataset.z); a11ySave(); a11yApply();
      s.el.querySelectorAll('[data-z]').forEach((x) => { const on = Number(x.dataset.z) === A11Y.teks; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    }));
    $('#a11y-read', s.el).onclick = () => { s.close(); setTimeout(readPage, 250); };
    $('#a11y-reset', s.el).onclick = () => { Object.assign(A11Y, A11Y_DEFAULT, { seen: true }); a11ySave(); a11yApply(); s.close(); toast('Pengaturan aksesibilitas dikembalikan.'); };
  }
  const a11yBanner = () => (A11Y.seen ? '' : `<div class="a11y-banner" id="a11y-banner" role="region" aria-label="Bantuan aksesibilitas">${ic('a11y')}<div class="grow"><b>Butuh bantuan melihat, membaca, atau mendengar?</b><span>Atur ukuran teks, suara, dan isyarat getar.</span></div>
    <button type="button" class="btn sm" id="a11y-open">Atur</button><button type="button" class="x" id="a11y-x" aria-label="Tutup">×</button></div>`);
  function wireBanner(v) {
    const o = $('#a11y-open', v); if (o) o.onclick = a11yPanel;
    const x = $('#a11y-x', v); if (x) x.onclick = () => { A11Y.seen = true; a11ySave(); $('#a11y-banner').remove(); };
  }

  a11yApply();

  /* =================== Router =================== */
  const ROUTES = [
    [/^\/?$/, () => V.home()],
    [/^\/fitur$/, () => V.fitur()],
    [/^\/mood(?:\/(\w+))?$/, (m) => V.mood(m[1])],
    [/^\/refleksi\/(.+)$/, (m) => V.refleksi(m[1])],
    [/^\/jurnal$/, () => V.jurnal()],
    [/^\/konsul(?:\/(\w+))?$/, (m) => V.konsul(m[1])],
    [/^\/jadwal\/([^/]+)(?:\/(\w+))?$/, (m) => V.jadwal(m[1], m[2])],
    [/^\/obat$/, () => V.obat()],
    [/^\/lacak\/(.+)$/, (m) => V.lacak(m[1])],
    [/^\/terima\/(.+)$/, (m) => V.terima(m[1])],
    [/^\/diterima\/(.+)$/, (m) => V.diterima(m[1])],
    [/^\/lapor\/(.+)$/, (m) => V.lapor(m[1])],
    [/^\/laporan\/(.+)$/, (m) => V.laporan(m[1])],
    [/^\/edukasi$/, () => V.edukasi()],
    [/^\/artikel\/(.+)$/, (m) => V.artikel(m[1])],
    [/^\/meditasi$/, () => V.meditasi()],
    [/^\/napas$/, () => V.napas()],
    [/^\/komunitas$/, () => V.komunitas()],
    [/^\/komunitas\/(.+)$/, (m) => V.komunitasInfo(m[1])],
    [/^\/seno$/, () => V.seno()],
    [/^\/riwayat$/, () => V.riwayat()],
    [/^\/insight$/, () => V.insight()],
    [/^\/profil$/, () => V.profil()],
    [/^\/chat\/(.+)$/, (m) => V.chat(m[1])],
    [/^\/bayar\/(.+)$/, (m) => V.bayar(m[1])],
    [/^\/bayar-obat\/(.+)$/, (m) => V.bayarObat(m[1])]
  ];
  const DOC_ROUTES = [
    [/^\/dokter$/, () => V.dokter()],
    [/^\/dokter\/chat\/(.+)$/, (m) => V.dokterChat(m[1])]
  ];
  S.ui.navCount = 0;
  function route() {
    routeInner();
    // umumkan halaman untuk pembaca layar / pemandu suara
    setTimeout(() => {
      const h = ($('#topbar h1') || $('#view h1') || {}).textContent || 'Sehatin';
      document.title = h.trim() + ' · Sehatin';
      announce('Halaman ' + h.trim());
    }, 350);
  }
  function routeInner() {
    if (S.ui.cleanup) { S.ui.cleanup(); S.ui.cleanup = null; }
    document.querySelectorAll('.sheet-wrap').forEach((x) => x.remove());
    $('#view').classList.remove('chat-view');
    S.ui.navCount++;
    const path = decodeURIComponent((location.hash || '#/').slice(1));
    for (const [re, fn] of DOC_ROUTES) { const m = path.match(re); if (m) return fn(m); }
    if (!S.user) {
      if (path === '/daftar') return V.daftar();
      const rm = path.match(/^\/reset\/(.+)$/); if (rm) return V.reset(rm[1]);
      if (path !== '/masuk') { history.replaceState(null, '', '#/masuk'); }
      return V.masuk();
    }
    if (/^\/(masuk|daftar)$/.test(path)) { history.replaceState(null, '', '#/'); return V.home(); }
    const rr = path.match(/^\/reset\/(.+)$/); if (rr) return V.reset(rr[1]);
    for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) return fn(m); }
    V.home();
  }

  /* =================== Start =================== */
  restore();
  a11yFab();
  window.addEventListener('hashchange', route);
  route();
  bootstrap().then(() => { if (API && S.user && !/^#\/(dokter|chat)/.test(location.hash)) route(); });
})();
