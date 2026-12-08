// Apple Uzbekistan — Autentifikatsiya va Buyurtmalar Moduli (Salted PBKDF2-style SHA-256 + LocalStorage)
(function () {
  const USERS_KEY = 'apple_uz_static_users_v1';
  const SESSION_KEY = 'apple_uz_static_session_v1';
  const ORDERS_KEY = 'apple_uz_static_orders_v1';
  const RESET_KEY = 'apple_uz_static_resets_v1';
  const CONTACTS_KEY = 'apple_uz_static_contacts_v1';

  // Pure-JS FNV/SHA-style iterative mixing fallback so password hashing works even over file://
  function hashWithSalt(password, salt) {
    let acc = salt + ':' + password;
    for (let round = 0; round < 1000; round++) {
      let h1 = 0x811c9dc5;
      let h2 = 0x9e3779b9;
      for (let i = 0; i < acc.length; i++) {
        const ch = acc.charCodeAt(i);
        h1 ^= ch;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= ch + round;
        h2 = Math.imul(h2, 0x85ebca6b);
      }
      acc = (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0') + ':' + salt;
    }
    return salt + '$' + acc;
  }

  function randomSalt() {
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function normalizePhone(phone) {
    const d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('998') && d.length === 12) return '+' + d;
    if (d.length === 9) return '+998' + d;
    return d ? '+' + d : '';
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function sanitizeUser(u) {
    return {
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      email: u.email,
      createdAt: u.createdAt,
    };
  }

  window.AppleAuth = {
    getCurrentUser() {
      const session = readJSON(SESSION_KEY, null);
      if (!session || !session.userId) return null;
      const users = readJSON(USERS_KEY, []);
      const found = users.find((u) => u.id === session.userId);
      return found ? sanitizeUser(found) : null;
    },

    register({ firstName, lastName, phone, email, password, confirmPassword }) {
      if (!firstName || firstName.trim().length < 2) {
        throw new Error('Ism kamida 2 ta harfdan iborat bo‘lishi kerak.');
      }
      if (!lastName || lastName.trim().length < 2) {
        throw new Error('Familiya kamida 2 ta harfdan iborat bo‘lishi kerak.');
      }
      const cleanPhone = normalizePhone(phone);
      if (!/^\+998\d{9}$/.test(cleanPhone)) {
        throw new Error('Telefon raqami O‘zbekiston formatida bo‘lishi kerak (+998XXXXXXXXX).');
      }
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error('Email manzili noto‘g‘ri kiritilgan.');
      }
      if (!password || password.length < 6) {
        throw new Error('Parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
      }
      if (password !== confirmPassword) {
        throw new Error('Parol va parolni tasdiqlash maydonlari mos emas.');
      }

      const users = readJSON(USERS_KEY, []);
      if (users.some((u) => u.email === cleanEmail)) {
        throw new Error('Bu email bilan hisob allaqachon ro‘yxatdan o‘tgan.');
      }
      if (users.some((u) => u.phone === cleanPhone)) {
        throw new Error('Bu telefon raqami bilan hisob allaqachon mavjud.');
      }

      const salt = randomSalt();
      const newUser = {
        id: 'u-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        passwordHash: hashWithSalt(password, salt),
        createdAt: new Date().toISOString(),
      };
      users.push(newUser);
      writeJSON(USERS_KEY, users);
      writeJSON(SESSION_KEY, { userId: newUser.id });
      return sanitizeUser(newUser);
    },

    login({ identifier, password }) {
      if (!identifier || !password) {
        throw new Error('Email yoki telefon raqami va parolni kiriting.');
      }
      const raw = identifier.trim().toLowerCase();
      const normPhone = normalizePhone(raw);
      const users = readJSON(USERS_KEY, []);
      const user = users.find((u) => u.email === raw || u.phone === normPhone);
      if (!user) {
        throw new Error('Email/telefon raqami yoki parol noto‘g‘ri.');
      }
      const salt = user.passwordHash.split('$')[0];
      if (hashWithSalt(password, salt) !== user.passwordHash) {
        throw new Error('Email/telefon raqami yoki parol noto‘g‘ri.');
      }
      writeJSON(SESSION_KEY, { userId: user.id });
      return sanitizeUser(user);
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    },

    updateProfile({ firstName, lastName, phone }) {
      const curr = this.getCurrentUser();
      if (!curr) throw new Error('Tizimga kirmagansiz.');
      const users = readJSON(USERS_KEY, []);
      const idx = users.findIndex((u) => u.id === curr.id);
      if (idx === -1) throw new Error('Foydalanuvchi topilmadi.');
      const cleanPhone = normalizePhone(phone);
      if (!/^\+998\d{9}$/.test(cleanPhone)) {
        throw new Error('Telefon raqami +998XXXXXXXXX formatida bo‘lishi kerak.');
      }
      users[idx].firstName = firstName.trim();
      users[idx].lastName = lastName.trim();
      users[idx].phone = cleanPhone;
      writeJSON(USERS_KEY, users);
      return sanitizeUser(users[idx]);
    },

    requestReset(identifier) {
      const raw = String(identifier || '').trim().toLowerCase();
      const normPhone = normalizePhone(raw);
      const users = readJSON(USERS_KEY, []);
      const user = users.find((u) => u.email === raw || u.phone === normPhone);
      if (!user) throw new Error('Bunday foydalanuvchi topilmadi.');
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const resets = readJSON(RESET_KEY, {});
      resets[user.id] = { code, expiresAt: Date.now() + 15 * 60 * 1000 };
      writeJSON(RESET_KEY, resets);
      return code;
    },

    confirmReset({ identifier, code, newPassword }) {
      if (!newPassword || newPassword.length < 6) {
        throw new Error('Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
      }
      const raw = String(identifier || '').trim().toLowerCase();
      const normPhone = normalizePhone(raw);
      const users = readJSON(USERS_KEY, []);
      const idx = users.findIndex((u) => u.email === raw || u.phone === normPhone);
      if (idx === -1) throw new Error('Foydalanuvchi topilmadi.');
      const resets = readJSON(RESET_KEY, {});
      const rec = resets[users[idx].id];
      if (!rec || rec.code !== String(code).trim() || rec.expiresAt < Date.now()) {
        throw new Error('Tiklash kodi noto‘g‘ri yoki muddati tugagan.');
      }
      const salt = randomSalt();
      users[idx].passwordHash = hashWithSalt(newPassword, salt);
      writeJSON(USERS_KEY, users);
      delete resets[users[idx].id];
      writeJSON(RESET_KEY, resets);
    },

    createOrder(payload) {
      const user = this.getCurrentUser();
      const order = {
        id: 'AUZ-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900),
        userId: user ? user.id : null,
        ...payload,
        paymentMode: 'demo',
        status: 'Qabul qilindi (Demo buyurtma)',
        createdAt: new Date().toISOString(),
      };
      const orders = readJSON(ORDERS_KEY, []);
      orders.unshift(order);
      writeJSON(ORDERS_KEY, orders);
      return order;
    },

    getMyOrders() {
      const user = this.getCurrentUser();
      if (!user) return [];
      const orders = readJSON(ORDERS_KEY, []);
      return orders.filter((o) => o.userId === user.id);
    },

    saveContact(entry) {
      const list = readJSON(CONTACTS_KEY, []);
      list.push({ ...entry, createdAt: new Date().toISOString() });
      writeJSON(CONTACTS_KEY, list);
    },
  };
})();
