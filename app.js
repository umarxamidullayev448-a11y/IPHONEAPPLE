// Apple Uzbekistan — Asosiy Frontend Mantiqi (Vanilla JS, HTML/CSS/JS alohida versiya)
(function () {
  const PRODUCTS = window.APPLE_PRODUCTS || [];
  const CART_KEY = 'apple_uz_static_cart_v1';
  const WISHLIST_KEY = 'apple_uz_static_wishlist_v1';

  const REGIONS = {
    'Toshkent shahri': ['Chilonzor tumani', 'Yunusobod tumani', 'Mirzo Ulug‘bek tumani', 'Shayxontohur tumani', 'Yakkasaroy tumani', 'Mirobod tumani'],
    'Toshkent viloyati': ['Chirchiq shahri', 'Olmaliq shahri', 'Angren shahri', 'Qibray tumani'],
    'Samarqand viloyati': ['Samarqand shahri', 'Urgut tumani', 'Kattaqo‘rg‘on shahri'],
    'Farg‘ona viloyati': ['Farg‘ona shahri', 'Qo‘qon shahri', 'Marg‘ilon shahri'],
    'Andijon viloyati': ['Andijon shahri', 'Asaka tumani', 'Shahrixon tumani'],
    'Namangan viloyati': ['Namangan shahri', 'Chust tumani', 'Pop tumani'],
    'Buxoro viloyati': ['Buxoro shahri', 'G‘ijduvon tumani', 'Kogon shahri'],
    'Xorazm viloyati': ['Urganch shahri', 'Xiva shahri'],
    'Qashqadaryo viloyati': ['Qarshi shahri', 'Shahrisabz shahri'],
    'Surxondaryo viloyati': ['Termiz shahri', 'Denov tumani'],
    'Navoiy viloyati': ['Navoiy shahri', 'Zarafshon shahri'],
    'Jizzax viloyati': ['Jizzax shahri', 'Zomin tumani'],
    'Sirdaryo viloyati': ['Guliston shahri', 'Yangiyer shahri'],
    'Qoraqalpog‘iston Respublikasi': ['Nukus shahri', 'Qo‘ng‘irot tumani'],
  };

  function formatUZS(n) {
    return Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' so‘m';
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fallbackSvg(label) {
    const safe = esc(label);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500"><rect width="500" height="500" fill="#f5f5f7"/><text x="250" y="235" text-anchor="middle" font-size="48" fill="#1d1d1f"></text><text x="250" y="295" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#1d1d1f">${safe}</text></svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  window.appleImgErr = function (el, alt) {
    if (!el.dataset.fb) {
      el.dataset.fb = '1';
      el.src = fallbackSvg(alt || 'Apple Uzbekistan');
    }
  };

  function showToast(msg, isError) {
    const box = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  // Cart & Wishlist helpers
  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadges();
  }
  function addToCart(productId, colorName, storageLabel, qty) {
    const p = PRODUCTS.find((x) => x.id === productId);
    if (!p) return;
    const c = p.colors.find((x) => x.name === colorName) || p.colors[0];
    const s = p.storages.find((x) => x.label === storageLabel) || p.storages[0];
    const unitPrice = p.price + (s ? s.priceDelta : 0);
    const key = `${p.id}__${c.name}__${s.label}`;
    const cart = getCart();
    const existing = cart.find((i) => i.key === key);
    if (existing) existing.quantity += qty || 1;
    else {
      cart.push({
        key,
        productId: p.id,
        name: p.name,
        image: c.image || p.image,
        color: c.name,
        colorHex: c.hex,
        storage: s.label,
        unitPrice,
        quantity: qty || 1,
      });
    }
    saveCart(cart);
  }

  function getWishlist() {
    try { return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]'); } catch { return []; }
  }
  function toggleWishlist(id) {
    const list = getWishlist();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    updateBadges();
    return idx === -1;
  }

  function updateBadges() {
    const cartCount = getCart().reduce((sum, i) => sum + i.quantity, 0);
    const wishCount = getWishlist().length;
    const cb = document.getElementById('cartBadge');
    const wb = document.getElementById('wishlistBadge');
    if (cb) {
      cb.textContent = cartCount;
      cb.classList.toggle('hidden', cartCount === 0);
    }
    if (wb) {
      wb.textContent = wishCount;
      wb.classList.toggle('hidden', wishCount === 0);
    }

    const user = window.AppleAuth.getCurrentUser();
    const navAuth = document.getElementById('navAuthActions');
    const mobAuth = document.getElementById('mobileAuthLinks');
    if (navAuth) {
      navAuth.innerHTML = user
        ? `<a href="#/profil" class="btn btn-light btn-sm">${esc(user.firstName)}</a>
           <a href="#/buyurtmalar" class="btn btn-light btn-sm">Buyurtmalar</a>
           <button type="button" class="btn btn-danger btn-sm" id="navLogoutBtn">Chiqish</button>`
        : `<a href="#/kirish" class="btn btn-light btn-sm">Kirish</a>
           <a href="#/royxatdan-otish" class="btn btn-dark btn-sm">Ro‘yxatdan o‘tish</a>`;
    }
    if (mobAuth) {
      mobAuth.innerHTML = user
        ? `<a href="#/profil" class="btn btn-light btn-sm">Profil (${esc(user.firstName)})</a>
           <a href="#/buyurtmalar" class="btn btn-light btn-sm">Buyurtmalar</a>
           <button type="button" class="btn btn-danger btn-sm" id="mobLogoutBtn">Chiqish</button>`
        : `<a href="#/kirish" class="btn btn-light btn-sm">Kirish</a>
           <a href="#/royxatdan-otish" class="btn btn-blue btn-sm">Ro‘yxatdan o‘tish</a>`;
    }
    document.getElementById('navLogoutBtn')?.addEventListener('click', () => {
      window.AppleAuth.logout();
      updateBadges();
      showToast('Tizimdan chiqdingiz');
      location.hash = '#/';
    });
    document.getElementById('mobLogoutBtn')?.addEventListener('click', () => {
      window.AppleAuth.logout();
      updateBadges();
      document.getElementById('mobileDrawer').classList.add('hidden');
      location.hash = '#/';
    });
  }

  function renderProductCard(p) {
    const wish = getWishlist().includes(p.id);
    const activeColor = p.colors[0] || { name: 'Standart', hex: '#1d1d1f', image: p.image };
    return `
      <article class="product-card" data-pid="${esc(p.id)}" data-color="${esc(activeColor.name)}">
        <div class="card-top">
          <span class="card-badge">${esc(p.badge || p.series)}</span>
          <button type="button" class="wish-btn ${wish ? 'active' : ''}" data-wish="${esc(p.id)}" title="Sevimlilar">♥</button>
        </div>
        <a href="#/mahsulot/${esc(p.slug)}" class="card-img-wrap">
          <img src="${esc(activeColor.image)}" alt="${esc(p.name)}" loading="lazy" onerror="appleImgErr(this, '${esc(p.name)}')" />
        </a>
        <div class="swatches">
          ${p.colors
            .map(
              (c, idx) =>
                `<button type="button" class="swatch ${idx === 0 ? 'active' : ''}" style="background:${esc(c.hex)}" title="${esc(c.name)}" data-swatch-pid="${esc(p.id)}" data-swatch-img="${esc(c.image)}" data-swatch-name="${esc(c.name)}"></button>`
            )
            .join('')}
        </div>
        <div class="card-meta">
          <span>${esc(p.defaultStorage)}</span>
          <span class="card-color-label">${esc(activeColor.name)}</span>
        </div>
        <a href="#/mahsulot/${esc(p.slug)}"><h3 class="card-title">${esc(p.name)}</h3></a>
        <p class="card-desc">${esc(p.shortDesc)}</p>
        <div class="card-specs">
          <div><strong>Chip:</strong> ${esc(p.specs.processor)}</div>
          <div><strong>Displey:</strong> ${esc(p.specs.display)}</div>
          <div><strong>Kamera:</strong> ${esc(p.specs.camera)}</div>
          <div><strong>Batareya:</strong> ${esc(p.specs.battery)}</div>
        </div>
        <div class="card-price">
          <strong>${formatUZS(p.price)}</strong>
          ${p.oldPrice ? `<del>${formatUZS(p.oldPrice)}</del>` : ''}
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-light btn-sm" data-add-cart="${esc(p.id)}">Savatchaga</button>
          <button type="button" class="btn btn-blue btn-sm" data-buy-now="${esc(p.id)}">Sotib olish</button>
        </div>
        <a href="#/mahsulot/${esc(p.slug)}" class="card-detail-link">Batafsil ma’lumot &rsaquo;</a>
      </article>
    `;
  }

  function bindCardEvents(root) {
    root.querySelectorAll('[data-swatch-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        card.dataset.color = btn.dataset.swatchName;
        card.querySelector('.card-img-wrap img').src = btn.dataset.swatchImg;
        card.querySelector('.card-color-label').textContent = btn.dataset.swatchName;
        card.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    root.querySelectorAll('[data-wish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const added = toggleWishlist(btn.dataset.wish);
        btn.classList.toggle('active', added);
        showToast(added ? 'Sevimlilarga qo‘shildi' : 'Sevimlilardan olib tashlandi');
      });
    });

    root.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const p = PRODUCTS.find((x) => x.id === btn.dataset.addCart);
        addToCart(p.id, card.dataset.color, p.defaultStorage, 1);
        showToast(`${p.name} savatchaga qo‘shildi`);
      });
    });

    root.querySelectorAll('[data-buy-now]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const p = PRODUCTS.find((x) => x.id === btn.dataset.buyNow);
        addToCart(p.id, card.dataset.color, p.defaultStorage, 1);
        location.hash = '#/buyurtma';
      });
    });
  }

  // ==================== PAGES ====================
  function renderHome(app) {
    const featured = PRODUCTS.filter((p) => p.category === 'iphone' && p.isFeatured).slice(0, 4);
    const popular = PRODUCTS.filter((p) =>
      ['iphone-17-pro-max-256', 'iphone-air-256', 'iphone-16-pro-max-256', 'iphone-16e', 'macbook-air-13-m5', 'ipad-pro-13-m4', 'watch-ultra-4', 'airpods-pro-3'].includes(p.id)
    );

    const cats = [
      { title: 'iPhone', sub: 'iPhone 17 Pro Max, Air va barcha avlodlar', to: '#/iphone', img: 'https://www.apple.com/v/iphone/home/cl/images/overview/select/iphone_18_pro__feg8kpsix2ie_large_2x.jpg' },
      { title: 'Mac', sub: 'MacBook Air M5, Pro va iMac', to: '#/mac', img: 'https://www.apple.com/assets-www/en_WW/mac/04_product_tile/large/mba_13_15_286f55670_2x.jpg' },
      { title: 'iPad', sub: 'iPad Pro M4, Air va mini', to: '#/ipad', img: 'https://www.apple.com/assets-www/en_WW/ipad/03_product_tile/large/ipad_pro_30558c612_2x.png' },
      { title: 'Apple Watch', sub: 'Ultra 4, Series 12 va SE 3', to: '#/watch', img: 'https://www.apple.com/assets-www/en_WW/watch/01_product_tile/large/s12_46e8af92c_2x.png' },
      { title: 'AirPods', sub: 'AirPods Pro 3, 4 va Max', to: '#/airpods', img: 'https://www.apple.com/v/airpods/compare/k/images/overview/airpods_pro_3_white__doiqzzyvwxyu_large_2x.png' },
      { title: 'Aksessuarlar', sub: 'MagSafe, AirTag, Apple Pencil', to: '#/aksessuarlar', img: 'https://www.apple.com/v/iphone/home/cl/images/overview/essentials/iphone_accessories__ds7uejsudeoi_large_2x.jpg' },
    ];

    app.innerHTML = `
      <section class="hero-dark">
        <div class="hero-pill">Yangi avlod O‘zbekistonda</div>
        <h1>iPhone 17 Pro Max</h1>
        <p>A19 Pro quvvati. Pro Fusion kamera. Cheksiz imkoniyatlar.</p>
        <div class="hero-cta">
          <a href="#/mahsulot/iphone-17-pro-max-256gb" class="btn btn-blue btn-lg">Sotib olish</a>
          <a href="#/iphone" class="btn btn-outline-blue btn-lg">Barcha iPhone’lar &rarr;</a>
        </div>
        <img class="hero-dark-img" src="https://www.apple.com/v/iphone/home/cl/images/overview/priority-router/hero_iphone_18_pro__faygyzbu2yq2_large_2x.jpg" alt="iPhone 17 Pro Max" onerror="appleImgErr(this, 'iPhone 17 Pro Max')" />
      </section>

      <section class="hero-split">
        <div class="container hero-split-grid">
          <div>
            <small style="color:var(--blue);font-weight:700;text-transform:uppercase;">Tarixdagi eng yupqa iPhone</small>
            <h2>iPhone Air</h2>
            <p style="color:var(--muted);margin:12px 0 24px;font-size:17px;">Atigi 5.6 mm qalinlikdagi titan korpus, 6.5&quot; ProMotion ekran va A19 Pro chipi.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a href="#/mahsulot/iphone-air-256gb" class="btn btn-dark btn-lg">Buyurtma berish</a>
              <a href="#/iphone" class="btn btn-light btn-lg" style="border:1px solid var(--border);">Katalogni ko‘rish</a>
            </div>
          </div>
          <div>
            <img src="https://www.apple.com/v/iphone/home/cl/images/overview/select/iphone_air__behibcx1cfde_large_2x.jpg" alt="iPhone Air" onerror="appleImgErr(this, 'iPhone Air')" />
          </div>
        </div>
      </section>

      <section class="section container">
        <div class="section-header">
          <div><h2>Apple ekotizimi.</h2><p>Sizning vazifalaringizga mos qurilmani tanlang.</p></div>
          <a href="#/qidiruv" style="color:var(--blue);font-weight:600;font-size:14px;">Barcha ${PRODUCTS.length} ta mahsulot &rarr;</a>
        </div>
        <div class="category-grid">
          ${cats
            .map(
              (c) => `<a href="${c.to}" class="category-card">
                <img src="${c.img}" alt="${c.title}" onerror="appleImgErr(this, '${c.title}')" />
                <h3>${c.title}</h3>
                <p>${c.sub}</p>
              </a>`
            )
            .join('')}
        </div>
      </section>

      <section class="section container" style="padding-top:10px;">
        <div class="section-header">
          <div><h2>Yangi iPhone modellari.</h2><p>iPhone 17 Pro Max, iPhone Air, iPhone 16 Pro Max va iPhone 16e.</p></div>
          <a href="#/iphone" style="color:var(--blue);font-weight:600;font-size:14px;">Barcha iPhone avlodlari &rarr;</a>
        </div>
        <div class="products-grid">${featured.map(renderProductCard).join('')}</div>
      </section>

      <section class="section" style="background:var(--gray);border-top:1px solid var(--gray-2);">
        <div class="container">
          <div class="section-header">
            <div><h2>Eng ommabop mahsulotlar.</h2><p>Eng ko‘p tanlanadigan Apple qurilmalari.</p></div>
          </div>
          <div class="products-grid">${popular.map(renderProductCard).join('')}</div>
        </div>
      </section>
    `;
    bindCardEvents(app);
  }

  function renderCatalog(app, category, initialQuery) {
    const titles = {
      iphone: ['iPhone', 'iPhone 17 Pro Max, iPhone Air, iPhone 16, 15, 14, 13, 12, SE va barcha oldingi avlodlar.'],
      mac: ['Mac', 'MacBook Air M5, MacBook Pro M5 Max, iMac 24 M4, Mac mini va Mac Studio.'],
      ipad: ['iPad', 'iPad Pro M4, iPad Air M4/M3, iPad A16 va iPad mini A17 Pro.'],
      watch: ['Apple Watch', 'Apple Watch Ultra 4, Series 12, Series 11 Titan va SE 3.'],
      airpods: ['AirPods', 'AirPods Pro 3, AirPods 4 ANC va AirPods Max USB-C.'],
      aksessuarlar: ['Aksessuarlar', 'AirTag, Apple Pencil Pro, Magic Keyboard, MagSafe g‘ilof va quvvatlagichlar.'],
    };
    const [title, sub] = category ? titles[category] : ['Barcha Apple mahsulotlari', 'Qidiruv va filter yordamida kerakli qurilmani toping.'];

    const state = {
      q: initialQuery || '',
      cat: category || 'Barchasi',
      series: 'Barchasi',
      storage: 'Barchasi',
      color: 'Barchasi',
      sort: 'newest',
    };

    function getBase() {
      if (category) return PRODUCTS.filter((p) => p.category === category);
      if (state.cat !== 'Barchasi') return PRODUCTS.filter((p) => p.category === state.cat);
      return PRODUCTS;
    }

    function updateCatalog() {
      const base = getBase();
      const seriesSet = ['Barchasi', ...new Set(base.map((p) => p.series))];
      const storageSet = ['Barchasi', ...new Set(base.flatMap((p) => p.storages.map((s) => s.label)))];
      const colorSet = ['Barchasi', ...new Set(base.flatMap((p) => p.colors.map((c) => c.name)))];

      const filtered = base
        .filter((p) => {
          if (state.q) {
            const hay = `${p.name} ${p.series} ${p.shortDesc} ${p.specs.processor}`.toLowerCase();
            if (!hay.includes(state.q.toLowerCase())) return false;
          }
          if (state.series !== 'Barchasi' && p.series !== state.series) return false;
          if (state.storage !== 'Barchasi' && !p.storages.some((s) => s.label === state.storage)) return false;
          if (state.color !== 'Barchasi' && !p.colors.some((c) => c.name === state.color)) return false;
          return true;
        })
        .sort((a, b) => {
          if (state.sort === 'price-asc') return a.price - b.price;
          if (state.sort === 'price-desc') return b.price - a.price;
          return b.generationYear - a.generationYear || b.price - a.price;
        });

      document.getElementById('seriesSelect').innerHTML = seriesSet
        .map((s) => `<option value="${esc(s)}" ${s === state.series ? 'selected' : ''}>${s === 'Barchasi' ? 'Model: Barchasi' : esc(s)}</option>`)
        .join('');
      document.getElementById('storageSelect').innerHTML = storageSet
        .map((s) => `<option value="${esc(s)}" ${s === state.storage ? 'selected' : ''}>${s === 'Barchasi' ? 'Xotira: Barchasi' : esc(s)}</option>`)
        .join('');
      document.getElementById('colorSelect').innerHTML = colorSet
        .map((c) => `<option value="${esc(c)}" ${c === state.color ? 'selected' : ''}>${c === 'Barchasi' ? 'Rang: Barchasi' : esc(c)}</option>`)
        .join('');

      document.getElementById('seriesPills').innerHTML = seriesSet
        .map((s) => `<button type="button" class="pill ${s === state.series ? 'active' : ''}" data-pill="${esc(s)}">${esc(s)}</button>`)
        .join('');
      document.querySelectorAll('[data-pill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.series = btn.dataset.pill;
          updateCatalog();
        });
      });

      document.getElementById('catalogCount').textContent = `Topildi: ${filtered.length} ta`;
      const grid = document.getElementById('catalogGrid');
      grid.innerHTML = filtered.length
        ? filtered.map(renderProductCard).join('')
        : `<div class="panel-gray" style="grid-column:1/-1;text-align:center;padding:50px;"><strong>Hech narsa topilmadi</strong></div>`;
      bindCardEvents(grid);
    }

    app.innerHTML = `
      <div class="container section">
        <div class="section-header">
          <div>
            <small style="color:var(--blue);font-weight:700;text-transform:uppercase;">Apple Uzbekistan Katalogi</small>
            <h1 style="font-size:clamp(28px,4vw,44px);margin-top:4px;">${esc(title)}</h1>
            <p>${esc(sub)}</p>
          </div>
          <span id="catalogCount" style="font-size:13px;font-weight:600;"></span>
        </div>

        <div class="filter-box">
          <div class="filter-grid">
            <input type="text" id="catSearch" class="input" value="${esc(state.q)}" placeholder="Nomi yoki chip bo‘yicha qidirish..." />
            <select id="sortSelect" class="select">
              <option value="newest">Eng yangi mahsulotlar</option>
              <option value="price-asc">Eng arzon &rarr; qimmat</option>
              <option value="price-desc">Eng qimmat &rarr; arzon</option>
            </select>
            <select id="seriesSelect" class="select"></select>
            <select id="storageSelect" class="select"></select>
            <select id="colorSelect" class="select"></select>
          </div>
        </div>

        <div class="series-pills" id="seriesPills"></div>
        <div class="products-grid" id="catalogGrid"></div>
      </div>
    `;

    document.getElementById('catSearch').addEventListener('input', (e) => {
      state.q = e.target.value;
      updateCatalog();
    });
    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sort = e.target.value;
      updateCatalog();
    });
    document.getElementById('seriesSelect').addEventListener('change', (e) => {
      state.series = e.target.value;
      updateCatalog();
    });
    document.getElementById('storageSelect').addEventListener('change', (e) => {
      state.storage = e.target.value;
      updateCatalog();
    });
    document.getElementById('colorSelect').addEventListener('change', (e) => {
      state.color = e.target.value;
      updateCatalog();
    });

    updateCatalog();
  }

  function renderDetail(app, slug) {
    const p = PRODUCTS.find((x) => x.slug === slug || x.id === slug);
    if (!p) {
      app.innerHTML = `<div class="container section" style="text-align:center;"><h2>Mahsulot topilmadi</h2><a href="#/iphone" class="btn btn-blue" style="margin-top:16px;">Katalogga qaytish</a></div>`;
      return;
    }

    let selColor = p.colors[0];
    let selStorage = p.storages.find((s) => s.label === p.defaultStorage) || p.storages[0];
    let qty = 1;

    const similar = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);

    function refreshPrice() {
      const total = p.price + (selStorage ? selStorage.priceDelta : 0);
      document.getElementById('detailPrice').textContent = formatUZS(total);
      document.getElementById('detailColorLabel').textContent = selColor.name;
      document.getElementById('detailMainImg').src = selColor.image;
      document.getElementById('detailQty').textContent = qty;
    }

    app.innerHTML = `
      <div class="container section">
        <div style="margin-bottom:24px;">
          <button type="button" class="btn btn-light btn-sm" onclick="history.back()">&larr; Orqaga qaytish</button>
        </div>

        <div class="detail-grid">
          <div class="detail-img-box">
            <img id="detailMainImg" src="${esc(selColor.image)}" alt="${esc(p.name)}" onerror="appleImgErr(this, '${esc(p.name)}')" />
          </div>

          <div>
            <small style="color:var(--blue);font-weight:700;">${esc(p.series)} · ${p.generationYear}</small>
            <h1 style="font-size:clamp(26px,4vw,38px);margin-top:6px;">${esc(p.name)}</h1>
            <div style="margin-top:10px;display:flex;align-items:baseline;gap:12px;">
              <strong id="detailPrice" style="font-size:28px;">${formatUZS(p.price)}</strong>
              ${p.oldPrice ? `<del style="color:#86868b;">${formatUZS(p.oldPrice)}</del>` : ''}
            </div>
            <p style="margin-top:14px;color:#424245;">${esc(p.description)}</p>

            <div style="margin-top:22px;">
              <span class="form-label">Rang: <strong id="detailColorLabel">${esc(selColor.name)}</strong></span>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                ${p.colors
                  .map(
                    (c, idx) =>
                      `<button type="button" class="option-btn ${idx === 0 ? 'active' : ''}" data-dc="${idx}" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;">
                        <span style="width:14px;height:14px;border-radius:50%;background:${esc(c.hex)};border:1px solid rgba(0,0,0,0.2);"></span>
                        <span style="font-size:12px;font-weight:600;">${esc(c.name)}</span>
                      </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div style="margin-top:20px;">
              <span class="form-label">Xotira / Konfiguratsiya:</span>
              <div class="option-grid">
                ${p.storages
                  .map(
                    (s, idx) =>
                      `<button type="button" class="option-btn ${s.label === selStorage.label ? 'active' : ''}" data-ds="${idx}">
                        <strong style="display:block;font-size:13px;">${esc(s.label)}</strong>
                        <small style="color:var(--muted);">${formatUZS(p.price + s.priceDelta)}</small>
                      </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
              <div class="qty-box">
                <button type="button" id="qtyMinus">−</button>
                <span id="detailQty" style="font-weight:700;min-width:20px;text-align:center;">1</span>
                <button type="button" id="qtyPlus">+</button>
              </div>
              <button type="button" id="detailAddCart" class="btn btn-dark btn-lg" style="flex:1;">Savatchaga qo‘shish</button>
              <button type="button" id="detailBuyNow" class="btn btn-blue btn-lg" style="flex:1;">Sotib olish</button>
            </div>

            <div class="spec-table">
              <div class="spec-row"><small>Protsessor</small><strong>${esc(p.specs.processor)}</strong></div>
              <div class="spec-row"><small>Displey</small><strong>${esc(p.specs.display)}</strong></div>
              <div class="spec-row"><small>Kamera</small><strong>${esc(p.specs.camera)}</strong></div>
              <div class="spec-row"><small>Batareya</small><strong>${esc(p.specs.battery)}</strong></div>
              <div class="spec-row"><small>Operatsion tizim</small><strong>${esc(p.specs.os)}</strong></div>
              <div class="spec-row"><small>Aloqa</small><strong>${esc(p.specs.connectivity)}</strong></div>
            </div>
          </div>
        </div>

        <div style="margin-top:64px;">
          <h2 style="margin-bottom:20px;">O‘xshash mahsulotlar</h2>
          <div class="products-grid" id="similarGrid">${similar.map(renderProductCard).join('')}</div>
        </div>
      </div>
    `;

    app.querySelectorAll('[data-dc]').forEach((b) => {
      b.addEventListener('click', () => {
        selColor = p.colors[Number(b.dataset.dc)];
        app.querySelectorAll('[data-dc]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        refreshPrice();
      });
    });

    app.querySelectorAll('[data-ds]').forEach((b) => {
      b.addEventListener('click', () => {
        selStorage = p.storages[Number(b.dataset.ds)];
        app.querySelectorAll('[data-ds]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        refreshPrice();
      });
    });

    document.getElementById('qtyMinus').addEventListener('click', () => {
      qty = Math.max(1, qty - 1);
      refreshPrice();
    });
    document.getElementById('qtyPlus').addEventListener('click', () => {
      qty += 1;
      refreshPrice();
    });
    document.getElementById('detailAddCart').addEventListener('click', () => {
      addToCart(p.id, selColor.name, selStorage.label, qty);
      showToast(`${p.name} savatchaga qo‘shildi`);
    });
    document.getElementById('detailBuyNow').addEventListener('click', () => {
      addToCart(p.id, selColor.name, selStorage.label, qty);
      location.hash = '#/buyurtma';
    });

    bindCardEvents(document.getElementById('similarGrid'));
  }

  function renderCart(app) {
    const cart = getCart();
    if (!cart.length) {
      app.innerHTML = `<div class="container section" style="text-align:center;padding:80px 20px;">
        <h1>Savatchangiz bo‘sh</h1>
        <p style="color:var(--muted);margin:10px 0 24px;">Yoqtirgan Apple qurilmalaringizni tanlang va savatchaga qo‘shing.</p>
        <a href="#/iphone" class="btn btn-blue btn-lg">iPhone katalogiga o‘tish</a>
      </div>`;
      return;
    }

    const totalSum = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const totalQty = cart.reduce((s, i) => s + i.quantity, 0);

    app.innerHTML = `
      <div class="container section">
        <div class="section-header">
          <div><h1>Savatcha</h1><p>Jami: ${totalQty} dona mahsulot</p></div>
          <button type="button" class="btn btn-danger btn-sm" id="clearCartBtn">Savatchani tozalash</button>
        </div>
        <div class="two-col">
          <div>
            ${cart
              .map(
                (i) => `<div class="cart-item">
                  <img src="${esc(i.image)}" alt="${esc(i.name)}" onerror="appleImgErr(this, '${esc(i.name)}')" />
                  <div style="flex:1;min-width:180px;">
                    <a href="#/mahsulot/${esc(i.productId)}" style="font-weight:600;">${esc(i.name)}</a>
                    <div style="font-size:12px;color:var(--muted);">${esc(i.color)} · ${esc(i.storage)}</div>
                    <div style="font-size:13px;font-weight:600;margin-top:4px;">${formatUZS(i.unitPrice)}</div>
                  </div>
                  <div class="qty-box">
                    <button type="button" data-cminus="${esc(i.key)}">−</button>
                    <span>${i.quantity}</span>
                    <button type="button" data-cplus="${esc(i.key)}">+</button>
                  </div>
                  <strong style="min-width:120px;text-align:right;">${formatUZS(i.unitPrice * i.quantity)}</strong>
                  <button type="button" class="btn btn-light btn-sm" data-crem="${esc(i.key)}">O‘chirish</button>
                </div>`
              )
              .join('')}
          </div>
          <aside class="panel-gray">
            <h3>Buyurtma xulosasi</h3>
            <div style="margin:16px 0;display:grid;gap:8px;font-size:14px;">
              <div style="display:flex;justify-content:space-between;"><span>Mahsulotlar (${totalQty})</span><span>${formatUZS(totalSum)}</span></div>
              <div style="display:flex;justify-content:space-between;"><span>Yetkazib berish</span><span style="color:#16a34a;">Bepul</span></div>
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:18px;padding-top:10px;border-top:1px solid var(--border);"><span>Umumiy summa</span><span>${formatUZS(totalSum)}</span></div>
            </div>
            <a href="#/buyurtma" class="btn btn-blue btn-lg" style="width:100%;">Buyurtma berish &rarr;</a>
          </aside>
        </div>
      </div>
    `;

    document.getElementById('clearCartBtn').addEventListener('click', () => {
      saveCart([]);
      renderCart(app);
      showToast('Savatcha tozalandi');
    });
    app.querySelectorAll('[data-cminus]').forEach((b) =>
      b.addEventListener('click', () => {
        const c = getCart();
        const item = c.find((x) => x.key === b.dataset.cminus);
        if (item) {
          item.quantity -= 1;
          saveCart(c.filter((x) => x.quantity > 0));
          renderCart(app);
        }
      })
    );
    app.querySelectorAll('[data-cplus]').forEach((b) =>
      b.addEventListener('click', () => {
        const c = getCart();
        const item = c.find((x) => x.key === b.dataset.cplus);
        if (item) {
          item.quantity += 1;
          saveCart(c);
          renderCart(app);
        }
      })
    );
    app.querySelectorAll('[data-crem]').forEach((b) =>
      b.addEventListener('click', () => {
        saveCart(getCart().filter((x) => x.key !== b.dataset.crem));
        renderCart(app);
      })
    );
  }

  function renderWishlist(app) {
    const ids = getWishlist();
    const list = PRODUCTS.filter((p) => ids.includes(p.id));
    if (!list.length) {
      app.innerHTML = `<div class="container section" style="text-align:center;padding:80px 20px;">
        <h1>Sevimlilar ro‘yxati bo‘sh</h1>
        <p style="color:var(--muted);margin:10px 0 24px;">Mahsulotlardagi ♥ tugmasini bosing.</p>
        <a href="#/iphone" class="btn btn-blue btn-lg">Katalogni ko‘rish</a>
      </div>`;
      return;
    }
    app.innerHTML = `<div class="container section">
      <div class="section-header"><div><h1>Sevimlilar</h1><p>${list.length} ta saqlangan mahsulot</p></div></div>
      <div class="products-grid" id="wishGrid">${list.map(renderProductCard).join('')}</div>
    </div>`;
    bindCardEvents(document.getElementById('wishGrid'));
  }

  function renderCheckout(app) {
    const cart = getCart();
    if (!cart.length) {
      app.innerHTML = `<div class="container section" style="text-align:center;"><h2>Savatchangiz bo‘sh</h2><a href="#/iphone" class="btn btn-blue" style="margin-top:16px;">Mahsulot tanlash</a></div>`;
      return;
    }
    const user = window.AppleAuth.getCurrentUser();
    const totalSum = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const regionNames = Object.keys(REGIONS);

    app.innerHTML = `
      <div class="container section">
        <h1 style="margin-bottom:16px;">Buyurtma berish</h1>
        <div class="alert alert-warn">
          <strong>Demo to‘lov rejimi:</strong> Haqiqiy bank to‘lov tizimlari (Payme, Click, Uzum Bank) ulanmagan. Buyurtmani tasdiqlaganingizda hech qanday mablag‘ yechilmaydi — buyurtma demo rejimda rasmiylashtiriladi.
        </div>
        <div id="checkoutErr" class="alert alert-error hidden"></div>
        <div class="two-col">
          <form id="checkoutForm" class="panel form-stack">
            <div>
              <label class="form-label">Ism-familiya *</label>
              <input type="text" id="coName" class="input" required value="${esc(user ? user.firstName + ' ' + user.lastName : '')}" placeholder="Azizbek Karimov" />
            </div>
            <div>
              <label class="form-label">Telefon raqami *</label>
              <input type="tel" id="coPhone" class="input" required value="${esc(user ? user.phone : '+998')}" placeholder="+998901234567" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label class="form-label">Viloyat *</label>
                <select id="coRegion" class="select">${regionNames.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}</select>
              </div>
              <div>
                <label class="form-label">Tuman *</label>
                <select id="coDistrict" class="select"></select>
              </div>
            </div>
            <div>
              <label class="form-label">Yetkazib berish manzili *</label>
              <input type="text" id="coAddress" class="input" required placeholder="Ko‘cha, uy, xonadon" />
            </div>
            <div>
              <label class="form-label">To‘lov turi (Demo rejim)</label>
              <select id="coPay" class="select">
                <option value="Payme (Demo)">Payme (Demo to‘lov rejimi)</option>
                <option value="Click (Demo)">Click (Demo to‘lov rejimi)</option>
                <option value="Uzum Bank (Demo)">Uzum Bank (Demo to‘lov rejimi)</option>
                <option value="Naqd / Terminal (Demo)">Yetkazib berishda naqd / terminal (Demo)</option>
              </select>
            </div>
            <button type="submit" class="btn btn-blue btn-lg">Buyurtmani tasdiqlash (Demo) — ${formatUZS(totalSum)}</button>
          </form>

          <aside class="panel-gray">
            <h3>Buyurtma tafsilotlari</h3>
            <div style="margin:16px 0;display:grid;gap:10px;">
              ${cart
                .map(
                  (i) => `<div style="display:flex;justify-content:space-between;font-size:13px;">
                    <span>${esc(i.name)} (${esc(i.color)}, ${esc(i.storage)}) × ${i.quantity}</span>
                    <strong>${formatUZS(i.unitPrice * i.quantity)}</strong>
                  </div>`
                )
                .join('')}
            </div>
            <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;justify-content:space-between;font-size:17px;font-weight:700;">
              <span>Umumiy summa:</span><span>${formatUZS(totalSum)}</span>
            </div>
          </aside>
        </div>
      </div>
    `;

    const regEl = document.getElementById('coRegion');
    const distEl = document.getElementById('coDistrict');
    function fillDistricts() {
      distEl.innerHTML = (REGIONS[regEl.value] || [])
        .map((d) => `<option value="${esc(d)}">${esc(d)}</option>`)
        .join('');
    }
    fillDistricts();
    regEl.addEventListener('change', fillDistricts);

    document.getElementById('checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('checkoutErr');
      const fullName = document.getElementById('coName').value.trim();
      const phone = document.getElementById('coPhone').value.trim();
      const address = document.getElementById('coAddress').value.trim();
      if (fullName.length < 3 || address.length < 5) {
        errBox.textContent = 'Ism-familiya va manzilni to‘liq kiriting.';
        errBox.classList.remove('hidden');
        return;
      }
      const order = window.AppleAuth.createOrder({
        fullName,
        phone,
        region: regEl.value,
        district: distEl.value,
        address,
        paymentMethod: document.getElementById('coPay').value,
        items: cart,
        totalAmount: totalSum,
      });
      saveCart([]);
      showToast('Buyurtma demo rejimda tasdiqlandi!');
      app.innerHTML = `<div class="container section" style="max-width:620px;text-align:center;">
        <div class="panel">
          <span class="card-badge" style="background:#fef3c7;color:#92400e;">Demo to‘lov rejimi</span>
          <h1 style="margin:14px 0 8px;">Buyurtmangiz qabul qilindi!</h1>
          <p style="color:var(--muted);">Buyurtma raqami: <strong>${esc(order.id)}</strong></p>
          <p style="margin-top:12px;">Umumiy summa: <strong>${formatUZS(order.totalAmount)}</strong></p>
          <div style="margin-top:24px;display:flex;justify-content:center;gap:12px;">
            <a href="#/buyurtmalar" class="btn btn-blue">Buyurtmalar tarixi</a>
            <a href="#/" class="btn btn-light">Bosh sahifa</a>
          </div>
        </div>
      </div>`;
    });
  }

  function renderLogin(app) {
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <h1 style="text-align:center;margin-bottom:6px;">Tizimga kirish</h1>
          <p style="text-align:center;font-size:13px;color:var(--muted);margin-bottom:22px;">Apple Uzbekistan hisobingizga kiring</p>
          <div id="loginErr" class="alert alert-error hidden"></div>
          <div id="resetInfo" class="alert alert-warn hidden"></div>

          <form id="loginForm" class="form-stack">
            <div>
              <label class="form-label">Email yoki telefon raqami</label>
              <input type="text" id="loginId" class="input" required placeholder="email@example.com yoki +998901234567" />
            </div>
            <div>
              <label class="form-label">Parol</label>
              <input type="password" id="loginPass" class="input" required placeholder="Parolingiz" />
            </div>
            <div style="text-align:right;">
              <button type="button" id="forgotBtn" style="background:none;border:none;color:var(--blue);font-size:12px;cursor:pointer;">Parolni unutdingizmi?</button>
            </div>
            <button type="submit" class="btn btn-blue btn-lg">Kirish</button>
          </form>

          <form id="resetForm" class="form-stack hidden" style="margin-top:16px;">
            <input type="text" id="resetId" class="input" required placeholder="Email yoki telefon" />
            <input type="text" id="resetCode" class="input hidden" placeholder="6 xonali tiklash kodi" />
            <input type="password" id="resetNewPass" class="input hidden" placeholder="Yangi parol" />
            <button type="submit" class="btn btn-dark" id="resetSubmitBtn">Tiklash kodini olish</button>
          </form>

          <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:20px;">
            Hisobingiz yo‘qmi? <a href="#/royxatdan-otish" style="color:var(--blue);font-weight:600;">Ro‘yxatdan o‘tish</a>
          </p>
        </div>
      </div>
    `;

    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        window.AppleAuth.login({
          identifier: document.getElementById('loginId').value,
          password: document.getElementById('loginPass').value,
        });
        updateBadges();
        showToast('Tizimga muvaffaqiyatli kirdingiz');
        location.hash = '#/profil';
      } catch (err) {
        const box = document.getElementById('loginErr');
        box.textContent = err.message;
        box.classList.remove('hidden');
      }
    });

    let resetStage = 1;
    document.getElementById('forgotBtn').addEventListener('click', () => {
      document.getElementById('loginForm').classList.add('hidden');
      document.getElementById('resetForm').classList.remove('hidden');
    });
    document.getElementById('resetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('loginErr');
      const infoBox = document.getElementById('resetInfo');
      errBox.classList.add('hidden');
      try {
        const idVal = document.getElementById('resetId').value;
        if (resetStage === 1) {
          const code = window.AppleAuth.requestReset(idVal);
          infoBox.textContent = 'Demo tiklash kodi: ' + code;
          infoBox.classList.remove('hidden');
          document.getElementById('resetCode').classList.remove('hidden');
          document.getElementById('resetNewPass').classList.remove('hidden');
          document.getElementById('resetSubmitBtn').textContent = 'Parolni yangilash';
          resetStage = 2;
        } else {
          window.AppleAuth.confirmReset({
            identifier: idVal,
            code: document.getElementById('resetCode').value,
            newPassword: document.getElementById('resetNewPass').value,
          });
          showToast('Parol yangilandi!');
          renderLogin(app);
        }
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });
  }

  function renderRegister(app) {
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <h1 style="text-align:center;margin-bottom:6px;">Ro‘yxatdan o‘tish</h1>
          <p style="text-align:center;font-size:13px;color:var(--muted);margin-bottom:22px;">Yangi hisob yarating</p>
          <div id="regErr" class="alert alert-error hidden"></div>
          <form id="regForm" class="form-stack">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div><label class="form-label">Ism *</label><input type="text" id="rFirst" class="input" required /></div>
              <div><label class="form-label">Familiya *</label><input type="text" id="rLast" class="input" required /></div>
            </div>
            <div><label class="form-label">Telefon raqami *</label><input type="tel" id="rPhone" class="input" required value="+998" /></div>
            <div><label class="form-label">Email *</label><input type="email" id="rEmail" class="input" required /></div>
            <div><label class="form-label">Parol *</label><input type="password" id="rPass" class="input" required /></div>
            <div><label class="form-label">Parolni tasdiqlash *</label><input type="password" id="rConfirm" class="input" required /></div>
            <button type="submit" class="btn btn-blue btn-lg">Ro‘yxatdan o‘tish</button>
          </form>
          <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:20px;">
            Hisobingiz bormi? <a href="#/kirish" style="color:var(--blue);font-weight:600;">Kirish</a>
          </p>
        </div>
      </div>
    `;
    document.getElementById('regForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        window.AppleAuth.register({
          firstName: document.getElementById('rFirst').value,
          lastName: document.getElementById('rLast').value,
          phone: document.getElementById('rPhone').value,
          email: document.getElementById('rEmail').value,
          password: document.getElementById('rPass').value,
          confirmPassword: document.getElementById('rConfirm').value,
        });
        updateBadges();
        showToast('Muvaffaqiyatli ro‘yxatdan o‘tdingiz!');
        location.hash = '#/profil';
      } catch (err) {
        const box = document.getElementById('regErr');
        box.textContent = err.message;
        box.classList.remove('hidden');
      }
    });
  }

  function renderProfile(app) {
    const user = window.AppleAuth.getCurrentUser();
    if (!user) { location.hash = '#/kirish'; return; }
    app.innerHTML = `
      <div class="container section" style="max-width:720px;">
        <div class="section-header">
          <div><h1>${esc(user.firstName)} ${esc(user.lastName)}</h1><p>${esc(user.email)}</p></div>
          <div style="display:flex;gap:8px;">
            <a href="#/buyurtmalar" class="btn btn-light btn-sm">Buyurtmalar tarixi</a>
            <button type="button" id="profLogout" class="btn btn-danger btn-sm">Chiqish</button>
          </div>
        </div>
        <div id="profMsg" class="alert alert-success hidden"></div>
        <form id="profForm" class="panel form-stack">
          <div><label class="form-label">Ism</label><input type="text" id="pFirst" class="input" value="${esc(user.firstName)}" required /></div>
          <div><label class="form-label">Familiya</label><input type="text" id="pLast" class="input" value="${esc(user.lastName)}" required /></div>
          <div><label class="form-label">Telefon</label><input type="tel" id="pPhone" class="input" value="${esc(user.phone)}" required /></div>
          <button type="submit" class="btn btn-blue">Saqlash</button>
        </form>
      </div>
    `;
    document.getElementById('profLogout').addEventListener('click', () => {
      window.AppleAuth.logout();
      updateBadges();
      location.hash = '#/';
    });
    document.getElementById('profForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        window.AppleAuth.updateProfile({
          firstName: document.getElementById('pFirst').value,
          lastName: document.getElementById('pLast').value,
          phone: document.getElementById('pPhone').value,
        });
        updateBadges();
        showToast('Profil yangilandi');
      } catch (err) { showToast(err.message, true); }
    });
  }

  function renderOrders(app) {
    const user = window.AppleAuth.getCurrentUser();
    if (!user) { location.hash = '#/kirish'; return; }
    const orders = window.AppleAuth.getMyOrders();
    app.innerHTML = `
      <div class="container section" style="max-width:860px;">
        <div class="section-header">
          <div><h1>Buyurtmalar tarixi</h1><p>Sizning buyurtmalaringiz</p></div>
          <a href="#/profil" class="btn btn-light btn-sm">&larr; Profilga qaytish</a>
        </div>
        ${
          orders.length
            ? orders
                .map(
                  (o) => `<div class="panel" style="margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--gray-2);">
                      <strong>Buyurtma #${esc(o.id)}</strong>
                      <span class="card-badge" style="background:#fef3c7;color:#92400e;">${esc(o.status)}</span>
                      <strong>${formatUZS(o.totalAmount)}</strong>
                    </div>
                    <p style="font-size:12px;color:var(--muted);margin-top:8px;">${esc(o.region)}, ${esc(o.district)}, ${esc(o.address)} · ${esc(o.paymentMethod)}</p>
                  </div>`
                )
                .join('')
            : `<div class="panel-gray" style="text-align:center;padding:50px;">Hali buyurtmalar mavjud emas</div>`
        }
      </div>
    `;
  }

  function renderAbout(app) {
    app.innerHTML = `<div class="container section" style="max-width:860px;">
      <h1>Apple Uzbekistan haqida</h1>
      <p style="margin-top:12px;color:var(--muted);">Biz O‘zbekistondagi foydalanuvchilarga Apple’ning eng so‘nggi va barcha avlod original qurilmalarini kafolat va tezkor yetkazib berish xizmati bilan taqdim etamiz.</p>
      <div class="category-grid" style="margin-top:28px;">
        <div class="panel"><h3>Original Kafolat</h3><p style="font-size:12px;color:var(--muted);margin-top:6px;">1 yillik rasmiy servis kafolati va IMEI tekshiruvi.</p></div>
        <div class="panel"><h3>Tezkor Yetkazish</h3><p style="font-size:12px;color:var(--muted);margin-top:6px;">Toshkentda 2 soatda, viloyatlarga 1–2 kunda yetkazib berish.</p></div>
        <div class="panel"><h3>Barcha Avlodlar</h3><p style="font-size:12px;color:var(--muted);margin-top:6px;">iPhone 17 Pro Max’dan iPhone 6s va SE gacha keng assortiment.</p></div>
      </div>
    </div>`;
  }

  function renderContact(app) {
    app.innerHTML = `<div class="container section">
      <h1 style="margin-bottom:24px;">Biz bilan bog‘laning</h1>
      <div class="two-col">
        <div class="form-stack">
          <div class="panel"><strong>Manzil:</strong><p style="font-size:13px;color:var(--muted);">Toshkent sh., Amir Temur ko‘chasi 108</p></div>
          <div class="panel"><strong>Telefon:</strong><p style="font-size:13px;color:var(--muted);">+998 (71) 200-00-17</p></div>
          <div class="panel"><strong>Ish vaqti:</strong><p style="font-size:13px;color:var(--muted);">Har kuni 09:00 – 21:00</p></div>
        </div>
        <form id="contactForm" class="panel form-stack">
          <h3>Xabar yuborish</h3>
          <input type="text" id="cName" class="input" required placeholder="Ismingiz" />
          <input type="tel" id="cPhone" class="input" value="+998" placeholder="Telefon" />
          <textarea id="cMsg" class="textarea" rows="4" required placeholder="Xabaringiz..."></textarea>
          <button type="submit" class="btn btn-blue">Xabarni yuborish</button>
        </form>
      </div>
    </div>`;
    document.getElementById('contactForm').addEventListener('submit', (e) => {
      e.preventDefault();
      window.AppleAuth.saveContact({
        name: document.getElementById('cName').value,
        phone: document.getElementById('cPhone').value,
        message: document.getElementById('cMsg').value,
      });
      showToast('Xabaringiz yuborildi!');
      e.target.reset();
    });
  }

  // ==================== ROUTER ====================
  function route() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [pathPart, queryPart] = hash.split('?');
    const params = new URLSearchParams(queryPart || '');

    document.querySelectorAll('.nav-links a').forEach((a) => {
      a.classList.toggle('active', a.dataset.route === pathPart);
    });
    document.getElementById('mobileDrawer').classList.add('hidden');
    document.getElementById('searchDrawer').classList.add('hidden');

    const app = document.getElementById('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (pathPart === '/') return renderHome(app);
    if (['/iphone', '/mac', '/ipad', '/watch', '/airpods', '/aksessuarlar'].includes(pathPart)) {
      return renderCatalog(app, pathPart.slice(1));
    }
    if (pathPart === '/qidiruv') return renderCatalog(app, null, params.get('q') || '');
    if (pathPart.startsWith('/mahsulot/')) return renderDetail(app, pathPart.replace('/mahsulot/', ''));
    if (pathPart === '/savatcha') return renderCart(app);
    if (pathPart === '/sevimlilar') return renderWishlist(app);
    if (pathPart === '/buyurtma') return renderCheckout(app);
    if (pathPart === '/kirish') return renderLogin(app);
    if (pathPart === '/royxatdan-otish') return renderRegister(app);
    if (pathPart === '/profil') return renderProfile(app);
    if (pathPart === '/buyurtmalar') return renderOrders(app);
    if (pathPart === '/biz-haqimizda') return renderAbout(app);
    if (pathPart === '/aloqa') return renderContact(app);
    return renderHome(app);
  }

  // Global Search & Mobile Menu bindings
  document.getElementById('searchToggleBtn').addEventListener('click', () => {
    const d = document.getElementById('searchDrawer');
    d.classList.toggle('hidden');
    if (!d.classList.contains('hidden')) document.getElementById('globalSearchInput').focus();
  });

  document.getElementById('globalSearchInput').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const resBox = document.getElementById('searchQuickResults');
    if (!q) { resBox.innerHTML = ''; return; }
    const hits = PRODUCTS.filter((p) => p.name.toLowerCase().includes(q) || p.series.toLowerCase().includes(q)).slice(0, 6);
    resBox.innerHTML = hits
      .map(
        (p) => `<a href="#/mahsulot/${esc(p.slug)}" class="search-result-item">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="appleImgErr(this, '${esc(p.name)}')" />
          <div><div style="font-size:12px;font-weight:600;">${esc(p.name)}</div><div style="font-size:11px;color:var(--blue);">${formatUZS(p.price)}</div></div>
        </a>`
      )
      .join('');
  });

  document.getElementById('globalSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('globalSearchInput').value.trim();
    location.hash = q ? '#/qidiruv?q=' + encodeURIComponent(q) : '#/qidiruv';
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('mobileDrawer').classList.toggle('hidden');
  });

  window.addEventListener('hashchange', route);
  updateBadges();
  route();
})();
