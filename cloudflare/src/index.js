/**
 * فروشگاه عمده — Cloudflare Worker API
 * Endpoints: /api/products, /api/customers, /api/invoices, /api/stats
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';

    try {
      // ---------- Products ----------
      if (path === '/api/products' && request.method === 'GET') {
        return json(await listProducts(env.DB, url.searchParams));
      }
      if (path === '/api/products' && request.method === 'POST') {
        if (!requireAdmin(request, env)) return unauthorized();
        const body = await request.json();
        return json(await createProduct(env.DB, body), 201);
      }
      const productMatch = path.match(/^\/api\/products\/(\d+)$/);
      if (productMatch && request.method === 'GET') {
        const row = await getProduct(env.DB, productMatch[1]);
        if (!row) return error('محصول یافت نشد', 404);
        return json(row);
      }
      if (productMatch && request.method === 'PUT') {
        if (!requireAdmin(request, env)) return unauthorized();
        const body = await request.json();
        const row = await updateProduct(env.DB, productMatch[1], body);
        if (!row) return error('محصول یافت نشد', 404);
        return json(row);
      }
      if (productMatch && request.method === 'DELETE') {
        if (!requireAdmin(request, env)) return unauthorized();
        const ok = await deleteProduct(env.DB, productMatch[1]);
        if (!ok) return error('محصول یافت نشد', 404);
        return json({ success: true });
      }

      // ---------- Customers ----------
      if (path === '/api/customers' && request.method === 'GET') {
        return json(await listCustomers(env.DB, url.searchParams));
      }
      if (path === '/api/customers' && request.method === 'POST') {
        const body = await request.json();
        return json(await createCustomer(env.DB, body), 201);
      }
      const customerMatch = path.match(/^\/api\/customers\/(\d+)$/);
      if (customerMatch && request.method === 'GET') {
        const row = await getCustomerDetail(env.DB, customerMatch[1]);
        if (!row) return error('مشتری یافت نشد', 404);
        return json(row);
      }

      // ---------- Invoices ----------
      if (path === '/api/invoices' && request.method === 'GET') {
        return json(await listInvoices(env.DB, url.searchParams));
      }
      if (path === '/api/invoices' && request.method === 'POST') {
        const body = await request.json();
        return json(await createInvoice(env.DB, body), 201);
      }
      const invoiceMatch = path.match(/^\/api\/invoices\/(\d+)$/);
      if (invoiceMatch && request.method === 'GET') {
        const row = await getInvoice(env.DB, invoiceMatch[1]);
        if (!row) return error('فاکتور یافت نشد', 404);
        return json(row);
      }

      // ---------- Stats ----------
      if (path === '/api/stats' && request.method === 'GET') {
        return json(await getStats(env.DB));
      }

      // Health
      if (path === '/' || path === '/api') {
        return json({ ok: true, service: 'foroshgah-omde-api' });
      }

      return error('مسیر یافت نشد', 404);
    } catch (err) {
      return error(err.message || 'خطای سرور', 500);
    }
  },
};

// ---------- Helpers ----------

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders },
  });
}

function error(message, status = 400) {
  return json({ error: message }, status);
}

function unauthorized() {
  return error('دسترسی غیرمجاز', 401);
}

function requireAdmin(request, env) {
  const token = env.ADMIN_TOKEN;
  if (!token || token === 'change-this-secret-token') return true; // تا وقتی توکن عوض نشده، باز است
  const auth = request.headers.get('Authorization') || '';
  return auth === `Bearer ${token}` || auth === token;
}

function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    discount: row.discount,
    image: row.image || '',
    createdAt: row.created_at,
  };
}

function mapCustomer(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    address: row.address,
    createdAt: row.created_at,
  };
}

// ---------- Products ----------

async function listProducts(db, params) {
  let sql = 'SELECT * FROM products WHERE 1=1';
  const binds = [];
  const brand = params.get('brand');
  const search = params.get('search');

  if (brand && brand !== 'همه') {
    sql += ' AND brand = ?';
    binds.push(brand);
  }
  if (search) {
    sql += ' AND (name LIKE ? OR brand LIKE ? OR category LIKE ?)';
    const q = `%${search}%`;
    binds.push(q, q, q);
  }
  sql += ' ORDER BY id DESC';

  const { results } = await db.prepare(sql).bind(...binds).all();
  return (results || []).map(mapProduct);
}

async function getProduct(db, id) {
  const row = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return row ? mapProduct(row) : null;
}

async function createProduct(db, body) {
  const { name, brand, category, price, discount = 0, image = '' } = body;
  if (!name || !brand || !category || price == null) {
    throw new Error('فیلدهای الزامی ناقص است');
  }
  const result = await db
    .prepare(
      'INSERT INTO products (name, brand, category, price, discount, image) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .bind(name, brand, category, Number(price), Number(discount) || 0, image || '')
    .run();
  return getProduct(db, result.meta.last_row_id);
}

async function updateProduct(db, id, body) {
  const existing = await db.prepare('SELECT id FROM products WHERE id = ?').bind(id).first();
  if (!existing) return null;
  const { name, brand, category, price, discount = 0, image = '' } = body;
  await db
    .prepare(
      'UPDATE products SET name=?, brand=?, category=?, price=?, discount=?, image=? WHERE id=?'
    )
    .bind(name, brand, category, Number(price), Number(discount) || 0, image || '', id)
    .run();
  return getProduct(db, id);
}

async function deleteProduct(db, id) {
  const result = await db.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
  return result.meta.changes > 0;
}

// ---------- Customers ----------

async function listCustomers(db, params) {
  let sql = 'SELECT * FROM customers WHERE 1=1';
  const binds = [];
  const search = params.get('search');
  if (search) {
    sql += ' AND (first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR (first_name || " " || last_name) LIKE ?)';
    const q = `%${search}%`;
    binds.push(q, q, q, q);
  }
  sql += ' ORDER BY id DESC';
  const { results } = await db.prepare(sql).bind(...binds).all();
  return (results || []).map(mapCustomer);
}

async function createCustomer(db, body) {
  const { firstName, lastName, phone, address } = body;
  if (!firstName || !lastName || !phone || !address) {
    throw new Error('فیلدهای الزامی ناقص است');
  }
  try {
    const result = await db
      .prepare(
        'INSERT INTO customers (first_name, last_name, phone, address) VALUES (?, ?, ?, ?)'
      )
      .bind(firstName, lastName, phone, address)
      .run();
    const row = await db
      .prepare('SELECT * FROM customers WHERE id = ?')
      .bind(result.meta.last_row_id)
      .first();
    return mapCustomer(row);
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      throw new Error('این شماره موبایل قبلاً ثبت شده');
    }
    throw e;
  }
}

async function getCustomerDetail(db, id) {
  const row = await db.prepare('SELECT * FROM customers WHERE id = ?').bind(id).first();
  if (!row) return null;

  const customer = mapCustomer(row);
  const { results: invs } = await db
    .prepare('SELECT * FROM invoices WHERE customer_id = ? ORDER BY id DESC')
    .bind(id)
    .all();

  const invoices = [];
  for (const inv of invs || []) {
    const { results: items } = await db
      .prepare('SELECT * FROM invoice_items WHERE invoice_id = ?')
      .bind(inv.id)
      .all();
    invoices.push({
      id: inv.id,
      customerId: inv.customer_id,
      total: inv.total,
      date: inv.date,
      createdAt: inv.created_at,
      items: (items || []).map((it) => ({
        id: it.id,
        productId: it.product_id,
        name: it.name,
        qty: it.qty,
        price: it.price,
      })),
    });
  }

  customer.invoices = invoices;
  customer.totalSpent = invoices.reduce((s, i) => s + i.total, 0);
  customer.orderCount = invoices.length;
  return customer;
}

// ---------- Invoices ----------

async function listInvoices(db, params) {
  let sql = `
    SELECT i.*, c.first_name, c.last_name, c.phone, c.address
    FROM invoices i
    JOIN customers c ON c.id = i.customer_id
    WHERE 1=1
  `;
  const binds = [];
  const search = params.get('search');
  if (search) {
    sql += ` AND (
      CAST(i.id AS TEXT) LIKE ? OR
      c.first_name LIKE ? OR c.last_name LIKE ? OR c.phone LIKE ? OR
      (c.first_name || ' ' || c.last_name) LIKE ?
    )`;
    const q = `%${search}%`;
    binds.push(q, q, q, q, q);
  }
  sql += ' ORDER BY i.id DESC';

  const { results } = await db.prepare(sql).bind(...binds).all();
  const out = [];
  for (const row of results || []) {
    const { results: items } = await db
      .prepare('SELECT * FROM invoice_items WHERE invoice_id = ?')
      .bind(row.id)
      .all();
    out.push({
      id: row.id,
      customerId: row.customer_id,
      total: row.total,
      date: row.date,
      createdAt: row.created_at,
      items: (items || []).map((it) => ({
        id: it.id,
        productId: it.product_id,
        name: it.name,
        qty: it.qty,
        price: it.price,
      })),
      customer: {
        id: row.customer_id,
        firstName: row.first_name,
        lastName: row.last_name,
        phone: row.phone,
        address: row.address,
      },
    });
  }
  return out;
}

async function getInvoice(db, id) {
  const row = await db
    .prepare(
      `SELECT i.*, c.first_name, c.last_name, c.phone, c.address
       FROM invoices i JOIN customers c ON c.id = i.customer_id
       WHERE i.id = ?`
    )
    .bind(id)
    .first();
  if (!row) return null;

  const { results: items } = await db
    .prepare('SELECT * FROM invoice_items WHERE invoice_id = ?')
    .bind(id)
    .all();

  return {
    id: row.id,
    customerId: row.customer_id,
    total: row.total,
    date: row.date,
    createdAt: row.created_at,
    items: (items || []).map((it) => ({
      id: it.id,
      productId: it.product_id,
      name: it.name,
      qty: it.qty,
      price: it.price,
    })),
    customer: {
      id: row.customer_id,
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      address: row.address,
    },
  };
}

async function createInvoice(db, body) {
  const { customerId, date, items } = body;
  if (!customerId || !items || !items.length) {
    throw new Error('مشتری و اقلام فاکتور الزامی است');
  }
  const customer = await db.prepare('SELECT id FROM customers WHERE id = ?').bind(customerId).first();
  if (!customer) throw new Error('مشتری یافت نشد');

  const total = items.reduce((s, it) => s + Number(it.price) * Number(it.qty), 0);
  const invDate = date || new Date().toLocaleDateString('fa-IR');

  const result = await db
    .prepare('INSERT INTO invoices (customer_id, total, date) VALUES (?, ?, ?)')
    .bind(customerId, total, invDate)
    .run();
  const invId = result.meta.last_row_id;

  for (const it of items) {
    await db
      .prepare(
        'INSERT INTO invoice_items (invoice_id, product_id, name, qty, price) VALUES (?, ?, ?, ?, ?)'
      )
      .bind(invId, it.productId || null, it.name, Number(it.qty), Number(it.price))
      .run();
  }

  return getInvoice(db, invId);
}

// ---------- Stats ----------

async function getStats(db) {
  const products = (await db.prepare('SELECT COUNT(*) as c FROM products').first()).c;
  const customers = (await db.prepare('SELECT COUNT(*) as c FROM customers').first()).c;
  const invoices = (await db.prepare('SELECT COUNT(*) as c FROM invoices').first()).c;
  const revenue = (await db.prepare('SELECT COALESCE(SUM(total), 0) as s FROM invoices').first()).s;
  return { products, customers, invoices, revenue };
}
