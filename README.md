# TekDigi T1 — Laman Pembelajaran Interaktif Teknologi dan Digital Tingkatan 1

Laman web pembelajaran interaktif untuk mata pelajaran **Teknologi dan Digital Tingkatan 1 (KSSM, DSKP 2025)**, disusun berdasarkan DSKP dan buku teks. Dibina untuk digunakan oleh **guru** (paparan skrin besar, nota guru, alat bilik darjah) dan **murid** (simulasi kendiri, misi pasukan, kuiz).

## Kandungan

| Halaman | Isi utama |
|---|---|
| `index.html` | Halaman utama, pilihan projek, kemajuan murid |
| `projek1.html` — **Penyiasat Muda** | Detektif kerosakan & borang digital, analisis data (carta + CSV), PPE & keselamatan, galeri 47 bahan/alatan, simulasi **pena ujian**, **plag 3 pin**, **paip PVC**, **meja murid**, kalkulator kos, penjana laporan |
| `projek2.html` — **Promo Saji** | 7 nutrien, simulasi **Pinggan Suku-Suku Separuh**, pencari bahaya dapur, penganalisis menu, padanan peralatan, kos seunit, simulasi **sandwic telur**, pemilih media, **studio poster** beretika, analisis maklum balas |
| `projek3.html` — **Adiwira Digital** | Konsep & Model MDA, jenis permainan, simulator masa skrin, simulator **IPO**, pembina GDD, penjejak **pseudokod + carta alir** (jujukan/ulangan/pilihan), lakaran UI, teka-teki **kod blok**, **pemburu pepijat**, permainan **Tangkap Pisang**, manual pengguna & borang maklum balas |
| `ai.html` — **Misi AI** | Kegunaan & etika AI, pembina prompt 5 elemen, doktor prompt |
| `guru.html` — **Sudut Guru** | Pemasa, pemilih nama rawak, penjana kumpulan, papan mata, peta DSKP → aktiviti, cadangan PdP |
| `modul-projek1.html` — **Modul Guru Projek 1** | Panduan PdPc Minggu 2–15: 6 unit + PBD, nota isi, Misi Pasukan, lembaran kerja, skema jawapan (boleh dibuka/tutup), rubrik, lampiran; boleh dicetak. Dijana daripada `_penjana_modul/` |
| `modul-projek2.html` — **Modul Guru Projek 2** | Panduan PdPc Minggu 16–28: 6 unit + PBD untuk Teknologi Makanan (makanan sihat, sanitasi, kos, amali sandwic, promosi beretika, inovasi AI & maklum balas). Dijana daripada `_penjana_modul/` |
| `modul-projek3.html` — **Modul Guru Projek 3** | Panduan PdPc Minggu 29–40: 6 unit + PBD untuk Pengaturcaraan (MDA, IPO, GDD, algoritma, kod blok Scratch, nyahpepijat, pelancaran & maklum balas). Dijana daripada `_penjana_modul/` |

## Ciri

- 100% statik (HTML/CSS/JS tulen) — tiada pelayan, tiada log masuk, tiada pangkalan data.
- Mesra telefon, tablet & projektor; mod gelap/terang; teks besar; **Mod Guru**.
- Seret & lepas berfungsi dengan tetikus dan sentuhan.
- Kemajuan & skor kuiz disimpan dalam `localStorage` pelayar sahaja.

## Jalankan secara setempat

```bash
python -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

## Nota

Kandungan diringkaskan untuk tujuan pengajaran dan pembelajaran berdasarkan DSKP dan buku teks Teknologi dan Digital Tingkatan 1 (KPM). Semua ilustrasi dan simulasi dilukis semula menggunakan SVG/Canvas.
