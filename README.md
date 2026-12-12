# Our Little Story — Website Anniversary

HTML5 + CSS3 + Vanilla JS + GSAP + ScrollTrigger + Lenis (semua library sudah ada di `js/vendor/`, tanpa build step).

## Menjalankan secara lokal
Buka folder ini di terminal, lalu salah satu:
- `python3 -m http.server 8000` → buka http://localhost:8000
- atau VS Code → ekstensi **Live Server** → *Open with Live Server*

(Disarankan lewat server lokal, bukan klik dua kali `index.html`, supaya musik dan font berjalan normal. Font Google butuh internet.)

## Yang perlu kamu edit
| Yang diganti | Lokasi |
|---|---|
| Nama kamu, nama pasangan, tanggal anniversary | `js/main.js` → objek `CONFIG` di bagian atas |
| Musik | taruh file `assets/audio/music.mp3` (atau ubah `CONFIG.music.src`); volume awal `CONFIG.music.volume` (0.3) |
| Foto | ganti file di `assets/images/` dengan nama yang sama, atau ubah atribut `src` di `index.html` |
| Caption foto | tag `<figcaption>` di section Memories dan Album (`index.html`) |
| Cerita awal (Section 2) | paragraf `.lede` di `#beginning` |
| Timeline: tanggal, judul, deskripsi | tiap `<article class="tl__item">` di `#journey` |
| Isi surat | `<div class="paper__body">` di `#letter` (tambah/kurangi `<p>`) |
| Teks berjalan (marquee) | `<span>` di dalam `#loop` |
| Posisi crop foto | atribut `data-pos="x% y%"` pada `<img>` |

## Pemetaan foto dari ZIP
| File asli | Nama baru | Dipakai di |
|---|---|---|
| cover_candidate_1774692222211.png | hero.jpg | Hero |
| cover_candidate_1774692233741.png | closing.jpg | Penutup |
| IMG-20251221-WA0094.jpg | first-meet.jpg | Our Beginning |
| IMG_20251213_150212.jpg | memory-01.jpg | Memories, Timeline |
| IMG_20251213_163547.jpg | memory-02.jpg | Memories, Album, Marquee |
| IMG_20260217_225833.jpg | memory-03.jpg | Memories, Timeline, Album |
| IMG_20260328_172152.jpg | memory-04.jpg | Memories, Timeline |
| IMG_20251213_145826.jpg | memory-05.jpg | Memories, Marquee |
| WhatsApp Image …22.04.54.jpeg | memory-06.jpg | Memories, Album, Marquee |
| WhatsApp Image …22.04.54 (1).jpeg | moment-01.jpg | Album, Marquee (tepi hitam dipangkas) |
| WhatsApp Image …22.05.40.jpeg | moment-02.jpg | Album (tepi hitam dipangkas) |
| 1_20260128_144730_0000.png | moment-03.jpg | Timeline |
| WhatsApp Image …22.04.53.jpeg | moment-04.jpg | Timeline, Marquee |

Foto di ZIP kamu tidak diubah; semua file di sini adalah salinan yang sudah dikompres (maks. 1400 px, hero/penutup 1920 px). Dua video di ZIP tidak dipakai.

## Catatan teknis
- Lenis dan ScrollTrigger disinkronkan lewat satu ticker GSAP (`js/main.js`).
- `prefers-reduced-motion`: Lenis, marquee, tilt, dan animasi scroll dimatikan, semua konten tetap tampil.
- Tilt 3D hanya aktif di perangkat dengan mouse. Gambar di bawah layar memakai `loading="lazy"`.
- Klik foto di Memories untuk lightbox; tutup dengan Esc, tombol ×, atau klik latar.
