-- فروشگاه عمده — اسکیمای D1 (SQLite)

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  discount INTEGER DEFAULT 0,
  image TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  total INTEGER NOT NULL,
  date TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  product_id INTEGER,
  name TEXT NOT NULL,
  qty INTEGER NOT NULL,
  price INTEGER NOT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- داده نمونه
INSERT OR IGNORE INTO products (id, name, brand, category, price, discount, image) VALUES
  (1, 'شیر کم‌چرب پگاه ۱ لیتری', 'پگاه', 'لبنیات', 48500, 10, ''),
  (2, 'ماست پروبیوتیک کاله ۹۰۰ گرم', 'کاله', 'لبنیات', 69500, 15, ''),
  (3, 'چیپس خلال مزمز', 'مزمز', 'تنقلات', 38500, 0, ''),
  (4, 'مایع ظرفشویی اکتیو ۱ لیتری', 'اکتیو', 'شوینده و دستمال', 89000, 20, ''),
  (5, 'رب گوجه‌فرنگی روژین ۸۰۰ گرم', 'روژین', 'کنسرو و غذای آماده', 95000, 12, ''),
  (6, 'پنیر سفید ایرانی پگاه ۴۰۰ گرم', 'پگاه', 'لبنیات', 145000, 8, '');

INSERT OR IGNORE INTO customers (id, first_name, last_name, phone, address) VALUES
  (1, 'علی', 'محمدی', '09121234567', 'تهران، خیابان ولیعصر، پلاک ۱۲'),
  (2, 'مریم', 'احمدی', '09129876543', 'تهران، سعادت‌آباد، خیابان سرو'),
  (3, 'رضا', 'کریمی', '09351234567', 'کرج، گوهردشت، بلوار اصلی');

INSERT OR IGNORE INTO invoices (id, customer_id, total, date) VALUES
  (1, 1, 316900, '1403/09/15'),
  (2, 2, 369725, '1403/09/16'),
  (3, 1, 266800, '1403/09/18');

INSERT OR IGNORE INTO invoice_items (invoice_id, product_id, name, qty, price) VALUES
  (1, 1, 'شیر کم‌چرب پگاه ۱ لیتری', 4, 43650),
  (1, 4, 'مایع ظرفشویی اکتیو ۱ لیتری', 2, 71200),
  (2, 2, 'ماست پروبیوتیک کاله ۹۰۰ گرم', 3, 59075),
  (2, 3, 'چیپس خلال مزمز', 5, 38500),
  (3, 6, 'پنیر سفید ایرانی پگاه ۴۰۰ گرم', 2, 133400);
