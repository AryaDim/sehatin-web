# SEHATIN — Mental Wellness Web

Web app SEHATIN (sesuai mockup) — HTML/CSS/JS murni, tanpa build.
Data disimpan di Google Sheets lewat Google Apps Script, di-hosting di Netlify, update lewat GitHub.

```
sehatin-web/
├── index.html          # kerangka halaman
├── style.css           # tampilan (warna & komponen sesuai mockup)
├── app.js              # semua halaman + logika (router hash: #/mood, #/jurnal, dst)
├── config.js           # ← TEMPEL URL APPS SCRIPT DI SINI
├── netlify.toml        # setting Netlify (publish folder root)
├── assets/             # logo, icon, favicon
└── apps-script/Code.gs # backend → paste ke Apps Script spreadsheet
```

## 1. Siapkan spreadsheet + Apps Script
1. Buka spreadsheet SEHATIN → **Extensions → Apps Script**.
2. Hapus isi `Code.gs`, paste isi `apps-script/Code.gs`, **Save**.
3. Pilih fungsi **`setupSheets`** → **Run** → izinkan akses.
   Ini bikin tab: `Users, Mood, Jurnal, Profesional, Jadwal, Booking, Pesanan_Obat, Laporan_Alamat, Aktivitas, Artikel, Komunitas` + data contoh.
4. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy URL `.../exec` → tempel ke `config.js`:
   ```js
   API_URL: "https://script.google.com/macros/s/XXXX/exec",
   ```
6. Kalau nanti `Code.gs` diubah: **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (URL tetap sama).

> Opsional: bikin trigger mingguan untuk `tambahJadwal14Hari` (Triggers → Add trigger → Time-driven → Week timer) biar slot jadwal konsultasi selalu ada.

## 2. Upload ke GitHub
```bash
cd sehatin-web
git init
git add .
git commit -m "SEHATIN v1"
git branch -M main
git remote add origin https://github.com/USERNAME/sehatin-web.git
git push -u origin main
```
(Atau pakai GitHub Desktop / upload file lewat web github.com → *Add file → Upload files*.)

## 3. Deploy di Netlify
1. app.netlify.com → **Add new site → Import an existing project → GitHub** → pilih repo `sehatin-web`.
2. Build command: *(kosongkan)* · Publish directory: `.` → **Deploy**.
3. Setiap `git push` ke `main` → Netlify otomatis update web.

## Kelola konten dari spreadsheet (tanpa coding)
| Tab | Yang bisa diubah |
|---|---|
| Profesional | nama, peran, topik, harga, lokasi offline, `aktif` TRUE/FALSE |
| Jadwal | slot per profesional: `tanggal` (yyyy-mm-dd), `jam_mulai`, `mode` (online / offline / online,offline), `status` (tersedia/dipesan) |
| Artikel | judul, kategori, durasi, kutipan, isi (`## Judul bagian`, daftar `1. ...`), `unggulan` TRUE → jadi bacaan pilihan |
| Komunitas | nama, jadwal, `link_wa` (link undangan grup), aturan dipisah `|` |
| Pesanan_Obat | ubah kolom `status`: Dikonfirmasi → Disiapkan → Diantar → Sampai |
| Laporan_Alamat | update `status` tindak lanjut |

## Akun pengguna (v1.1)
- Halaman **Masuk**, **Daftar**, **Lupa kata sandi** sesuai mockup 2.
- Kata sandi disimpan sebagai *hash* (bukan teks asli) di tab **Users**; setiap login dapat token sesi (maks. 5 perangkat).
- **Ingat saya** dicentang → tetap masuk walau browser ditutup. Tidak dicentang → keluar otomatis saat browser ditutup.
- **Lupa kata sandi** mengirim email dari akun Google pemilik Apps Script (kuota ±100 email/hari) berisi tautan `/#/reset/...` (berlaku 1 jam).
  Isi `SITE_URL` di `Code.gs` dengan alamat Netlify supaya tautannya selalu benar.

## Aksesibilitas ♿ (v1.4)
- **Tombol ♿** di pojok kanan bawah semua halaman (termasuk halaman Masuk), menu **Profil → Aksesibilitas**, dan sapaan "Butuh bantuan…?" saat pertama buka.
- **Penglihatan** (tunanetra, katarak, low vision): ukuran teks A/A+/A++, kontras tinggi, mode gelap, huruf mudah dibaca (Atkinson Hyperlegible), **pemandu suara** (membacakan halaman, notifikasi, latihan napas), **baca saat disentuh**, tombol "Bacakan halaman ini". Kompatibel dengan TalkBack/VoiceOver (label, tombol "Lewati ke konten utama", pengumuman halaman).
- **Pendengaran** (tuli, tunarungu): isyarat visual (layar berkedip) & getar untuk pesan baru, panggilan, dan latihan napas.
- **Gerak**: tombol & area sentuh besar. **Fokus**: mode sederhana & kurangi animasi.
- **Kebutuhan khusus saat booking**: juru bahasa isyarat (BISINDO), akses kursi roda, pendamping, chat tanpa telepon, materi huruf besar — tersimpan di kolom `kebutuhan` tab Booking dan tampil di panel dokter.
- Pengaturan tersimpan di perangkat (localStorage), berlaku sebelum maupun sesudah login.

## Update v1.3
- **Pesan obat:** setelah konsultasi psikiater → rincian harga (obat Rp150.000 + ongkir Rp15.000) → bayar QRIS/VA dummy + bukti → apotek menyiapkan → lacak. Harga diatur di `Code.gs` (`HARGA_OBAT`, `ONGKIR_OBAT`).
- **Komunitas:** tombol gabung membuka grup WhatsApp (kolom `link_wa` di tab Komunitas; kalau kosong pakai `LINK_KOMUNITAS`).
- **Meditasi:** 4 musik penenang (hujan, ombak, ambient, mangkuk meditasi) yang dibuat langsung di browser — tanpa file audio & bebas hak cipta. Ada volume, timer tidur, dan pemutar mini di semua halaman.

## Konsultasi online & offline (v1.2)
| | Online | Offline |
|---|---|---|
| Tarif | Rp25.000 / sesi | Rp180.000 / sesi |
| Durasi | 30 menit | 50 menit |
| Fitur | Chat + telepon/video (tampilan panggilan, sampai berdering) | Tatap muka di klinik, cari terdekat via GPS |
| Gratis | 3x percobaan akun baru + 1x tiap bulan | – |

- Tarif, durasi, kuota gratis, dan batas bayar diatur di bagian atas `Code.gs` (`HARGA_ONLINE`, `GRATIS_PERCOBAAN`, dst.) dan dihitung **di server**.
- Alur offline: Konsultasi → Offline → **Pakai GPS** → pilih dokter → pilih jadwal → **Oke** → profil dokter + pembayaran
  (**QRIS & VA dummy**) → unggah bukti → verifikasi otomatis (dummy) → lunas.
- Pesanan yang belum dibayar dilepas otomatis setelah 1 jam (status `Kedaluwarsa`).
- Verifikasi dummy menolak: gambar < 300 px (buram), bukan JPG/PNG, > 5 MB, bukti yang sama dipakai dua kali, atau waktu bayar habis.
- Bukti bayar tersimpan di Google Drive folder *SEHATIN Bukti Pembayaran* (privat).
- Data 8 dokter/psikolog offline di Tangerang & Tangerang Selatan adalah **fiktif** (tab Profesional, kolom `lat`/`lng` untuk jarak).

## Ruang chat konsultasi
- **Pasien:** Riwayat → kartu *Jadwal mendatang* → **Masuk ruang chat**. Ada emoji 😊, lampiran 📎 (PDF/JPG/PNG maks 5 MB), dan ⓘ informasi konsultasi.
- Lampiran disimpan **privat** di Google Drive folder *SEHATIN Lampiran Chat* — hanya bisa dibuka pasien itu & dokter (lewat Apps Script, tidak ada link publik).
- **Dokter:** buka `/#/dokter` di alamat web → login pakai akun dokter → pilih pasien → balas (bisa kirim lampiran juga).
  Tiap dokter **hanya melihat pasien & chat miliknya sendiri**.
- Akun dokter dikelola di tab **Profesional** di spreadsheet (kolom `username`, `password`). Username = nama depan dokter.
  Password **jangan** ditulis di repo/README ini — repo GitHub bersifat publik.
- Kolom `password` & `sesi` tidak pernah dikirim ke web pasien. Kosongkan kolom `sesi` untuk memaksa semua perangkat dokter itu keluar.
- Pesan baru dicek tiap ±4 detik. Status header: **Online** saat jam sesi berlangsung, selain itu *Terjadwal* / *Sesi selesai*.

## Catatan
- `config.js` dengan `API_URL` kosong = **mode demo** (data cuma di browser). Bagus buat presentasi offline.
- Login pakai **kode akun** (lihat Profil) — tanpa password. Cukup untuk prototipe/tugas, **bukan** untuk data pasien sungguhan:
  data mood & jurnal tersimpan di spreadsheet yang bisa dibaca pemilik sheet.
- Seno = pendamping berbasis skrip (bukan AI generatif). Kalau user menulis kata-kata krisis, Seno langsung menampilkan nomor darurat 112 dan layanan kesehatan jiwa 119 ext. 8 (bisa diganti di `config.js`).
