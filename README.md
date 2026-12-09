# فروشگاه عمده — پنل مدیریت + API کلادفلر

پنل مدیریت فروشگاه عمده با بک‌اند روی **Cloudflare Workers + D1** (بدون VPS).

## معماری

| بخش | نقش |
|------|------|
| پنل مدیریت (`index.html`) | افزودن محصول، قیمت، تخفیف، مشاهده مشتری و فاکتور |
| API کلادفلر (`cloudflare/`) | ذخیره و همگام‌سازی آنلاین داده‌ها |
| اپ مشتری (بعداً) | خواندن محصولات از همان API و ثبت سفارش |

وقتی در پنل محصول را عوض می‌کنید، هر مشتری با باز کردن اپ (با اینترنت) لیست جدید را می‌گیرد.

## راه‌اندازی سریع API (Cloudflare)

راهنمای کامل: [cloudflare/README.md](cloudflare/README.md)

```bash
cd cloudflare
npm install
npx wrangler login
npm run db:create
# database_id را در wrangler.toml بگذارید
npm run db:migrate
npm run deploy
```

سپس در `config.js`:

```js
window.FOROSHGAH_API = 'https://foroshgah-omde-api.<حساب-شما>.workers.dev/api';
```

## ساختار

```
foroshgah-omde/
├── index.html          # پنل مدیریت
├── styles.css
├── app.js
├── config.js           # آدرس API
├── cloudflare/
│   ├── src/index.js    # Worker API
│   ├── schema.sql      # جداول D1
│   ├── wrangler.toml
│   └── README.md
└── backend/            # نسخه قدیمی Node (اختیاری)
```

## امکانات پنل

- داشبورد آمار فروش
- مدیریت محصولات با برند و دسته‌بندی ایرانی
- لیست مشتریان و تاریخچه خرید
- مشاهده فاکتورها

---

تکنولوژی: Cloudflare Workers · D1 (SQLite) · HTML/CSS/JS
