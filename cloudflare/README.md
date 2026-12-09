# بک‌اند Cloudflare — فروشگاه عمده

API روی **Workers + D1** (بدون VPS).

## پیش‌نیاز

- حساب رایگان [Cloudflare](https://dash.cloudflare.com/sign-up)
- Node.js روی سیستم

## راه‌اندازی (یک‌بار)

```bash
cd cloudflare
npm install

# ورود به حساب Cloudflare
npx wrangler login

# ساخت دیتابیس D1
npm run db:create
```

خروجی چیزی شبیه این است:

```
[[d1_databases]]
binding = "DB"
database_name = "foroshgah-omde-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

همین `database_id` را داخل فایل `wrangler.toml` به‌جای `REPLACE_WITH_YOUR_D1_ID` بگذارید.

سپس جداول و داده نمونه را بسازید:

```bash
npm run db:migrate
```

## دیپلوی

```bash
npm run deploy
```

آدرس Worker چیزی شبیه این خواهد بود:

```
https://foroshgah-omde-api.<حساب-شما>.workers.dev
```

## اتصال پنل

در ریشه پروژه، فایل `config.js` را ویرایش کنید:

```js
window.FOROSHGAH_API = 'https://foroshgah-omde-api.<حساب-شما>.workers.dev/api';
```

## تست محلی

```bash
npm run db:migrate:local
npm run dev
```

سپس در `config.js` موقتاً:

```js
window.FOROSHGAH_API = 'http://127.0.0.1:8787/api';
```

## API

| متد | مسیر | توضیح |
|-----|------|--------|
| GET | `/api/stats` | آمار |
| GET | `/api/products` | لیست محصولات |
| POST | `/api/products` | افزودن |
| PUT | `/api/products/:id` | ویرایش |
| DELETE | `/api/products/:id` | حذف |
| GET | `/api/customers` | مشتریان |
| POST | `/api/customers` | ثبت مشتری |
| GET | `/api/customers/:id` | جزئیات + خریدها |
| GET | `/api/invoices` | فاکتورها |
| POST | `/api/invoices` | ثبت فاکتور |

## عکس محصول (R2 — اختیاری)

```bash
npx wrangler r2 bucket create foroshgah-omde-images
```

سپس در `wrangler.toml` بخش R2 را از حالت توضیح خارج کنید و دوباره `npm run deploy` بزنید.

## امنیت

در `wrangler.toml` مقدار `ADMIN_TOKEN` را به یک رشته تصادفی قوی تغییر دهید. بعداً پنل می‌تواند این توکن را در هدر `Authorization` بفرستد.
