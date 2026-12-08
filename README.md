# فروشگاه عمده — پنل مدیریت + بک‌اند

اپلیکیشن **مدیریت فروشگاه عمده** با دیتابیس SQLite و API.

## اجرا (بک‌اند + فرانت)

نیاز به Node.js دارید.

```bash
cd backend
npm install
npm start
```

سپس مرورگر را باز کنید:

```
http://localhost:3000
```

دیتابیس به‌صورت خودکار در `backend/data.db` ساخته می‌شود و داده نمونه هم درج می‌شود.

## ساختار دیتابیس

| جدول | توضیح |
|------|--------|
| `products` | محصولات (نام، برند، دسته، قیمت، تخفیف، عکس) |
| `customers` | مشتریان (نام، نام‌خانوادگی، موبایل، آدرس) |
| `invoices` | فاکتورها (مشتری، مبلغ کل، تاریخ) |
| `invoice_items` | اقلام هر فاکتور |

## API

| متد | مسیر | توضیح |
|-----|------|--------|
| GET | `/api/stats` | آمار داشبورد |
| GET | `/api/products` | لیست محصولات (`?brand=&search=`) |
| POST | `/api/products` | افزودن محصول |
| PUT | `/api/products/:id` | ویرایش محصول |
| DELETE | `/api/products/:id` | حذف محصول |
| GET | `/api/customers` | لیست مشتریان |
| GET | `/api/customers/:id` | جزئیات + تاریخچه خرید |
| POST | `/api/customers` | ثبت مشتری |
| GET | `/api/invoices` | لیست فاکتورها |
| GET | `/api/invoices/:id` | جزئیات فاکتور |
| POST | `/api/invoices` | ثبت فاکتور جدید |

## ساختار پروژه

```
foroshgah-omde/
├── index.html
├── styles.css
├── app.js
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── db.js
│   └── data.db          (بعد از اجرا ساخته می‌شود)
└── README.md
```

## امکانات پنل

- داشبورد آمار فروش
- مدیریت محصولات با برند و دسته‌بندی
- لیست مشتریان و تاریخچه خرید
- مشاهده فاکتورها با جزئیات

---

تکنولوژی: Node.js · Express · SQLite (better-sqlite3)
