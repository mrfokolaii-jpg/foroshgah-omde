// داده‌های نمونه محصولات مواد غذایی
const categories = [
  { id: 1, name: 'میوه و سبزی', icon: '🍎' },
  { id: 2, name: 'لبنیات', icon: '🥛' },
  { id: 3, name: 'نان و غلات', icon: '🍞' },
  { id: 4, name: 'گوشت و پروتئین', icon: '🥩' },
  { id: 5, name: 'نوشیدنی', icon: '🥤' },
  { id: 6, name: 'تنقلات', icon: '🍫' },
  { id: 7, name: 'کنسرو و آماده', icon: '🥫' },
  { id: 8, name: 'روغن و ادویه', icon: '🧂' },
];

const products = [
  {
    id: 1,
    title: 'شیر کم‌چرب میهن ۱ لیتری',
    price: 48500,
    oldPrice: 62000,
    discount: 22,
    image: 'https://dkstatics-public.digikala.com/digikala-products/120461761.jpg',
    category: 2
  },
  {
    id: 2,
    title: 'ماست پروبیوتیک کاله ۹۰۰ گرمی',
    price: 69500,
    oldPrice: 85000,
    discount: 18,
    image: 'https://dkstatics-public.digikala.com/digikala-products/113569283.jpg',
    category: 2
  },
  {
    id: 3,
    title: 'نان تست جو دو سر هورسان',
    price: 42000,
    oldPrice: null,
    discount: 0,
    image: 'https://dkstatics-public.digikala.com/digikala-products/121045892.jpg',
    category: 3
  },
  {
    id: 4,
    title: 'تخم مرغ محلی بسته ۶ عددی',
    price: 89000,
    oldPrice: 105000,
    discount: 15,
    image: 'https://dkstatics-public.digikala.com/digikala-products/112890456.jpg',
    category: 4
  },
  {
    id: 5,
    title: 'روغن آفتابگردان لادن ۱.۸ لیتری',
    price: 185000,
    oldPrice: 245000,
    discount: 24,
    image: 'https://dkstatics-public.digikala.com/digikala-products/119876543.jpg',
    category: 8
  },
  {
    id: 6,
    title: 'چیپس خلال سیب‌زمینی مزمز',
    price: 38500,
    oldPrice: 45000,
    discount: 14,
    image: 'https://dkstatics-public.digikala.com/digikala-products/118234567.jpg',
    category: 6
  },
  {
    id: 7,
    title: 'آب معدنی دماوند ۱.۵ لیتری بسته ۶ تایی',
    price: 72000,
    oldPrice: null,
    discount: 0,
    image: 'https://dkstatics-public.digikala.com/digikala-products/115678901.jpg',
    category: 5
  },
  {
    id: 8,
    title: 'رب گوجه فرنگی چین‌چین ۸۰۰ گرمی',
    price: 95000,
    oldPrice: 125000,
    discount: 24,
    image: 'https://dkstatics-public.digikala.com/digikala-products/117890123.jpg',
    category: 7
  },
  {
    id: 9,
    title: 'پنیر سفید ایرانی پاک',
    price: 145000,
    oldPrice: 168000,
    discount: 14,
    image: 'https://dkstatics-public.digikala.com/digikala-products/114567890.jpg',
    category: 2
  },
  {
    id: 10,
    title: 'موز خارجی درجه یک (هر کیلو)',
    price: 125000,
    oldPrice: 145000,
    discount: 14,
    image: 'https://dkstatics-public.digikala.com/digikala-products/116789012.jpg',
    category: 1
  },
  {
    id: 11,
    title: 'گوشت چرخ‌کرده مخلوط گوساله و گوسفند',
    price: 389000,
    oldPrice: 450000,
    discount: 14,
    image: 'https://dkstatics-public.digikala.com/digikala-products/122345678.jpg',
    category: 4
  },
  {
    id: 12,
    title: 'برنج طارم هاشمی ۱۰ کیلویی',
    price: 1250000,
    oldPrice: 1450000,
    discount: 14,
    image: 'https://dkstatics-public.digikala.com/digikala-products/123456789.jpg',
    category: 3
  }
];

// سبد خرید
let cart = [];

// فرمت قیمت به تومان فارسی
function formatPrice(price) {
  return price.toLocaleString('fa-IR') + ' تومان';
}

// رندر دسته‌بندی‌ها
function renderCategories() {
  const container = document.getElementById('categoriesGrid');
  container.innerHTML = categories.map(cat => `
    <a href="#" class="category-item" data-id="${cat.id}">
      <div class="category-icon">${cat.icon}</div>
      <span>${cat.name}</span>
    </a>
  `).join('');
}

// ساخت کارت محصول
function createProductCard(product) {
  const discountBadge = product.discount > 0 
    ? `<span class="product-badge">${product.discount}٪</span>` 
    : '';
  
  const oldPriceHtml = product.oldPrice 
    ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>` 
    : '';

  return `
    <div class="product-card" data-id="${product.id}">
      ${discountBadge}
      <img src="${product.image}" alt="${product.title}" class="product-image" 
           onerror="this.src='https://via.placeholder.com/200x200?text=محصول'" />
      <div class="product-info">
        <h4 class="product-title">${product.title}</h4>
        <div class="product-price-row">
          <div class="price-box">
            ${oldPriceHtml}
            <span class="current-price">${formatPrice(product.price)}</span>
          </div>
          <button class="add-btn" onclick="addToCart(${product.id})">
            <i class="ri-add-line"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

// رندر پیشنهادهای شگفت‌انگیز (محصولات دارای تخفیف)
function renderOffers() {
  const container = document.getElementById('offersProducts');
  const offers = products.filter(p => p.discount > 0).slice(0, 6);
  container.innerHTML = offers.map(createProductCard).join('');
}

// رندر محصولات پرفروش
function renderPopular() {
  const container = document.getElementById('popularProducts');
  container.innerHTML = products.map(createProductCard).join('');
}

// اضافه کردن به سبد
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
  
  // انیمیشن دکمه
  const btn = event.currentTarget;
  btn.classList.add('added');
  setTimeout(() => btn.classList.remove('added'), 300);
}

// به‌روزرسانی UI سبد
function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  
  if (totalQty > 0) {
    badge.textContent = totalQty > 9 ? '۹+' : totalQty.toLocaleString('fa-IR');
    badge.classList.add('show');
  } else {
    badge.classList.remove('show');
  }

  renderCartItems();
}

// رندر آیتم‌های سبد
function renderCartItems() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');

  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart">سبد خرید شما خالی است</p>';
    totalEl.textContent = '۰ تومان';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.title}" onerror="this.src='https://via.placeholder.com/64'" />
      <div class="cart-item-info">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span>${item.qty.toLocaleString('fa-IR')}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  totalEl.textContent = formatPrice(total);
}

// تغییر تعداد
function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  updateCartUI();
}

// باز و بسته کردن سبد
function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('overlay').classList.add('show');
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

// رویدادها
document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderOffers();
  renderPopular();

  // باز کردن سبد
  document.querySelector('.cart-nav').addEventListener('click', (e) => {
    e.preventDefault();
    openCart();
  });

  document.getElementById('closeCart').addEventListener('click', closeCart);
  document.getElementById('overlay').addEventListener('click', closeCart);

  // جستجو ساده
  document.getElementById('searchInput').addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    const filtered = query 
      ? products.filter(p => p.title.toLowerCase().includes(query))
      : products;
    
    document.getElementById('popularProducts').innerHTML = filtered.map(createProductCard).join('');
  });
});