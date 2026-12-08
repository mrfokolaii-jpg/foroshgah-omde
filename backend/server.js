const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// سرو کردن فرانت‌اند
app.use(express.static(path.join(__dirname, '..')));

// ---------- Products ----------

app.get('/api/products', (req, res) => {
  try {
    const { brand, search } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (brand && brand !== 'همه') {
      sql += ' AND brand = ?';
      params.push(brand);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR brand LIKE ? OR category LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    sql += ' ORDER BY id DESC';

    const rows = db.prepare(sql).all(...params);
    res.json(rows.map(mapProduct));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'محصول یافت نشد' });
    res.json(mapProduct(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', (req, res) => {
  try {
    const { name, brand, category, price, discount = 0, image = '' } = req.body;
    if (!name || !brand || !category || price == null) {
      return res.status(400).json({ error: 'فیلدهای الزامی ناقص است' });
    }
    const result = db.prepare(
      'INSERT INTO products (name, brand, category, price, discount, image) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(name, brand, category, Number(price), Number(discount) || 0, image || '');

    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(mapProduct(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', (req, res) => {
  try {
    const { name, brand, category, price, discount = 0, image = '' } = req.body;
    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'محصول یافت نشد' });

    db.prepare(
      'UPDATE products SET name=?, brand=?, category=?, price=?, discount=?, image=? WHERE id=?'
    ).run(name, brand, category, Number(price), Number(discount) || 0, image || '', req.params.id);

    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    res.json(mapProduct(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'محصول یافت نشد' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- Customers ----------

app.get('/api/customers', (req, res) => {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM customers WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR (first_name || " " || last_name) LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    sql += ' ORDER BY id DESC';

    const rows = db.prepare(sql).all(...params);
    res.json(rows.map(mapCustomer));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/customers/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'مشتری یافت نشد' });

    const customer = mapCustomer(row);
    const invs = db.prepare('SELECT * FROM invoices WHERE customer_id = ? ORDER BY id DESC').all(req.params.id);

    customer.invoices = invs.map(inv => {
      const items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(inv.id);
      return mapInvoice(inv, items);
    });

    customer.totalSpent = customer.invoices.reduce((s, i) => s + i.total, 0);
    customer.orderCount = customer.invoices.length;

    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customers', (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;
    if (!firstName || !lastName || !phone || !address) {
      return res.status(400).json({ error: 'فیلدهای الزامی ناقص است' });
    }
    const result = db.prepare(
      'INSERT INTO customers (first_name, last_name, phone, address) VALUES (?, ?, ?, ?)'
    ).run(firstName, lastName, phone, address);

    const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(mapCustomer(row));
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'این شماره موبایل قبلاً ثبت شده' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ---------- Invoices ----------

app.get('/api/invoices', (req, res) => {
  try {
    const { search } = req.query;
    let sql = `
      SELECT i.*, c.first_name, c.last_name, c.phone, c.address
      FROM invoices i
      JOIN customers c ON c.id = i.customer_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (
        CAST(i.id AS TEXT) LIKE ? OR
        c.first_name LIKE ? OR
        c.last_name LIKE ? OR
        c.phone LIKE ? OR
        (c.first_name || ' ' || c.last_name) LIKE ?
      )`;
      const q = `%${search}%`;
      params.push(q, q, q, q, q);
    }
    sql += ' ORDER BY i.id DESC';

    const rows = db.prepare(sql).all(...params);
    const result = rows.map(row => {
      const items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(row.id);
      return {
        ...mapInvoice(row, items),
        customer: {
          id: row.customer_id,
          firstName: row.first_name,
          lastName: row.last_name,
          phone: row.phone,
          address: row.address
        }
      };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/invoices/:id', (req, res) => {
  try {
    const row = db.prepare(`
      SELECT i.*, c.first_name, c.last_name, c.phone, c.address
      FROM invoices i
      JOIN customers c ON c.id = i.customer_id
      WHERE i.id = ?
    `).get(req.params.id);

    if (!row) return res.status(404).json({ error: 'فاکتور یافت نشد' });

    const items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(row.id);
    res.json({
      ...mapInvoice(row, items),
      customer: {
        id: row.customer_id,
        firstName: row.first_name,
        lastName: row.last_name,
        phone: row.phone,
        address: row.address
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/invoices', (req, res) => {
  try {
    const { customerId, date, items } = req.body;
    if (!customerId || !items || !items.length) {
      return res.status(400).json({ error: 'مشتری و اقلام فاکتور الزامی است' });
    }

    const customer = db.prepare('SELECT id FROM customers WHERE id = ?').get(customerId);
    if (!customer) return res.status(404).json({ error: 'مشتری یافت نشد' });

    const total = items.reduce((s, it) => s + (Number(it.price) * Number(it.qty)), 0);
    const invDate = date || new Date().toLocaleDateString('fa-IR');

    const create = db.transaction(() => {
      const result = db.prepare(
        'INSERT INTO invoices (customer_id, total, date) VALUES (?, ?, ?)'
      ).run(customerId, total, invDate);

      const invId = result.lastInsertRowid;
      const insertItem = db.prepare(
        'INSERT INTO invoice_items (invoice_id, product_id, name, qty, price) VALUES (?, ?, ?, ?, ?)'
      );

      for (const it of items) {
        insertItem.run(invId, it.productId || null, it.name, Number(it.qty), Number(it.price));
      }
      return invId;
    });

    const invId = create();
    const row = db.prepare(`
      SELECT i.*, c.first_name, c.last_name, c.phone, c.address
      FROM invoices i JOIN customers c ON c.id = i.customer_id WHERE i.id = ?
    `).get(invId);
    const invItems = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(invId);

    res.status(201).json({
      ...mapInvoice(row, invItems),
      customer: {
        id: row.customer_id,
        firstName: row.first_name,
        lastName: row.last_name,
        phone: row.phone,
        address: row.address
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- Stats ----------

app.get('/api/stats', (req, res) => {
  try {
    const products = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
    const customers = db.prepare('SELECT COUNT(*) as c FROM customers').get().c;
    const invoices = db.prepare('SELECT COUNT(*) as c FROM invoices').get().c;
    const revenue = db.prepare('SELECT COALESCE(SUM(total), 0) as s FROM invoices').get().s;

    res.json({ products, customers, invoices, revenue });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- Helpers ----------

function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    discount: row.discount,
    image: row.image || '',
    createdAt: row.created_at
  };
}

function mapCustomer(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    address: row.address,
    createdAt: row.created_at
  };
}

function mapInvoice(row, items) {
  return {
    id: row.id,
    customerId: row.customer_id,
    total: row.total,
    date: row.date,
    createdAt: row.created_at,
    items: (items || []).map(it => ({
      id: it.id,
      productId: it.product_id,
      name: it.name,
      qty: it.qty,
      price: it.price
    }))
  };
}

// ---------- Start ----------

app.listen(PORT, () => {
  console.log(`سرور فروشگاه عمده روی پورت ${PORT} اجرا شد`);
  console.log(`http://localhost:${PORT}`);
});
