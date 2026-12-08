const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data.db');
const db = new Database(dbPath);

// فعال‌سازی foreign keys
db.pragma('foreign_keys = ON');

// ساخت جداول
db.exec(`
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
`);

// داده نمونه اگر جدول خالی باشد
const productCount = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
if (productCount === 0) {
  const insertProduct = db.prepare(
    'INSERT INTO products (name, brand, category, price, discount, image) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const sampleProducts = [
    ['شیر کم‌چرب پگاه ۱ لیتری', 'پگاه', 'لبنیات', 48500, 10, ''],
    ['ماست پروبیوتیک کاله ۹۰۰ گرم', 'کاله', 'لبنیات', 69500, 15, ''],
    ['چیپس خلال مزمز', 'مزمز', 'تنقلات', 38500, 0, ''],
    ['مایع ظرفشویی اکتیو ۱ لیتری', 'اکتیو', 'شوینده و دستمال', 89000, 20, ''],
    ['رب گوجه‌فرنگی روژین ۸۰۰ گرم', 'روژین', 'کنسرو و غذای آماده', 95000, 12, ''],
    ['پنیر سفید ایرانی پگاه ۴۰۰ گرم', 'پگاه', 'لبنیات', 145000, 8, ''],
  ];
  const insertMany = db.transaction((rows) => {
    for (const row of rows) insertProduct.run(...row);
  });
  insertMany(sampleProducts);
}

const customerCount = db.prepare('SELECT COUNT(*) as c FROM customers').get().c;
if (customerCount === 0) {
  const insertCustomer = db.prepare(
    'INSERT INTO customers (first_name, last_name, phone, address) VALUES (?, ?, ?, ?)'
  );
  insertCustomer.run('علی', 'محمدی', '09121234567', 'تهران، خیابان ولیعصر، پلاک ۱۲');
  insertCustomer.run('مریم', 'احمدی', '09129876543', 'تهران، سعادت‌آباد، خیابان سرو');
  insertCustomer.run('رضا', 'کریمی', '09351234567', 'کرج، گوهردشت، بلوار اصلی');
}

const invoiceCount = db.prepare('SELECT COUNT(*) as c FROM invoices').get().c;
if (invoiceCount === 0) {
  const insertInvoice = db.prepare(
    'INSERT INTO invoices (customer_id, total, date) VALUES (?, ?, ?)'
  );
  const insertItem = db.prepare(
    'INSERT INTO invoice_items (invoice_id, product_id, name, qty, price) VALUES (?, ?, ?, ?, ?)'
  );

  const seed = db.transaction(() => {
    const inv1 = insertInvoice.run(1, 316900, '1403/09/15').lastInsertRowid;
    insertItem.run(inv1, 1, 'شیر کم‌چرب پگاه ۱ لیتری', 4, 43650);
    insertItem.run(inv1, 4, 'مایع ظرفشویی اکتیو ۱ لیتری', 2, 71200);

    const inv2 = insertInvoice.run(2, 369725, '1403/09/16').lastInsertRowid;
    insertItem.run(inv2, 2, 'ماست پروبیوتیک کاله ۹۰۰ گرم', 3, 59075);
    insertItem.run(inv2, 3, 'چیپس خلال مزمز', 5, 38500);

    const inv3 = insertInvoice.run(1, 266800, '1403/09/18').lastInsertRowid;
    insertItem.run(inv3, 6, 'پنیر سفید ایرانی پگاه ۴۰۰ گرم', 2, 133400);
  });
  seed();
}

module.exports = db;
