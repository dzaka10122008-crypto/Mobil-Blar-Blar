# STREET RUSH 3D — Enhanced Graphics Edition

Game simulator mengemudi 3D untuk browser, dibuat dengan Three.js.

## Cara menjalankan
1. Ekstrak ZIP.
2. Buka folder proyek di VS Code.
3. Pastikan internet aktif (Three.js dimuat dari CDN).
4. Install ekstensi **Live Server**.
5. Klik kanan `index.html` → **Open with Live Server**.

Alternatif: buka terminal di folder proyek, jalankan `python -m http.server 8000`, lalu kunjungi `http://localhost:8000`.

## Kontrol
- W / Panah atas: gas
- S / Panah bawah: rem / mundur
- A / Panah kiri: belok kiri
- D / Panah kanan: belok kanan
- Space: rem tangan
- C: ganti kamera
- Esc: pause
- HP: tombol sentuh pada layar

## Peningkatan grafis
- Pencahayaan ambient, directional light, bayangan realtime dan tone mapping.
- Tekstur aspal prosedural.
- Gedung dengan fasad dan jendela bertekstur.
- Pohon, trotoar, lampu jalan, papan reklame, awan dan matahari.
- Mobil sport dengan cat metalik, kaca reflektif, lampu, velg, dan spoiler.
- Kabut jarak jauh untuk memberi kedalaman suasana kota.

## File
- `index.html`: antarmuka game.
- `style.css`: HUD dan tampilan responsif.
- `game.js`: seluruh scene dan logika game.
