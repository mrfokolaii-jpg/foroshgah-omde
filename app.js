// ===================== تنظیمات API =====================
// اولویت: config.js → در غیر این صورت همان دامنه /api

const API =
  (typeof window !== 'undefined' && window.FOROSHGAH_API) ||
  (window.location.origin.includes('github.io') ? '' : '') ||
  '/api';

// اگر هنوز آدرس Worker ست نشده باشد، پیام راهنما می‌دهیم
const API_READY = Boolean(window.FOROSHGAH_API) || !window.location.origin.includes('github.io');

async function api(path, options = {}) {
  if (!API || API === '') {
    throw new Error(
      'آدرس API تنظیم نشده. در فایل config.js مقدار FOROSHGAH_API را برابر آدرس Worker بگذارید.'
    );
  }
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'خطای سرور');
  return data;
}

// ===================== داده‌های پایه =====================

const BRANDS = [
  'پگاه', 'کاله', 'میهن', 'هراز', 'مزمز', 'چی‌توز',
  'مهیا پروتئین', 'اکتیو', 'دامداران', 'رامک',
  'گلستان', 'دلپذیر', 'بیژن', 'روژین', 'سایر'
];

const CATEGORIES = [
  'لبنیات',
  'شوینده و دستمال',
  'تنقلات',
  'نوشیدنی',
  'خواربار و کالاهای اساسی',
  'کنسرو و غذای آماده',
  'صبحانه',
  'بهداشت شخصی',
  'سایر'
];

let products = [];
let customers = [];
let invoices = [];

// ===================== ابزارها =====================

function formatPrice(n) {
  return (n || 0).toLocaleString('fa-IR') + ' تومان';
}

function finalPrice(p) {
  if (p.discount > 0) return Math.round(p.price * (1 - p.discount / 100));
  return p.price;
}

function showError(err) {
  console.error(err);
  alert(err.message || 'خطایی رخ داد');
}

// ===================== ناوبری =====================

const pageTitles = {
  dashboard: 'داشبورد',
  products: 'مدیریت محصولات',
  customers: 'مشتریان',
  invoices: 'فاکتورها'
};

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = link.dataset.page;

    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');

    document.getElementById('pageTitle').textContent = pageTitles[page];

    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');

    if (page === 'dashboard') renderDashboard();
    if (page === 'products') renderProducts();
    if (page === 'customers') renderCustomers();
    if (page === 'invoices') renderInvoices();
  });
});

document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('overlay').classList.add('show');
});
document.getElementById('closeSidebar').addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
});
document.getElementById('overlay').addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
  closeAllModals();
});

// ===================== مودال‌ها =====================

function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.getElementById('overlay').classList.add('show');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

function closeAllModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
  document.getElementById('overlay').classList.remove('show');
}

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});

// ===================== داشبورد =====================

async function renderDashboard() {
  try {
    const stats = await api('/stats');
    document.getElementById('statProducts').textContent = stats.products.toLocaleString('fa-IR');
    document.getElementById('statCustomers').textContent = stats.customers.toLocaleString('fa-IR');
    document.getElementById('statInvoices').textContent = stats.invoices.toLocaleString('fa-IR');
    document.getElementById('statRevenue').textContent = formatPrice(stats.revenue);

    const [invList, custList] = await Promise.all([
      api('/invoices'),
      api('/customers')
    ]);
    invoices = invList;
    customers = custList;

    document.getElementById('recentInvoicesBody').innerHTML = invList.slice(0, 5).map(inv => {
      const c = inv.customer;
      return `<tr>
        <td>#${inv.id}</td>
        <td>${c ? c.firstName + ' ' + c.lastName : '—'}</td>
        <td>${formatPrice(inv.total)}</td>
        <td>${inv.date}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="4" class="empty-state">فاکتوری وجود ندارد</td></tr>';

    const spentMap = {};
    invList.forEach(inv => {
      spentMap[inv.customerId] = (spentMap[inv.customerId] || 0) + inv.total;
    });

    document.getElementById('recentCustomersBody').innerHTML = custList.slice(0, 5).map(c => `
      <tr>
        <td>${c.firstName} ${c.lastName}</td>
        <td>${c.phone}</td>
        <td>${formatPrice(spentMap[c.id] || 0)}</td>
      </tr>
    `).join('') || '<tr><td colspan="3" class="empty-state">مشتری‌ای وجود ندارد</td></tr>';
  } catch (err) {
    showError(err);
  }
}

// ===================== محصولات =====================

let activeBrandFilter = 'همه';

function renderBrandFilters() {
  const brands = ['همه', ...BRANDS];
  document.getElementById('brandFilters').innerHTML = brands.map(b =>
    `<button class="brand-chip ${activeBrandFilter === b ? 'active' : ''}" data-brand="${b}">${b}</button>`
  ).join('');

  document.querySelectorAll('.brand-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeBrandFilter = chip.dataset.brand;
      renderProducts();
    });
  });
}

async function renderProducts() {
  renderBrandFilters();
  const search = (document.getElementById('productSearch').value || '').trim();

  try {
    const params = new URLSearchParams();
    if (activeBrandFilter !== 'همه') params.set('brand', activeBrandFilter);
    if (search) params.set('search', search);

    products = await api('/products?' + params.toString());
    const grid = document.getElementById('productsGrid');

    if (products.length === 0) {
      grid.innerHTML = '<div class="empty-state">محصولی یافت نشد. اولین محصول را اضافه کنید.</div>';
      return;
    }

    grid.innerHTML = products.map(p => {
      const fp = finalPrice(p);
      return `
        <div class="product-admin-card">
          ${p.discount > 0 ? `<span class="discount-badge">${p.discount}٪</span>` : ''}
          <img src="${p.image || 'https://via.placeholder.com/220x140?text=محصول'}" alt="${p.name}"
               onerror="this.src='https://via.placeholder.com/220x140?text=محصول'" />
          <div class="product-admin-info">
            <div class="product-admin-brand">${p.brand} · ${p.category}</div>
            <div class="product-admin-name">${p.name}</div>
            <div class="product-admin-price">
              <div>
                <span class="price-current">${formatPrice(fp)}</span>
                ${p.discount > 0 ? `<span class="price-old">${formatPrice(p.price)}</span>` : ''}
              </div>
            </div>
            <div class="product-admin-actions">
              <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">ویرایش</button>
              <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">حذف</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    showError(err);
  }
}

let searchTimer;
document.getElementById('productSearch').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderProducts, 300);
});

function fillSelects() {
  document.getElementById('productBrand').innerHTML =
    BRANDS.map(b => `<option value="${b}">${b}</option>`).join('');
  document.getElementById('productCategory').innerHTML =
    CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('');
}

document.getElementById('btnAddProduct').addEventListener('click', () => {
  document.getElementById('productModalTitle').textContent = 'افزودن محصول';
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  fillSelects();
  openModal('productModal');
});

async function editProduct(id) {
  try {
    const p = await api('/products/' + id);
    fillSelects();
    document.getElementById('productModalTitle').textContent = 'ویرایش محصول';
    document.getElementById('productId').value = p.id;
    document.getElementById('productName').value = p.name;
    document.getElementById('productBrand').value = p.brand;
    document.getElementById('productCategory').value = p.category;
    document.getElementById('productPrice').value = p.price;
    document.getElementById('productDiscount').value = p.discount || 0;
    document.getElementById('productImage').value = p.image || '';
    openModal('productModal');
  } catch (err) {
    showError(err);
  }
}

async function deleteProduct(id) {
  if (!confirm('آیا از حذف این محصول مطمئن هستید؟')) return;
  try {
    await api('/products/' + id, { method: 'DELETE' });
    renderProducts();
  } catch (err) {
    showError(err);
  }
}

document.getElementById('productForm').addEventListener('submit', async e => {
  e.preventDefault();
  const id = document.getElementById('productId').value;
  const data = {
    name: document.getElementById('productName').value.trim(),
    brand: document.getElementById('productBrand').value,
    category: document.getElementById('productCategory').value,
    price: Number(document.getElementById('productPrice').value),
    discount: Number(document.getElementById('productDiscount').value) || 0,
    image: document.getElementById('productImage').value.trim()
  };

  try {
    if (id) {
      await api('/products/' + id, { method: 'PUT', body: JSON.stringify(data) });
    } else {
      await api('/products', { method: 'POST', body: JSON.stringify(data) });
    }
    closeModal('productModal');
    renderProducts();
  } catch (err) {
    showError(err);
  }
});

// ===================== مشتریان =====================

async function renderCustomers() {
  const search = (document.getElementById('customerSearch').value || '').trim();
  try {
    const params = search ? '?search=' + encodeURIComponent(search) : '';
    customers = await api('/customers' + params);
    const invList = await api('/invoices');

    const spentMap = {};
    const countMap = {};
    invList.forEach(inv => {
      spentMap[inv.customerId] = (spentMap[inv.customerId] || 0) + inv.total;
      countMap[inv.customerId] = (countMap[inv.customerId] || 0) + 1;
    });

    document.getElementById('customersBody').innerHTML = customers.map(c => `
      <tr>
        <td>${c.firstName} ${c.lastName}</td>
        <td>${c.phone}</td>
        <td>${c.address}</td>
        <td>${(countMap[c.id] || 0).toLocaleString('fa-IR')}</td>
        <td>${formatPrice(spentMap[c.id] || 0)}</td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="showCustomerDetail(${c.id})">مشاهده</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="6" class="empty-state">مشتری‌ای یافت نشد</td></tr>';
  } catch (err) {
    showError(err);
  }
}

let custSearchTimer;
document.getElementById('customerSearch').addEventListener('input', () => {
  clearTimeout(custSearchTimer);
  custSearchTimer = setTimeout(renderCustomers, 300);
});

async function showCustomerDetail(id) {
  try {
    const c = await api('/customers/' + id);
    document.getElementById('customerModalTitle').textContent = c.firstName + ' ' + c.lastName;
    document.getElementById('customerDetailContent').innerHTML = `
      <div class="detail-section">
        <div class="detail-row"><span class="label">نام:</span><span class="value">${c.firstName} ${c.lastName}</span></div>
        <div class="detail-row"><span class="label">موبایل:</span><span class="value">${c.phone}</span></div>
        <div class="detail-row"><span class="label">آدرس:</span><span class="value">${c.address}</span></div>
        <div class="detail-row"><span class="label">تعداد خرید:</span><span class="value">${(c.orderCount || 0).toLocaleString('fa-IR')} بار</span></div>
        <div class="detail-row"><span class="label">جمع کل خرید:</span><span class="value">${formatPrice(c.totalSpent || 0)}</span></div>

        <div class="detail-items">
          <h4>تاریخچه خرید</h4>
          ${!c.invoices || c.invoices.length === 0 ? '<p class="empty-state">خریدی ثبت نشده</p>' :
            c.invoices.map(inv => `
              <div class="detail-item">
                <span>فاکتور #${inv.id} — ${inv.date}</span>
                <span>${formatPrice(inv.total)}</span>
              </div>
              ${(inv.items || []).map(it => `
                <div class="detail-item" style="padding-right:16px;color:var(--text-secondary)">
                  <span>${it.name} × ${it.qty.toLocaleString('fa-IR')}</span>
                  <span>${formatPrice(it.price * it.qty)}</span>
                </div>
              `).join('')}
            `).join('')
          }
        </div>
      </div>
    `;
    openModal('customerModal');
  } catch (err) {
    showError(err);
  }
}

// ===================== فاکتورها =====================

async function renderInvoices() {
  const search = (document.getElementById('invoiceSearch').value || '').trim();
  try {
    const params = search ? '?search=' + encodeURIComponent(search) : '';
    invoices = await api('/invoices' + params);

    document.getElementById('invoicesBody').innerHTML = invoices.map(inv => {
      const c = inv.customer;
      return `<tr>
        <td>#${inv.id}</td>
        <td>${c ? c.firstName + ' ' + c.lastName : '—'}</td>
        <td>${c ? c.phone : '—'}</td>
        <td>${c ? c.address : '—'}</td>
        <td>${formatPrice(inv.total)}</td>
        <td>${inv.date}</td>
        <td><button class="btn btn-sm btn-outline" onclick="showInvoiceDetail(${inv.id})">جزئیات</button></td>
      </tr>`;
    }).join('') || '<tr><td colspan="7" class="empty-state">فاکتوری یافت نشد</td></tr>';
  } catch (err) {
    showError(err);
  }
}

let invSearchTimer;
document.getElementById('invoiceSearch').addEventListener('input', () => {
  clearTimeout(invSearchTimer);
  invSearchTimer = setTimeout(renderInvoices, 300);
});

async function showInvoiceDetail(id) {
  try {
    const inv = await api('/invoices/' + id);
    const c = inv.customer;

    document.getElementById('invoiceModalTitle').textContent = 'فاکتور #' + inv.id;
    document.getElementById('invoiceDetailContent').innerHTML = `
      <div class="detail-section">
        <div class="detail-row"><span class="label">مشتری:</span><span class="value">${c ? c.firstName + ' ' + c.lastName : '—'}</span></div>
        <div class="detail-row"><span class="label">موبایل:</span><span class="value">${c ? c.phone : '—'}</span></div>
        <div class="detail-row"><span class="label">آدرس:</span><span class="value">${c ? c.address : '—'}</span></div>
        <div class="detail-row"><span class="label">تاریخ:</span><span class="value">${inv.date}</span></div>

        <div class="detail-items">
          <h4>اقلام فاکتور</h4>
          ${(inv.items || []).map(it => `
            <div class="detail-item">
              <span>${it.name} × ${it.qty.toLocaleString('fa-IR')}</span>
              <span>${formatPrice(it.price * it.qty)}</span>
            </div>
          `).join('')}
          <div class="detail-total">
            <span>جمع کل</span>
            <span>${formatPrice(inv.total)}</span>
          </div>
        </div>
      </div>
    `;
    openModal('invoiceModal');
  } catch (err) {
    showError(err);
  }
}

// ===================== شروع =====================

fillSelects();
renderDashboard().catch(err => {
  document.getElementById('statProducts').textContent = '—';
  document.getElementById('statCustomers').textContent = '—';
  document.getElementById('statInvoices').textContent = '—';
  document.getElementById('statRevenue').textContent = 'API متصل نیست';
  console.error(err);
  console.info('راهنما: cd cloudflare && npm install && npm run db:create && npm run db:migrate && npm run deploy');
  console.info('سپس آدرس Worker را در config.js بگذارید.');
});
