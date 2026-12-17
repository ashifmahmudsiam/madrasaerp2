# MadrasaERP2

Madrasa ERP v2 — HTML ডিজাইন থেকে বিল্ড করা ওয়েবসাইট (Node.js + Express).

## Run

```bash
pnpm install
pnpm start
```

Server: `http://127.0.0.1:3000` (0.0.0.0:3000)

## Default Login
- Username: `admin`
- Password: `admin`

## Notes
- `public/pages/` — সব পেজ (৭৮টি), প্রতিটির ইন্টারনাল CSS এক্সটার্নাল করা হয়েছে `public/css/pages/` এ।
- `public/css/common.css`, `public/js/common.js`, `public/js/page-wiring.js` — শেয়ার্ড স্টাইল/স্ক্রিপ্ট।
- `server.js` — Express সার্ভার, সেশন অথ, জেনেরিক CRUD API (`/api/<resource>`), JSON ডাটা স্টোর (`data/`).
- ডিফল্ট ইউজার seed হয় `data/users.json` এ (প্রথম রান/অনুপস্থিত থাকলে)।
