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
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* =================== Seed (mode demo) =================== */
  function seedJadwal(pros, days = 14) {
    const slots = [['10:00', '10:50'], ['13:00', '13:50'], ['19:00', '19:50']];
    const rows = [];
    pros.forEach((p) => {
      for (let d = 1; d <= days; d++) {
        const dt = new Date(); dt.setDate(dt.getDate() + d);
        if (dt.getDay() === 0) continue;
        const t = ymd(dt);
        slots.forEach((s) => rows.push({
          id: `J-${p.id}-${t.replace(/-/g, '')}-${s[0].replace(':', '')}`, profesional_id: p.id, tanggal: t,
          jam_mulai: s[0], jam_selesai: s[1], mode: s[0] === '19:00' ? 'online' : 'online,offline', status: 'tersedia'
        }));
      }
    });
    return rows;
  }
  const RULES = 'Jaga kerahasiaan cerita anggota.|Dengarkan tanpa menghakimi.|Jangan membagikan saran obat.|Hormati batas dan kenyamanan bersama.';
  function seedContent() {
    const Profesional = [
      { id: 'P01', nama: 'Nadia Putri, M.Psi.', peran: 'Psikolog klinis', topik: 'Stres · relasi · pengembangan diri', harga: '180000', lokasi_offline: 'Klinik Sehatin, Jakarta Selatan', aktif: 'TRUE' },
      { id: 'P02', nama: 'dr. Arga Pratama, Sp.KJ', peran: 'Psikiater', topik: 'Kecemasan · evaluasi medis', harga: '250000', lokasi_offline: 'Klinik Sehatin, Jakarta Selatan', aktif: 'TRUE' }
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
        { id: 'K01', nama: 'Jeda untuk diri', deskripsi: 'Mengelola stres & rutinitas', jadwal: 'Selasa · 19.00 WIB', link_wa: '', aturan: RULES, aktif: 'TRUE' },
        { id: 'K02', nama: 'Bertumbuh bersama', deskripsi: 'Berbagi pengalaman dan saling mendukung', jadwal: 'Sabtu · 10.00 WIB', link_wa: '', aturan: RULES, aktif: 'TRUE' }
      ]
    };
  }
  const EMPTY_USER_DATA = () => ({ Mood: [], Jurnal: [], Booking: [], Pesanan_Obat: [], Laporan_Alamat: [], Aktivitas: [] });

  /* =================== Store =================== */
  const S = {
    user: null,
    data: Object.assign(seedContent(), EMPTY_USER_DATA()),
    online: !!API,
    loaded: false,
    chat: null,
    ui: {}
  };

  function persist() {
    try { localStorage.setItem(LS_DATA, JSON.stringify(S.data)); } catch (e) { /* abaikan */ }
    try { if (S.user) localStorage.setItem(LS_USER, JSON.stringify(S.user)); } catch (e) { /* abaikan */ }
  }
  function restore() {
    try { S.user = JSON.parse(localStorage.getItem(LS_USER) || 'null'); } catch (e) { S.user = null; }
    try {
      const d = JSON.parse(localStorage.getItem(LS_DATA) || 'null');
      if (d && d.Profesional) {
        S.data = Object.assign(seedContent(), EMPTY_USER_DATA(), d);
        if (!API) { // mode demo: perpanjang jadwal kalau sudah lewat
          const future = S.data.Jadwal.filter((j) => j.tanggal > ymd());
          if (future.length < 10) S.data.Jadwal = S.data.Jadwal.concat(seedJadwal(S.data.Profesional).filter((n) => !S.data.Jadwal.some((o) => o.id === n.id)));
        }
      }
    } catch (e) { /* abaikan */ }
  }

  async function apiGet(params) {
    const url = API + '?' + new URLSearchParams(params).toString();
    const r = await fetch(url, { method: 'GET', redirect: 'follow' });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'Gagal memuat');
    return j;
  }
  async function apiPost(body) {
    if (!API) return { ok: true };
    const r = await fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'Gagal menyimpan');
    return j;
  }

  async function bootstrap() {
    if (!API || !S.user) { S.loaded = true; return; }
    try {
      const j = await apiGet({ action: 'bootstrap', user_id: S.user.user_id });
      const d = j.data || {};
      ['Profesional', 'Jadwal', 'Artikel', 'Komunitas'].forEach((k) => { if (Array.isArray(d[k]) && d[k].length) S.data[k] = d[k]; });
      Object.keys(EMPTY_USER_DATA()).forEach((k) => { if (Array.isArray(d[k])) S.data[k] = d[k]; });
      if (d.user) S.user = Object.assign({}, S.user, d.user);
      S.online = true;
      persist();
    } catch (e) {
      S.online = false;
      toast('Tidak terhubung ke server. Menampilkan data tersimpan di perangkat.');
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
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }
  function go(h) { location.hash = h; }
  function back(fallback = '#/') { if (history.length > 1 && S.ui.navCount > 1) history.back(); else go(fallback); }

  function topbar(opts) {
    const el = $('#topbar');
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

  V.onboard = function () {
    topbar('none'); tabbar('none');
    const v = render(`<div class="onboard">
      <img src="assets/logo.png" alt="Sehatin">
      <h1 class="h-lg center">Ruang aman untuk tumbuh, setiap hari.</h1>
      <p class="sub center">Kenalan dulu, yuk. Siapa nama panggilanmu?</p>
      <form id="f">
        <label class="field"><span>NAMA</span><input class="input" name="nama" required maxlength="40" placeholder="cth. Miranda Putri" autocomplete="name"></label>
        <button class="btn" type="submit">Mulai ${'→'}</button>
      </form>
      <p class="small center mt">Sudah punya kode akun? <a class="link" href="#/masuk">Masuk dengan kode</a></p>
      <div class="note mt">${ic('shield')}<div>Catatan perasaanmu bersifat pribadi. Sehatin adalah pendamping, bukan pengganti tenaga profesional.</div></div>
    </div>`);
    $('#f', v).onsubmit = (e) => {
      e.preventDefault();
      const nama = new FormData(e.target).get('nama').trim();
      if (!nama) return;
      S.user = { user_id: uid('U'), nama, alamat: '', created_at: nowIso(), updated_at: nowIso() };
      persist();
      apiPost({ action: 'update', sheet: 'Users', id: S.user.user_id, patch: S.user }).catch(() => {});
      go('#/');
    };
  };

  V.masuk = function () {
    topbar({ title: 'Masuk dengan kode', action: '' }); tabbar('none');
    const v = render(`<h1 class="h-lg">Lanjutkan di perangkat ini.</h1>
      <p class="sub">Masukkan kode akun yang ada di halaman Profil perangkat lamamu.</p>
      <form id="f"><label class="field"><span>KODE AKUN</span><input class="input" name="kode" required placeholder="U-XXXXXXXX" style="text-transform:uppercase"></label>
      <button class="btn">Masuk</button></form>
      ${API ? '' : '<div class="note mt">' + ic('shield') + '<div>Mode demo: data belum tersambung ke server, jadi data dari perangkat lain tidak bisa dimuat.</div></div>'}`);
    $('#f', v).onsubmit = async (e) => {
      e.preventDefault();
      const kode = new FormData(e.target).get('kode').trim().toUpperCase();
      S.user = { user_id: kode, nama: 'Teman Sehatin', alamat: '' };
      Object.assign(S.data, EMPTY_USER_DATA());
      persist();
      await bootstrap();
      persist();
      toast(`Halo lagi, ${firstName(S.user.nama)}!`);
      go('#/');
    };
  };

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

  V.konsul = function (mode) {
    mode = mode === 'offline' ? 'offline' : 'online';
    topbar({ title: 'Konsultasi ' + mode }); tabbar('home');
    const v = render(`<h1 class="h-lg">Bantuan yang tepat, di waktu yang kamu butuhkan.</h1>
      <p class="sub">Terhubung dengan tenaga profesional pilihanmu.</p>
      <div class="seg"><button data-m="online" class="${mode === 'online' ? 'on' : ''}">Online</button><button data-m="offline" class="${mode === 'offline' ? 'on' : ''}">Offline</button></div>
      <div class="note mt" style="align-items:center">${ic(mode === 'online' ? 'video' : 'hospital')}<div><b style="font-size:14px">${mode === 'online' ? 'Dari ruang nyamanmu' : 'Tatap muka, lebih dekat'}</b><br>${mode === 'online' ? 'Video call privat · durasi 50 menit' : esc((pros()[0] || {}).lokasi_offline || 'Klinik Sehatin')}</div></div>
      <h2 class="h-md">Profesional untukmu</h2>
      <div class="stack">${pros().map((p) => `<div class="pro"><div class="row" style="align-items:flex-start"><span class="icon-bubble">${ic(mode === 'online' ? 'heart' : 'hospital')}</span>
        <div><div class="name">${esc(p.nama)}</div><div class="role">${esc(p.peran)}</div><div class="topic">${esc(p.topik)}</div></div></div>
        <div class="foot"><span class="price">${rupiah(p.harga)}</span><a class="btn ghost sm" href="#/jadwal/${p.id}/${mode}">Pilih jadwal</a></div></div>`).join('')}</div>
      <p class="small center mt">Privat, aman, dan tanpa menghakimi.</p>`);
    v.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => go('#/konsul/' + b.dataset.m)));
  };

  V.jadwal = function (proId, mode) {
    mode = mode === 'offline' ? 'offline' : 'online';
    const p = proBy(proId);
    if (!p) return go('#/konsul/' + mode);
    topbar({ title: 'Jadwal konsultasi', fallback: '#/konsul/' + mode }); tabbar('home');
    const today = ymd();
    const slots = S.data.Jadwal.filter((j) => j.profesional_id === p.id && String(j.status).toLowerCase() === 'tersedia' && j.tanggal > today && String(j.mode).toLowerCase().includes(mode))
      .sort((a, b) => (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai)).slice(0, 18);
    let sel = slots[0] ? slots[0].id : null;
    const v = render(`<h1 class="h-lg">Satu langkah menuju perasaan yang lebih baik.</h1>
      <div class="card row mt"><span class="icon-bubble">${ic('heart')}</span><div><div style="font-weight:600">${esc(p.nama)}</div><div class="small">${esc(p.peran)} · sesi 50 menit</div></div></div>
      <h2 class="h-md">Jadwal tersedia</h2>
      <div class="slots" id="slots">${slots.length ? slots.map((s) => `<button class="slot" data-id="${s.id}">${ic('cal')}<div><div class="d">${esc(fmtLong(parseYmd(s.tanggal)))}</div><div class="h">${jam(s.jam_mulai)}–${jam(s.jam_selesai)} WIB</div></div></button>`).join('') : '<div class="empty">Belum ada jadwal tersedia. Coba mode lain atau cek lagi nanti.</div>'}</div>
      <p class="link mt" style="font-size:14px">${mode === 'online' ? 'Online · video call privat' : 'Offline · ' + esc(p.lokasi_offline)}</p>
      <div class="kv"><span>Biaya konsultasi</span><b>${rupiah(p.harga)}</b></div>
      <div class="note">${ic('shield')}<div>Pembayaran dilakukan di klinik / saat sesi dimulai. Kamu bisa membatalkan lewat admin paling lambat 24 jam sebelum sesi.</div></div>
      <button class="btn mt" id="book" ${slots.length ? '' : 'disabled'}>Konfirmasi jadwal</button>
      ${isPsikiater(p) ? '<a class="btn ghost" href="#/obat">Pesan obat setelah sesi konsultasi →</a>' : ''}`);
    const paint = () => v.querySelectorAll('.slot').forEach((b) => b.classList.toggle('on', b.dataset.id === sel));
    v.querySelectorAll('.slot').forEach((b) => (b.onclick = () => { sel = b.dataset.id; paint(); }));
    paint();
    $('#book', v).onclick = () => {
      const s = S.data.Jadwal.find((j) => j.id === sel);
      if (!s) return;
      const row = add('Booking', { id: uid('B'), user_id: S.user.user_id, profesional_id: p.id, jadwal_id: s.id, mode, tanggal: s.tanggal, jam: `${s.jam_mulai}-${s.jam_selesai}`, biaya: p.harga, status: 'Terjadwal', created_at: nowIso() });
      patch('Jadwal', s.id, { status: 'dipesan' });
      logActivity('konsul', 'Konsultasi ' + mode, `${p.nama} · ${fmtDM(parseYmd(s.tanggal))} ${jam(s.jam_mulai)}`, row.id);
      toast('Jadwal konsultasimu sudah tercatat ✓');
      go('#/riwayat');
    };
  };

  V.obat = function () {
    topbar({ title: 'Konfirmasi pesanan' }); tabbar('home');
    const bookings = myRows('Booking').sort(byNewest).filter((b) => isPsikiater(proBy(b.profesional_id)));
    if (!bookings.length) {
      render(`<h1 class="h-lg">Obat dari dokter, langsung ke rumahmu.</h1>
        <p class="sub">Pemesanan obat hanya tersedia setelah kamu berkonsultasi dengan psikiater. Instruksi obat diteruskan langsung oleh dokter — kamu tidak perlu mengunggah resep.</p>
        <div class="note">${ic('shield')}<div>Jangan mengonsumsi obat penenang atau antidepresan tanpa arahan dokter.</div></div>
        <a class="btn mt-l" href="#/konsul/online">Cari jadwal psikiater</a>`);
      return;
    }
    const doc = proBy(bookings[0].profesional_id);
    const v = render(`<h1 class="h-lg">Obat dari dokter, langsung ke rumahmu.</h1>
      <p class="sub">Instruksi obat diteruskan langsung oleh dokter. Kamu tidak perlu mengunggah atau melihat resep.</p>
      <div class="card soft"><div class="eyebrow">Dokter yang menangani</div><div style="font-size:17px;font-weight:600">${esc(doc.nama)}</div><div class="small" style="color:var(--primary)">${esc(doc.peran)} · tindak lanjut konsultasi</div></div>
      <div class="card mt-s"><div class="eyebrow muted">Paket perawatan</div><h3>Obat sesuai instruksi dokter</h3><div class="small">Isi resep dikelola oleh tim medis, tidak ditampilkan.</div></div>
      <div class="card mt-s addr"><div class="eyebrow">Alamat pengiriman</div>
        <label class="field" style="margin:8px 0 0"><textarea class="textarea" id="alamat" style="min-height:90px" placeholder="Nama penerima · alamat lengkap · kode pos">${esc(S.user.alamat || '')}</textarea></label></div>
      <p class="small mt-s">Pastikan alamat tujuan sudah sesuai.</p>
      <div class="kv"><span>Total pesanan<br><small>Termasuk biaya pengiriman</small></span><b>${rupiah(CFG.HARGA_PAKET_OBAT || 165000)}</b></div>
      <button class="btn" id="ok">Konfirmasi pesanan →</button>`);
    $('#ok', v).onclick = () => {
      const alamat = $('#alamat', v).value.trim();
      if (alamat.length < 10) { toast('Isi alamat pengiriman dengan lengkap, ya.'); return; }
      if (alamat !== S.user.alamat) { S.user.alamat = alamat; persist(); patch('Users', S.user.user_id, { alamat, updated_at: nowIso() }, 'user_id'); }
      const eta = new Date(Date.now() + 2 * 3600e3);
      const row = add('Pesanan_Obat', { id: 'SHT-' + Date.now().toString().slice(-6), user_id: S.user.user_id, profesional_id: doc.id, paket: 'Obat sesuai instruksi dokter', alamat, total: CFG.HARGA_PAKET_OBAT || 165000, status: 'Dikonfirmasi', eta: `${hm(eta)}–${hm(new Date(eta.getTime() + 1800e3))} WIB`, waktu_dikonfirmasi: hm(), waktu_disiapkan: '', waktu_diantar: '', waktu_sampai: '', waktu_diterima: '', created_at: nowIso() });
      logActivity('obat', 'Pengiriman obat', 'Pesanan #' + row.id, row.id);
      go('#/lacak/' + row.id);
    };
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

  V.meditasi = function () {
    topbar({ title: 'Jeda untuk dirimu' }); tabbar('home');
    const first = S.data.Artikel[0];
    render(`<h1 class="h-xl" style="margin-bottom:6px">Kembali ke saat ini.</h1>
      <p class="sub">Tidak perlu sempurna. Cukup hadir dan bernapas.</p>
      <div class="breath-preview"><div class="eyebrow">Latihan napas terpandu</div>
        <div class="breath-wrap" style="margin:26px 0 20px"><div class="breath-outer"><div class="breath-mid"><div class="breath-core"><div>${ic('lotus').replace('class="i"', 'class="i" style="width:34px;height:34px"')}<div style="font-weight:600;margin-top:4px">Tenang</div></div></div></div></div></div>
        <p class="center link" style="font-size:12.5px;font-weight:500">Tarik 4 dtk · tahan 4 dtk · hembus 6 dtk</p></div>
      <a class="btn mt" href="#/napas">Mulai latihan napas</a>
      <p class="small mt">Ikuti ritme yang nyaman untukmu.<br>Hentikan latihan jika kamu merasa pusing.</p>
      ${first ? `<a class="list-item mt" href="#/artikel/${first.id}"><span style="color:var(--primary)">${ic('play')}</span><div class="grow t" style="font-weight:500">Jeda singkat untuk pikiranmu</div></a>` : ''}`);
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
    const v = render(`<h1 class="h-xl">Ruang yang aman dimulai dari kita.</h1>
      <p class="link" style="font-size:13px">${esc(k.nama)} · ${esc(k.jadwal)}</p>
      <div class="card mt"><h3 style="font-size:18px">Sebelum bergabung</h3><ul class="rules">${rules.map((r, i) => `<li><b>${pad(i + 1)}</b>${esc(r)}</li>`).join('')}</ul></div>
      <label class="row mt" style="font-size:13.5px;color:var(--ink-2)"><input type="checkbox" id="agree" style="width:18px;height:18px;accent-color:var(--primary)"> Saya setuju dengan aturan komunitas.</label>
      ${k.link_wa ? '<button class="btn mt" id="join" disabled>Gabung via WhatsApp</button>' : '<div class="note mt">' + ic('shield') + '<div>Tautan grup belum tersedia. Admin akan menambahkannya di spreadsheet (kolom link_wa).</div></div>'}
      <a class="btn ghost" href="#/komunitas" style="margin-top:12px">Kembali ke komunitas</a>`);
    const j = $('#join', v);
    if (j) {
      $('#agree', v).onchange = (e) => (j.disabled = !e.target.checked);
      j.onclick = () => { logActivity('komunitas', 'Gabung komunitas', k.nama, k.id); window.open(k.link_wa, '_blank', 'noopener'); };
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
    const up = myRows('Booking').filter((b) => b.tanggal >= today && b.status !== 'Dibatalkan').sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam))[0];
    const acts = myRows('Aktivitas').sort(byNewest);
    const groups = {};
    acts.forEach((a) => { const d = new Date(a.created_at); const k = isNaN(d) ? 'Lainnya' : ymd(d); (groups[k] = groups[k] || []).push(a); });
    const ICON = { mood: 'smile', jurnal: 'notebook', konsul: 'video', obat: 'pill', edukasi: 'book', meditasi: 'lotus', komunitas: 'users' };
    const link = (a) => a.tipe === 'mood' ? '#/insight' : a.tipe === 'jurnal' ? '#/jurnal' : a.tipe === 'obat' ? '#/lacak/' + a.ref : a.tipe === 'edukasi' ? '#/artikel/' + a.ref : a.tipe === 'konsul' ? '#/riwayat' : a.tipe === 'meditasi' ? '#/meditasi' : '#/komunitas';
    const upPro = up && proBy(up.profesional_id);
    render(`<h1 class="h-xl">Setiap langkahmu berarti.</h1>
      <p class="sub">Catatan perjalanan merawat diri, dalam satu tempat.</p>
      ${up ? `<div class="card blue"><div class="eyebrow">Jadwal mendatang · ${esc(up.mode)}</div><div style="font-size:19px;font-weight:700;margin:6px 0">${esc(upPro ? upPro.nama : '-')}</div>
        <div style="font-size:13px;opacity:.9">${esc(fmtLong(parseYmd(up.tanggal)))} · ${esc(String(up.jam).split('-').map(jam).join('–'))} WIB</div>
        <div style="font-size:12px;opacity:.85;margin-top:6px">${up.mode === 'offline' ? esc(upPro ? upPro.lokasi_offline : '') : 'Tautan video call dikirim admin sebelum sesi.'}</div></div>` :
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
      <div class="stack mt">${item('history', 'Riwayat perawatanku', '#/riwayat')}${item('notebook', 'Jurnal pribadiku', '#/jurnal')}${item('smile', 'Insight suasana hati', '#/insight')}${item('users', 'Komunitas dukungan', '#/komunitas')}${item('book', 'Panduan merawat diri', '#/edukasi')}</div>
      <h2 class="h-md">Data diri</h2>
      <form id="f" class="card"><label class="field"><span>NAMA</span><input class="input" name="nama" value="${esc(S.user.nama)}" maxlength="40" required></label>
        <label class="field"><span>ALAMAT PENGIRIMAN</span><textarea class="textarea" name="alamat" style="min-height:80px" placeholder="Alamat lengkap untuk pengiriman obat">${esc(S.user.alamat || '')}</textarea></label>
        <button class="btn">Simpan perubahan</button></form>
      <div class="card mt-s"><div class="eyebrow muted">Kode akun</div><div class="row between"><b style="font-size:15px;letter-spacing:.5px">${esc(S.user.user_id)}</b><button class="btn ghost sm" id="copy">Salin</button></div>
        <p class="small mt-s">Simpan kode ini untuk membuka datamu di perangkat lain. Jangan bagikan ke orang lain.</p></div>
      <button class="btn ghost mt" id="out">Keluar dari perangkat ini</button>
      <p class="small center mt-l">SEHATIN 1.0 · ${S.online ? 'Tersinkron ke server' : API ? 'Offline — data tersimpan di perangkat' : 'Mode demo'} · Dirancang untuk menemanimu</p>`);
    $('#f', v).onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      S.user.nama = String(f.get('nama')).trim() || S.user.nama; S.user.alamat = String(f.get('alamat')).trim(); S.user.updated_at = nowIso();
      persist();
      apiPost({ action: 'update', sheet: 'Users', id: S.user.user_id, patch: { nama: S.user.nama, alamat: S.user.alamat, updated_at: S.user.updated_at } }).catch(() => toast('Gagal sinkron ke server.'));
      toast('Profil tersimpan ✓'); V.profil();
    };
    $('#copy', v).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(S.user.user_id) : Promise.reject()).then(() => toast('Kode akun disalin'), () => toast(S.user.user_id)); };
    $('#out', v).onclick = () => {
      if (!confirm('Keluar dari perangkat ini? Pastikan kamu sudah menyimpan kode akun.')) return;
      localStorage.removeItem(LS_USER); localStorage.removeItem(LS_DATA);
      S.user = null; S.chat = null; S.data = Object.assign(seedContent(), EMPTY_USER_DATA());
      go('#/');
    };
  };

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
    [/^\/masuk$/, () => V.masuk()]
  ];
  S.ui.navCount = 0;
  function route() {
    if (S.ui.cleanup) { S.ui.cleanup(); S.ui.cleanup = null; }
    S.ui.navCount++;
    const path = decodeURIComponent((location.hash || '#/').slice(1));
    if (!S.user) { if (path === '/masuk') return V.masuk(); return V.onboard(); }
    for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) return fn(m); }
    V.home();
  }

  /* =================== Start =================== */
  restore();
  window.addEventListener('hashchange', route);
  route();
  bootstrap().then(() => { if (API && S.user) route(); });
})();
