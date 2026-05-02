# Micro Frontends Demo (Simple)

Contoh sederhana arsitektur Micro Frontends menggunakan React + Vite.

## Struktur

```
micro-frontends-simple/
├── host-app/        → Shell Application (port 3000)
├── micro-header/    → Header & Nav (port 3001)
├── micro-product/   → Daftar Produk (port 3002)
├── micro-cart/      → Keranjang (port 3003)
```

## Teknik yang Digunakan

- **micro-header** → dimuat di host via `<script>` tag + Custom Element
- **micro-product** → dimuat di host via `<iframe>`
- **micro-cart** → dimuat di host via `<iframe>`
- **Komunikasi** → Custom Events + localStorage

## Cara Menjalankan

```bash
# Install (dari root folder)
cd micro-header  && npm install && cd ..
cd micro-product && npm install && cd ..
cd micro-cart    && npm install && cd ..
cd host-app      && npm install && cd ..

# Jalankan di 4 terminal terpisah
cd micro-header  && npm run dev   # port 3001
cd micro-product && npm run dev   # port 3002
cd micro-cart    && npm run dev   # port 3003
cd host-app      && npm run dev   # port 3000
```

Buka **http://localhost:3000**

## Skenario Testing

1. Klik "Tambah" di halaman produk → jumlah cart di header bertambah
2. Buka tab Cart → produk yang ditambahkan muncul
3. Stop micro-product → host app tetap jalan, header & cart normal
