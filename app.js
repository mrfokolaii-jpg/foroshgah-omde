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

// داده‌های نمونه (قابل ویرایش و ذخیره در localStorage)
let products = JSON.parse(localStorage.getItem('omde_products')) || [
  { id: 1, name: 'شیر کم‌چرب پگاه ۱ لیتری', brand: 'پگاه', category: 'لبنیات', price: 48500, discount: 10, image: '' },
  { id: 2, name: 'ماست پروبیوتیک کاله ۹۰۰ گرم', brand: 'کاله', category: 'لبنیات', price: 69500, discount: 15, image: '' },
  { id: 3, name: 'چیپس خلال مزمز', brand: 'مزمز', category: 'تنقلات', price: 38500, discount: 0, image: '' },
  { id: 4, name: 'مایع ظرفشویی اکتیو ۱ لیتری', brand: 'اکتیو', category: 'شوینده و دستمال', price: 89000, discount: 20, image: '' },
  { id: 5, name: 'رب گوجه‌فرنگی روژین ۸۰۰ گرم', brand: 'روژین', category: 'کنسرو و غذای آماده', price: 95000, discount: 12, image: '' },
  { id: 6, name: 'پنیر سفید ایرانی پگاه ۴۰۰ گرم', brand: 'پگاه', category: 'لبنیات', price: 145000, discount: 8, image: '' },
];

let customers = JSON.parse(localStorage.getItem('omde_customers')) || [
  { id: 1, firstName: 'علی', lastName: 'محمدی', phone: '09121234567', address: 'تهران، خیابان ولیعصر، پلاک ۱۲' },
  { id: 2, firstName: 'مریم', lastName: 'احمدی', phone: '09129876543', address: 'تهران، سعادت‌آباد، خیابان سرو' },
  { id: 3, firstName: 'رضا', lastName: 'کریمی', phone: '09351234567', address: 'کرج، گوهردشت، بلوار اصلی' },
];

let invoices = JSON.parse(localStorage.getItem('omde_invoices')) || [
  {
    id: 1001,
    customerId: 1,
    date: '1403/09/15',
    items: [
      { productId: 1, name: 'شیر کم‌چرب پگاه ۱ لیتری', qty: 4, price: 43650 },
      { productId: 4, name: 'مایع ظرفشویی اکتیو ۱ لیتری', qty: 2, price: 71200 }
    ],
    total: 316900
  },
  {
    id: 1002,
    customerId: 2,
    date: '1403/09/16',
    items: [
      { productId: 2, name: 'ماست پروبیوتیک کاله ۹۰۰ گرم', qty: 3, price: 59075 },
      { productId: 3, name: 'چیپس خلال مزمز', qty: 5, price: 38500 }
    ],
    total: 369725
  },
  {
    id: 1003,
    customerId: 1,
    date: '1403/09/18',
    items: [
      { productId: 6, name: 'پنیر سفید ایرانی پگاه ۴۰۰ گرم', qty: 2, price: 133400 }
    ],
    total: 266800
  },
];

// ===================== ابزارها =====================

function save() {
  localStorage.setItem('omde_products', JSON.stringify(products));
  localStorage.setItem('omde_customers', JSON.stringify(customers));
  localStorage.setItem('omde_invoices', JSON.stringify(invoices));
}

function formatPrice(n) {
  return (n || 0).toLocaleString('fa-IR') + ' تومان';
}

function finalPrice(p) {
  if (p.discount > 0) return Math.round(p.price * (1 - p.discount / 100));
  return p.price;
}

function getCustomer(id) {
  return customers.find(c => c.id === id);
}

function customerTotal(customerId) {
  return invoices
    .filter(inv => inv.customerId === customerId)
    .reduce((sum, inv) => sum + inv.total, 0);
}

function customerOrderCount(customerId) {
  return invoices.filter(inv => inv.customerId === customerId).length;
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

    // بستن سایدبار در موبایل
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');

    if (page === 'dashboard') renderDashboard();
    if (page === 'products') renderProducts();
    if (page === 'customers') renderCustomers();
    if (page === 'invoices') renderInvoices();
  });
});

// منوی موبایل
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

function renderDashboard() {
  document.getElementById('statProducts').textContent = products.length.toLocaleString('fa-IR');
  document.getElementById('statCustomers').textContent = customers.length.toLocaleString('fa-IR');
  document.getElementById('statInvoices').textContent = invoices.length.toLocaleString('fa-IR');

  const revenue = invoices.reduce((s, inv) => s + inv.total, 0);
  document.getElementById('statRevenue').textContent = formatPrice(revenue);

  // آخرین فاکتورها
  const recentInv = [...invoices].reverse().slice(0, 5);
  document.getElementById('recentInvoicesBody').innerHTML = recentInv.map(inv => {
    const c = getCustomer(inv.customerId);
    return `<tr>
      <td>#${inv.id}</td>
      <td>${c ? c.firstName + ' ' + c.lastName : '—'}</td>
      <td>${formatPrice(inv.total)}</td>
      <td>${inv.date}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4" class="empty-state">فاکتوری وجود ندارد</td></tr>';

  // جدیدترین مشتریان
  const recentCust = [...customers].reverse().slice(0, 5);
  document.getElementById('recentCustomersBody').innerHTML = recentCust.map(c => `
    <tr>
      <td>${c.firstName} ${c.lastName}</td>
      <td>${c.phone}</td>
      <td>${formatPrice(customerTotal(c.id))}</td>
    </tr>
  `).join('') || '<tr><td colspan="3" class="empty-state">مشتری‌ای وجود ندارد</td></tr>';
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

function renderProducts() {
  renderBrandFilters();

  const search = (document.getElementById('productSearch').value || '').trim().toLowerCase();

  let list = products;
  if (activeBrandFilter !== 'همه') {
    list = list.filter(p => p.brand === activeBrandFilter);
  }
  if (search) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(search) ||
      p.brand.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search)
    );
  }

  const grid = document.getElementById('productsGrid');
  if (list.length === 0) {
    grid.innerHTML = '<div class="empty-state">محصولی یافت نشد. اولین محصول را اضافه کنید.</div>';
    return;
  }

  grid.innerHTML = list.map(p => {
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
}

document.getElementById('productSearch').addEventListener('input', renderProducts);

// پر کردن selectها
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

function editProduct(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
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
}

function deleteProduct(id) {
  if (!confirm('آیا از حذف این محصول مطمئن هستید؟')) return;
  products = products.filter(p => p.id !== id);
  save();
  renderProducts();
  renderDashboard();
}

document.getElementById('productForm').addEventListener('submit', e => {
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

  if (id) {
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx !== -1) products[idx] = { ...products[idx], ...data };
  } else {
    const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
    products.push({ id: newId, ...data });
  }

  save();
  closeModal('productModal');
  renderProducts();
  renderDashboard();
});

// ===================== مشتریان =====================

function renderCustomers() {
  const search = (document.getElementById('customerSearch').value || '').trim().toLowerCase();
  let list = customers;
  if (search) {
    list = list.filter(c =>
      (c.firstName + ' ' + c.lastName).toLowerCase().includes(search) ||
      c.phone.includes(search)
    );
  }

  document.getElementById('customersBody').innerHTML = list.map(c => `
    <tr>
      <td>${c.firstName} ${c.lastName}</td>
      <td>${c.phone}</td>
      <td>${c.address}</td>
      <td>${customerOrderCount(c.id).toLocaleString('fa-IR')}</td>
      <td>${formatPrice(customerTotal(c.id))}</td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="showCustomerDetail(${c.id})">مشاهده</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6" class="empty-state">مشتری‌ای یافت نشد</td></tr>';
}

document.getElementById('customerSearch').addEventListener('input', renderCustomers);

function showCustomerDetail(id) {
  const c = getCustomer(id);
  if (!c) return;

  const custInvoices = invoices.filter(inv => inv.customerId === id);

  document.getElementById('customerModalTitle').textContent = c.firstName + ' ' + c.lastName;
  document.getElementById('customerDetailContent').innerHTML = `
    <div class="detail-section">
      <div class="detail-row"><span class="label">نام:</span><span class="value">${c.firstName} ${c.lastName}</span></div>
      <div class="detail-row"><span class="label">موبایل:</span><span class="value">${c.phone}</span></div>
      <div class="detail-row"><span class="label">آدرس:</span><span class="value">${c.address}</span></div>
      <div class="detail-row"><span class="label">تعداد خرید:</span><span class="value">${custInvoices.length.toLocaleString('fa-IR')} بار</span></div>
      <div class="detail-row"><span class="label">جمع کل خرید:</span><span class="value">${formatPrice(customerTotal(id))}</span></div>

      <div class="detail-items">
        <h4>تاریخچه خرید</h4>
        ${custInvoices.length === 0 ? '<p class="empty-state">خریدی ثبت نشده</p>' :
          custInvoices.map(inv => `
            <div class="detail-item">
              <span>فاکتور #${inv.id} — ${inv.date}</span>
              <span>${formatPrice(inv.total)}</span>
            </div>
            ${inv.items.map(it => `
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
}

// ===================== فاکتورها =====================

function renderInvoices() {
  const search = (document.getElementById('invoiceSearch').value || '').trim().toLowerCase();
  let list = [...invoices].reverse();

  if (search) {
    list = list.filter(inv => {
      const c = getCustomer(inv.customerId);
      const name = c ? (c.firstName + ' ' + c.lastName).toLowerCase() : '';
      return String(inv.id).includes(search) || name.includes(search) || (c && c.phone.includes(search));
    });
  }

  document.getElementById('invoicesBody').innerHTML = list.map(inv => {
    const c = getCustomer(inv.customerId);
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
}

document.getElementById('invoiceSearch').addEventListener('input', renderInvoices);

function showInvoiceDetail(id) {
  const inv = invoices.find(i => i.id === id);
  if (!inv) return;
  const c = getCustomer(inv.customerId);

  document.getElementById('invoiceModalTitle').textContent = 'فاکتور #' + inv.id;
  document.getElementById('invoiceDetailContent').innerHTML = `
    <div class="detail-section">
      <div class="detail-row"><span class="label">مشتری:</span><span class="value">${c ? c.firstName + ' ' + c.lastName : '—'}</span></div>
      <div class="detail-row"><span class="label">موبایل:</span><span class="value">${c ? c.phone : '—'}</span></div>
      <div class="detail-row"><span class="label">آدرس:</span><span class="value">${c ? c.address : '—'}</span></div>
      <div class="detail-row"><span class="label">تاریخ:</span><span class="value">${inv.date}</span></div>

      <div class="detail-items">
        <h4>اقلام فاکتور</h4>
        ${inv.items.map(it => `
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
}

// ===================== شروع =====================

renderDashboard();
fillSelects();