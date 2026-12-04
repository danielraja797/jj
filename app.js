/* ==========================================================================
   TasteVille — Online Menu & Customer Feedback System
   100% Pure Vanilla ES6+ JavaScript | localStorage Persistence & DOM Routing
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    session: 'tasteville_session_v1',
    cart: 'tasteville_cart_v1',
    customs: 'tasteville_customs_v1',
    lastOrder: 'tasteville_last_order_v1',
    reviews: 'tasteville_reviews_v1'
  };

  const SPICE_LEVELS = ['Mild', 'Medium', 'Spicy'];

  const ADD_ONS = [
    { id: 'none', label: 'None (+₹0)', name: 'None', price: 0 },
    { id: 'cheese', label: 'Extra Cheese (+₹40)', name: 'Extra Cheese', price: 40 },
    { id: 'garlic_dip', label: 'Garlic Dip (+₹30)', name: 'Garlic Dip', price: 30 },
    { id: 'gluten_free', label: 'Gluten-Free Base (+₹50)', name: 'Gluten-Free Base', price: 50 }
  ];

  const DEFAULT_REVIEWS = [
    {
      id: 'rev-seed-1',
      name: 'Aarav Mehta',
      tableNumber: 7,
      dishName: 'Smoked Butter Chicken & Saffron Pilaf',
      rating: 5,
      comment: 'Velvety smoky gravy and fragrant saffron rice. Easily the finest bistro comfort dish in town.',
      createdAt: '2026-12-03T19:45:00.000Z'
    },
    {
      id: 'rev-seed-2',
      name: 'Meera Krishnan',
      tableNumber: 12,
      dishName: 'Truffle Mushroom Bruschetta',
      rating: 5,
      comment: 'Crisp sourdough topped with earthy roasted mushrooms and thyme—paired wonderfully with the garlic dip.',
      createdAt: '2026-12-04T13:15:00.000Z'
    },
    {
      id: 'rev-seed-3',
      name: 'Rohan Deshmukh',
      tableNumber: 4,
      dishName: '24-Hour Dal Makhani & Garlic Naan',
      rating: 4,
      comment: 'Rich slow-simmered lentils with blistered buttered naan. Generous portion and prompt table service.',
      createdAt: '2026-12-04T18:20:00.000Z'
    }
  ];

  /**
   * Generate crisp, appetizing bespoke SVG thumbnails as inline data URIs
   * so all 72x72 dish photos load instantaneously with zero external dependencies.
   */
  function createDishThumb(cfg) {
    const svg = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">`,
      `<defs>`,
      `<radialGradient id="bg" cx="50%" cy="45%" r="65%">`,
      `<stop offset="0%" stop-color="${cfg.bgLight}"/>`,
      `<stop offset="100%" stop-color="${cfg.bgDark}"/>`,
      `</radialGradient>`,
      `</defs>`,
      `<rect width="120" height="120" rx="18" fill="url(#bg)"/>`,
      `<circle cx="60" cy="62" r="44" fill="#fbf8f3" stroke="#e4dacb" stroke-width="2.5"/>`,
      `<circle cx="60" cy="62" r="35" fill="${cfg.plateInner}"/>`,
      cfg.art,
      `<circle cx="32" cy="30" r="3" fill="#ffffff" opacity="0.5"/>`,
      `</svg>`
    ].join('');
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const MENU_ITEMS = [
    // Pure Vegetarian Section (6 dishes across Starters, Mains, Desserts)
    {
      id: 'veg-bruschetta',
      name: 'Truffle Mushroom Bruschetta',
      description: 'Charred sourdough toast, roasted cremini mushrooms, whipped ricotta & white truffle oil.',
      diet: 'veg',
      course: 'Starters',
      basePrice: 295,
      popular: true,
      availability: 'Available',
      thumb: createDishThumb({
        bgLight: '#f3e7d5',
        bgDark: '#dfd0b8',
        plateInner: '#f4efe6',
        art: `
          <ellipse cx="47" cy="63" rx="16" ry="11" transform="rotate(-14 47 63)" fill="#c98a4b" stroke="#8f5927" stroke-width="2"/>
          <ellipse cx="72" cy="60" rx="16" ry="11" transform="rotate(12 72 60)" fill="#d59858" stroke="#8f5927" stroke-width="2"/>
          <circle cx="44" cy="60" r="4.5" fill="#5e4332"/>
          <circle cx="52" cy="65" r="4" fill="#755540"/>
          <circle cx="70" cy="57" r="4.5" fill="#5e4332"/>
          <circle cx="77" cy="63" r="4" fill="#755540"/>
          <path d="M58 46 Q62 39 67 45 Q61 50 58 46Z" fill="#2f7a4d"/>
          <path d="M40 53 Q44 48 48 52" stroke="#2f7a4d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `
      })
    },
    {
      id: 'veg-paneer',
      name: 'Smoked Paneer Tikka Croquettes',
      description: 'Crisp spiced cottage cheese medallions served over roasted bell-pepper coulis & mint chutney.',
      diet: 'veg',
      course: 'Starters',
      basePrice: 340,
      popular: true,
      availability: 'Only Few Left',
      thumb: createDishThumb({
        bgLight: '#f5e1cf',
        bgDark: '#e4c2a3',
        plateInner: '#fdf6ee',
        art: `
          <circle cx="60" cy="63" r="24" fill="#e5884a" opacity="0.22"/>
          <rect x="37" y="49" width="20" height="20" rx="5" fill="#d97236" stroke="#a64420" stroke-width="2"/>
          <rect x="63" y="48" width="20" height="20" rx="5" fill="#e58644" stroke="#a64420" stroke-width="2"/>
          <rect x="50" y="65" width="20" height="19" rx="5" fill="#ce652c" stroke="#993b19" stroke-width="2"/>
          <circle cx="44" cy="56" r="2.5" fill="#3a2417"/>
          <circle cx="73" cy="57" r="2.5" fill="#3a2417"/>
          <circle cx="60" cy="73" r="2.5" fill="#3a2417"/>
          <circle cx="79" cy="76" r="6" fill="#2c7a4b"/>
        `
      })
    },
    {
      id: 'veg-risotto',
      name: 'Wild Mushroom & Herb Risotto',
      description: 'Slow-simmered Arborio rice folded with aged parmesan, porcini jus & toasted pine nuts.',
      diet: 'veg',
      course: 'Mains',
      basePrice: 490,
      popular: false,
      availability: 'Available',
      thumb: createDishThumb({
        bgLight: '#efe6d5',
        bgDark: '#d8cbb4',
        plateInner: '#f7f2e8',
        art: `
          <circle cx="60" cy="64" r="26" fill="#e9dec3" stroke="#d1c09c" stroke-width="2"/>
          <ellipse cx="53" cy="59" rx="7" ry="4.5" fill="#7a563d"/>
          <ellipse cx="68" cy="66" rx="7" ry="4.5" fill="#684731"/>
          <ellipse cx="55" cy="72" rx="6" ry="4" fill="#8b654a"/>
          <circle cx="61" cy="53" r="3" fill="#f5e7c4"/>
          <path d="M58 55 Q64 47 68 54" stroke="#2d7a4c" stroke-width="3" fill="none" stroke-linecap="round"/>
        `
      })
    },
    {
      id: 'veg-dal',
      name: '24-Hour Dal Makhani & Garlic Naan',
      description: 'Slow-charred black lentils finished with cultured butter, served with blistered garlic naan.',
      diet: 'veg',
      course: 'Mains',
      basePrice: 440,
      popular: true,
      availability: 'Available',
      thumb: createDishThumb({
        bgLight: '#f2dfd0',
        bgDark: '#dfc0a7',
        plateInner: '#f8f3ec',
        art: `
          <circle cx="52" cy="63" r="20" fill="#6b341e" stroke="#3c1b0e" stroke-width="2.5"/>
          <path d="M44 59 Q52 53 60 61 Q52 67 45 63" stroke="#f7ebd8" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="77" cy="64" rx="12" ry="18" transform="rotate(18 77 64)" fill="#e4be86" stroke="#b38344" stroke-width="2"/>
          <circle cx="75" cy="58" r="2.2" fill="#8f5927"/>
          <circle cx="80" cy="67" r="2.2" fill="#8f5927"/>
          <circle cx="52" cy="56" r="2.5" fill="#2f7a4d"/>
        `
      })
    },
    {
      id: 'veg-pannacotta',
      name: 'Saffron Pistachio Panna Cotta',
      description: 'Silky Kashmiri saffron custard set with roasted green pistachios & rose-petal honey.',
      diet: 'veg',
      course: 'Desserts',
      basePrice: 260,
      popular: false,
      availability: 'Sold Out',
      thumb: createDishThumb({
        bgLight: '#f8ecd4',
        bgDark: '#e7cf9e',
        plateInner: '#fdf9f0',
        art: `
          <ellipse cx="60" cy="70" rx="22" ry="10" fill="#f2c464"/>
          <path d="M42 68 L47 47 Q60 43 73 47 L78 68 Q60 76 42 68Z" fill="#f7d688" stroke="#d49a3a" stroke-width="2"/>
          <ellipse cx="60" cy="47" rx="13" ry="4" fill="#fbe7b2"/>
          <circle cx="57" cy="46" r="2.5" fill="#5e9c49"/>
          <circle cx="64" cy="47" r="2.2" fill="#5e9c49"/>
          <circle cx="60" cy="44" r="2.2" fill="#c85a32"/>
        `
      })
    },
    {
      id: 'veg-fondant',
      name: 'Warm Dark Chocolate Fondant',
      description: 'Molten 70% single-origin eggless chocolate cake paired with Madagascar vanilla bean crème.',
      diet: 'veg',
      course: 'Desserts',
      basePrice: 285,
      popular: false,
      availability: 'Only Few Left',
      thumb: createDishThumb({
        bgLight: '#eaded6',
        bgDark: '#d1bdb0',
        plateInner: '#faf5ef',
        art: `
          <ellipse cx="60" cy="71" rx="22" ry="9" fill="#532d1f"/>
          <path d="M44 68 L47 49 Q60 45 73 49 L76 68 Q60 74 44 68Z" fill="#3f2116"/>
          <path d="M51 50 Q60 60 69 50 Q64 64 58 67 Q54 62 51 50Z" fill="#703823"/>
          <circle cx="77" cy="69" r="7" fill="#fbf4e2" stroke="#e4d6b8" stroke-width="1.5"/>
          <path d="M58 43 Q62 37 66 42" stroke="#2f7a4d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `
      })
    },

    // Non-Vegetarian Section (5 dishes across Starters, Mains, Desserts)
    {
      id: 'nv-chicken',
      name: 'Charred Tandoori Chicken Skewers',
      description: 'Smoky clay-oven chicken morsels marinated in hung curd, Kashmiri chilli & charred lemon.',
      diet: 'nonveg',
      course: 'Starters',
      basePrice: 395,
      popular: true,
      availability: 'Available',
      thumb: createDishThumb({
        bgLight: '#f6ddd8',
        bgDark: '#e4b8af',
        plateInner: '#fcf5f2',
        art: `
          <line x1="36" y1="78" x2="84" y2="44" stroke="#8f6b47" stroke-width="3" stroke-linecap="round"/>
          <circle cx="47" cy="70" r="8" fill="#b83a28" stroke="#7d2215" stroke-width="2"/>
          <circle cx="60" cy="61" r="8.5" fill="#c84a2d" stroke="#7d2215" stroke-width="2"/>
          <circle cx="73" cy="52" r="7.5" fill="#b83a28" stroke="#7d2215" stroke-width="2"/>
          <circle cx="40" cy="52" r="6" fill="#e9c846"/>
          <path d="M72 74 Q78 68 82 75" stroke="#2c7a4b" stroke-width="3" fill="none" stroke-linecap="round"/>
        `
      })
    },
    {
      id: 'nv-prawns',
      name: 'Garlic Butter Tiger Prawns',
      description: 'Pan-seared jumbo prawns basted with roasted garlic, smoked paprika & herb butter.',
      diet: 'nonveg',
      course: 'Starters',
      basePrice: 480,
      popular: false,
      availability: 'Only Few Left',
      thumb: createDishThumb({
        bgLight: '#f7e4d6',
        bgDark: '#e4c2aa',
        plateInner: '#fdf7f1',
        art: `
          <path d="M44 68 Q40 48 60 47 Q72 48 70 60 Q64 56 56 59 Q50 62 52 70Z" fill="#df6639" stroke="#a63c1a" stroke-width="2"/>
          <path d="M62 77 Q56 62 72 58 Q83 58 82 69 Q76 66 70 69 Q66 72 67 78Z" fill="#e8794a" stroke="#a63c1a" stroke-width="2"/>
          <circle cx="48" cy="75" r="5.5" fill="#efd254"/>
          <circle cx="76" cy="49" r="2.5" fill="#2d7a4c"/>
          <circle cx="52" cy="45" r="2.2" fill="#2d7a4c"/>
        `
      })
    },
    {
      id: 'nv-butterchicken',
      name: 'Smoked Butter Chicken & Saffron Pilaf',
      description: 'Charcoal-grilled chicken simmered in velvety tomato-fenugreek makhani with fragrant basmati.',
      diet: 'nonveg',
      course: 'Mains',
      basePrice: 560,
      popular: true,
      availability: 'Available',
      thumb: createDishThumb({
        bgLight: '#f5ded1',
        bgDark: '#e2baa4',
        plateInner: '#fbf5ee',
        art: `
          <circle cx="52" cy="64" r="20" fill="#c8532a" stroke="#8f3213" stroke-width="2.5"/>
          <path d="M44 60 Q52 54 61 62 Q53 68 46 64" stroke="#fbead2" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="78" cy="63" r="14" fill="#f4d87c" stroke="#d4a437" stroke-width="2"/>
          <circle cx="76" cy="59" r="2" fill="#c85a32"/>
          <circle cx="81" cy="66" r="2" fill="#c85a32"/>
          <circle cx="52" cy="56" r="2.5" fill="#2c7a4b"/>
        `
      })
    },
    {
      id: 'nv-salmon',
      name: 'Herb-Crusted Grilled Salmon',
      description: 'Atlantic salmon fillet with dill-mustard crust, charred asparagus & saffron beurre blanc.',
      diet: 'nonveg',
      course: 'Mains',
      basePrice: 790,
      popular: false,
      availability: 'Sold Out',
      thumb: createDishThumb({
        bgLight: '#f5e2d8',
        bgDark: '#e2c2b2',
        plateInner: '#faf6f2',
        art: `
          <path d="M38 66 L54 49 L84 56 L69 75 Z" fill="#e67956" stroke="#b54c2c" stroke-width="2"/>
          <path d="M47 64 L60 54 M55 68 L69 57 M63 71 L76 60" stroke="#f6b297" stroke-width="2"/>
          <line x1="40" y1="77" x2="74" y2="75" stroke="#2f7a4d" stroke-width="4" stroke-linecap="round"/>
          <circle cx="78" cy="48" r="5" fill="#efd254"/>
        `
      })
    },
    {
      id: 'nv-tiramisu',
      name: 'Classic Espresso Tiramisu (Egg)',
      description: 'Artisanal savoiardi soaked in dark roast espresso, layered with whipped egg-yolk mascarpone.',
      diet: 'nonveg',
      course: 'Desserts',
      basePrice: 310,
      popular: true,
      availability: 'Available',
      thumb: createDishThumb({
        bgLight: '#ede1d4',
        bgDark: '#d4bfa9',
        plateInner: '#faf5ef',
        art: `
          <rect x="39" y="57" width="42" height="22" rx="4" fill="#f3e6d0" stroke="#a68158" stroke-width="2"/>
          <rect x="39" y="57" width="42" height="7" rx="3" fill="#5e3722"/>
          <line x1="41" y1="68" x2="79" y2="68" stroke="#805033" stroke-width="3"/>
          <circle cx="52" cy="51" r="4" fill="#f7ebd8"/>
          <circle cx="60" cy="50" r="4.5" fill="#f7ebd8"/>
          <circle cx="68" cy="51" r="4" fill="#f7ebd8"/>
          <circle cx="60" cy="45" r="2.2" fill="#4f2918"/>
        `
      })
    }
  ];

  /* ========================================================================
     Storage & Formatting Helpers
     ======================================================================== */
  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota errors cleanly
    }
  }

  function getSession() {
    const s = readJSON(STORAGE_KEYS.session, null);
    if (!s || typeof s !== 'object' || !s.name || !s.tableNumber) {
      return null;
    }
    return s;
  }

  function getCart() {
    const cart = readJSON(STORAGE_KEYS.cart, []);
    return Array.isArray(cart) ? cart : [];
  }

  function saveCart(cart) {
    writeJSON(STORAGE_KEYS.cart, cart);
  }

  function getCustoms() {
    const customs = readJSON(STORAGE_KEYS.customs, {});
    return customs && typeof customs === 'object' ? customs : {};
  }

  function saveCustoms(customs) {
    writeJSON(STORAGE_KEYS.customs, customs);
  }

  function getReviews() {
    const stored = readJSON(STORAGE_KEYS.reviews, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    writeJSON(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    return DEFAULT_REVIEWS.slice();
  }

  function saveReviews(reviews) {
    writeJSON(STORAGE_KEYS.reviews, reviews);
  }

  function getDishById(id) {
    return MENU_ITEMS.find((item) => item.id === id) || null;
  }

  function getAddOnById(id) {
    return ADD_ONS.find((addon) => addon.id === id) || ADD_ONS[0];
  }

  function getDishCustom(dishId) {
    const customs = getCustoms();
    const existing = customs[dishId];
    return {
      spice: SPICE_LEVELS.includes(existing?.spice) ? existing.spice : 'Medium',
      addOnId: getAddOnById(existing?.addOnId).id
    };
  }

  function formatINR(amount) {
    const rounded = Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
    const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.001;
    const formatted = rounded.toLocaleString('en-IN', {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: 2
    });
    return `₹${formatted}`;
  }

  function calculateTotals(cart) {
    let itemCount = 0;
    let subtotal = 0;

    cart.forEach((entry) => {
      const dish = getDishById(entry.dishId);
      if (!dish || entry.qty <= 0) return;
      const addOn = getAddOnById(entry.addOnId);
      const unitPrice = dish.basePrice + addOn.price;
      itemCount += entry.qty;
      subtotal += unitPrice * entry.qty;
    });

    const gst = Math.round((subtotal * 0.05 + Number.EPSILON) * 100) / 100;
    const grandTotal = Math.round((subtotal + gst + Number.EPSILON) * 100) / 100;

    return { itemCount, subtotal, gst, grandTotal };
  }

  function calculateReviewStats(reviews) {
    if (!reviews.length) {
      return { average: '0.0', count: 0 };
    }
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return {
      average: (sum / reviews.length).toFixed(1),
      count: reviews.length
    };
  }

  function hydrateGuestBadge() {
    const badgeText = document.getElementById('guestBadgeText');
    if (!badgeText) return;
    const session = getSession();
    if (session) {
      badgeText.textContent = `${session.name} • Table #${session.tableNumber}`;
    } else {
      badgeText.textContent = 'Guest • Table #1';
    }
  }

  function setFieldError(inputEl, errorEl, message) {
    if (inputEl) {
      inputEl.classList.toggle('is-invalid', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errorEl) {
      errorEl.textContent = message || '';
      errorEl.classList.toggle('is-visible', Boolean(message));
    }
  }

  /* ========================================================================
     Page 1: Welcome & Table Check-In (index.html)
     ======================================================================== */
  function initWelcomePage() {
    const ratingScoreEl = document.getElementById('heroRatingScore');
    const ratingCountEl = document.getElementById('heroRatingCount');
    const reviews = getReviews();
    const stats = calculateReviewStats(reviews);

    if (ratingScoreEl) {
      ratingScoreEl.textContent = `${stats.average} / 5.0`;
    }
    if (ratingCountEl) {
      ratingCountEl.textContent = `Based on ${stats.count} verified ${stats.count === 1 ? 'review' : 'reviews'}`;
    }

    const form = document.getElementById('checkinForm');
    const nameInput = document.getElementById('guestName');
    const tableInput = document.getElementById('tableNumber');
    const sectionSelect = document.getElementById('preferredSection');

    const nameError = document.getElementById('guestNameError');
    const tableError = document.getElementById('tableNumberError');

    // Pre-fill from existing session if returning
    const existing = getSession();
    if (existing) {
      if (nameInput && !nameInput.value) nameInput.value = existing.name;
      if (tableInput && !tableInput.value) tableInput.value = String(existing.tableNumber);
      if (sectionSelect && existing.preferredSection) sectionSelect.value = existing.preferredSection;
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => setFieldError(nameInput, nameError, ''));
    }
    if (tableInput) {
      tableInput.addEventListener('input', () => setFieldError(tableInput, tableError, ''));
    }

    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const rawName = (nameInput.value || '').trim();
      const rawTable = (tableInput.value || '').trim();
      const tableNum = Number(rawTable);
      let isValid = true;

      if (rawName.length < 2) {
        setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
        isValid = false;
      } else {
        setFieldError(nameInput, nameError, '');
      }

      if (!rawTable || !Number.isInteger(tableNum) || tableNum < 1 || tableNum > 20) {
        setFieldError(tableInput, tableError, 'Please enter a valid table number between 1 and 20.');
        isValid = false;
      } else {
        setFieldError(tableInput, tableError, '');
      }

      if (!isValid) {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      writeJSON(STORAGE_KEYS.session, {
        name: rawName,
        tableNumber: tableNum,
        preferredSection: sectionSelect ? sectionSelect.value : 'Full Menu',
        checkedInAt: new Date().toISOString()
      });

      window.location.href = 'menu.html';
    });
  }

  /* ========================================================================
     Page 2: Interactive HTML Table Menu (menu.html)
     ======================================================================== */
  function initMenuPage() {
    hydrateGuestBadge();

    const searchInput = document.getElementById('menuSearchInput');
    const courseFilter = document.getElementById('courseFilter');
    const sectionFilter = document.getElementById('sectionFilter');
    const popularToggle = document.getElementById('popularOnlyBtn');
    const hideSoldOutToggle = document.getElementById('hideSoldOutBtn');

    const vegSectionWrap = document.getElementById('vegSection');
    const nonVegSectionWrap = document.getElementById('nonVegSection');
    const vegTbody = document.getElementById('vegTableBody');
    const nonVegTbody = document.getElementById('nonVegTableBody');
    const vegCountBadge = document.getElementById('vegCountBadge');
    const nonVegCountBadge = document.getElementById('nonVegCountBadge');
    const filterResultsMeta = document.getElementById('filterResultsMeta');
    const emptyMenuState = document.getElementById('emptyMenuState');

    const bottomCountEl = document.getElementById('bottomItemCount');
    const bottomTotalEl = document.getElementById('bottomGrandTotal');
    const checkoutBtn = document.getElementById('goToCheckoutBtn');

    // Initialize section filter from check-in preference
    const session = getSession();
    if (session && sectionFilter) {
      if (session.preferredSection === 'Pure Vegetarian Only') {
        sectionFilter.value = 'veg';
      } else if (session.preferredSection === 'Non-Vegetarian Only') {
        sectionFilter.value = 'nonveg';
      } else {
        sectionFilter.value = 'all';
      }
    }

    const filterState = {
      query: '',
      course: courseFilter ? courseFilter.value : 'all',
      section: sectionFilter ? sectionFilter.value : 'all',
      popularOnly: false,
      hideSoldOut: false
    };

    function getCartItem(dishId) {
      return getCart().find((item) => item.dishId === dishId) || null;
    }

    function updateDishCustom(dishId, patch) {
      const customs = getCustoms();
      const current = getDishCustom(dishId);
      const updated = { ...current, ...patch };
      customs[dishId] = updated;
      saveCustoms(customs);

      // Sync existing cart item if present
      const cart = getCart();
      const idx = cart.findIndex((item) => item.dishId === dishId);
      if (idx !== -1) {
        cart[idx] = { ...cart[idx], ...updated };
        saveCart(cart);
      }
    }

    function adjustDishQuantity(dishId, delta) {
      const dish = getDishById(dishId);
      if (!dish || dish.availability === 'Sold Out') return;

      const cart = getCart();
      const idx = cart.findIndex((item) => item.dishId === dishId);
      const custom = getDishCustom(dishId);

      if (idx === -1 && delta > 0) {
        cart.push({
          dishId,
          spice: custom.spice,
          addOnId: custom.addOnId,
          qty: 1
        });
      } else if (idx !== -1) {
        const nextQty = cart[idx].qty + delta;
        if (nextQty <= 0) {
          cart.splice(idx, 1);
        } else {
          cart[idx].qty = nextQty;
          cart[idx].spice = custom.spice;
          cart[idx].addOnId = custom.addOnId;
        }
      }

      saveCart(cart);
    }

    function updateBottomBar() {
      const cart = getCart();
      const { itemCount, grandTotal } = calculateTotals(cart);

      if (bottomCountEl) {
        bottomCountEl.textContent = `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'}`;
      }
      if (bottomTotalEl) {
        bottomTotalEl.textContent = formatINR(grandTotal);
      }
      if (checkoutBtn) {
        checkoutBtn.disabled = itemCount === 0;
      }
    }

    function buildStatusPill(availability) {
      const span = document.createElement('span');
      span.className = 'status-pill';
      if (availability === 'Available') {
        span.classList.add('status-pill--available');
      } else if (availability === 'Only Few Left') {
        span.classList.add('status-pill--low');
      } else {
        span.classList.add('status-pill--sold');
      }
      span.textContent = availability;
      return span;
    }

    function updateRowDynamicCells(rowEl, dish) {
      const custom = getDishCustom(dish.id);
      const addOn = getAddOnById(custom.addOnId);
      const unitPrice = dish.basePrice + addOn.price;
      const cartEntry = getCartItem(dish.id);
      const qty = cartEntry ? cartEntry.qty : 0;

      const unitPriceEl = rowEl.querySelector('.unit-price');
      const baseNoteEl = rowEl.querySelector('.base-price-note');
      const qtyValueEl = rowEl.querySelector('.qty-value');
      const minusBtn = rowEl.querySelector('.qty-btn--minus');
      const subtotalPill = rowEl.querySelector('.item-subtotal-pill');

      if (unitPriceEl) unitPriceEl.textContent = formatINR(unitPrice);
      if (baseNoteEl) {
        baseNoteEl.textContent = addOn.price > 0
          ? `Base ${formatINR(dish.basePrice)} + ${formatINR(addOn.price)}`
          : `Base price`;
      }
      if (qtyValueEl) qtyValueEl.textContent = String(qty);
      if (minusBtn) minusBtn.disabled = dish.availability === 'Sold Out' || qty === 0;
      if (subtotalPill) {
        if (qty > 0) {
          subtotalPill.textContent = `Subtotal: ${formatINR(unitPrice * qty)}`;
          subtotalPill.hidden = false;
        } else {
          subtotalPill.textContent = '';
          subtotalPill.hidden = true;
        }
      }
    }

    function createDishRow(dish) {
      const isSoldOut = dish.availability === 'Sold Out';
      const custom = getDishCustom(dish.id);
      const cartEntry = getCartItem(dish.id);
      const activeSpice = cartEntry ? cartEntry.spice : custom.spice;
      const activeAddOnId = cartEntry ? cartEntry.addOnId : custom.addOnId;

      if (cartEntry) {
        updateDishCustom(dish.id, { spice: activeSpice, addOnId: activeAddOnId });
      }

      const tr = document.createElement('tr');
      if (isSoldOut) tr.classList.add('is-sold-out');

      // Col 1: Dish Photo, Name, Popular Badge & Description
      const tdDish = document.createElement('td');
      const dishCell = document.createElement('div');
      dishCell.className = 'dish-cell';

      const img = document.createElement('img');
      img.className = 'dish-thumb';
      img.src = dish.thumb;
      img.alt = dish.name;
      img.width = 72;
      img.height = 72;

      const meta = document.createElement('div');
      meta.className = 'dish-meta';

      const courseTag = document.createElement('span');
      courseTag.className = 'dish-course-tag';
      courseTag.textContent = dish.course;

      const titleRow = document.createElement('div');
      titleRow.className = 'dish-title-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'dish-name';
      nameEl.textContent = dish.name;
      titleRow.appendChild(nameEl);

      if (dish.popular) {
        const popBadge = document.createElement('span');
        popBadge.className = 'badge-popular';
        popBadge.textContent = '🔥 Most Popular';
        titleRow.appendChild(popBadge);
      }

      const descEl = document.createElement('p');
      descEl.className = 'dish-desc';
      descEl.textContent = dish.description;

      meta.appendChild(courseTag);
      meta.appendChild(titleRow);
      meta.appendChild(descEl);

      dishCell.appendChild(img);
      dishCell.appendChild(meta);
      tdDish.appendChild(dishCell);

      // Col 2: Live Availability Status
      const tdStatus = document.createElement('td');
      tdStatus.appendChild(buildStatusPill(dish.availability));

      // Col 3: Customization Options (Spice Level & Add-Ons)
      const tdCustom = document.createElement('td');
      const customStack = document.createElement('div');
      customStack.className = 'custom-stack';

      const spiceWrap = document.createElement('div');
      spiceWrap.className = 'custom-field';
      const spiceLabel = document.createElement('label');
      const spiceId = `spice-${dish.id}`;
      spiceLabel.setAttribute('for', spiceId);
      spiceLabel.textContent = 'Spice Level';
      const spiceSelect = document.createElement('select');
      spiceSelect.id = spiceId;
      spiceSelect.className = 'select-compact';
      spiceSelect.disabled = isSoldOut;

      SPICE_LEVELS.forEach((lvl) => {
        const opt = document.createElement('option');
        opt.value = lvl;
        opt.textContent = lvl;
        if (lvl === activeSpice) opt.selected = true;
        spiceSelect.appendChild(opt);
      });

      spiceSelect.addEventListener('change', () => {
        updateDishCustom(dish.id, { spice: spiceSelect.value });
        updateRowDynamicCells(tr, dish);
        updateBottomBar();
      });

      spiceWrap.appendChild(spiceLabel);
      spiceWrap.appendChild(spiceSelect);

      const addOnWrap = document.createElement('div');
      addOnWrap.className = 'custom-field';
      const addOnLabel = document.createElement('label');
      const addOnSelectId = `addon-${dish.id}`;
      addOnLabel.setAttribute('for', addOnSelectId);
      addOnLabel.textContent = 'Add-On';
      const addOnSelect = document.createElement('select');
      addOnSelect.id = addOnSelectId;
      addOnSelect.className = 'select-compact';
      addOnSelect.disabled = isSoldOut;

      ADD_ONS.forEach((addon) => {
        const opt = document.createElement('option');
        opt.value = addon.id;
        opt.textContent = addon.label;
        if (addon.id === activeAddOnId) opt.selected = true;
        addOnSelect.appendChild(opt);
      });

      addOnSelect.addEventListener('change', () => {
        updateDishCustom(dish.id, { addOnId: addOnSelect.value });
        updateRowDynamicCells(tr, dish);
        updateBottomBar();
      });

      addOnWrap.appendChild(addOnLabel);
      addOnWrap.appendChild(addOnSelect);

      customStack.appendChild(spiceWrap);
      customStack.appendChild(addOnWrap);
      tdCustom.appendChild(customStack);

      // Col 4: Unit Price
      const tdPrice = document.createElement('td');
      tdPrice.className = 'price-cell';
      const unitPriceEl = document.createElement('span');
      unitPriceEl.className = 'unit-price';
      const baseNoteEl = document.createElement('span');
      baseNoteEl.className = 'base-price-note';
      tdPrice.appendChild(unitPriceEl);
      tdPrice.appendChild(baseNoteEl);

      // Col 5: Quantity Stepper & Item Subtotal
      const tdQty = document.createElement('td');
      const stepperWrap = document.createElement('div');
      stepperWrap.className = 'stepper-wrap';

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'qty-btn qty-btn--minus';
      minusBtn.setAttribute('aria-label', `Decrease quantity of ${dish.name}`);
      minusBtn.textContent = '−';

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-value';

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'qty-btn qty-btn--plus';
      plusBtn.setAttribute('aria-label', `Increase quantity of ${dish.name}`);
      plusBtn.textContent = '+';
      plusBtn.disabled = isSoldOut;

      minusBtn.addEventListener('click', () => {
        adjustDishQuantity(dish.id, -1);
        updateRowDynamicCells(tr, dish);
        updateBottomBar();
      });

      plusBtn.addEventListener('click', () => {
        adjustDishQuantity(dish.id, 1);
        updateRowDynamicCells(tr, dish);
        updateBottomBar();
      });

      stepper.appendChild(minusBtn);
      stepper.appendChild(qtyVal);
      stepper.appendChild(plusBtn);

      const subtotalPill = document.createElement('span');
      subtotalPill.className = 'item-subtotal-pill';
      subtotalPill.hidden = true;

      stepperWrap.appendChild(stepper);
      stepperWrap.appendChild(subtotalPill);
      tdQty.appendChild(stepperWrap);

      tr.appendChild(tdDish);
      tr.appendChild(tdStatus);
      tr.appendChild(tdCustom);
      tr.appendChild(tdPrice);
      tr.appendChild(tdQty);

      updateRowDynamicCells(tr, dish);
      return tr;
    }

    function matchesFilters(dish) {
      if (filterState.query) {
        const q = filterState.query.toLowerCase();
        if (!dish.name.toLowerCase().includes(q)) return false;
      }
      if (filterState.course !== 'all' && dish.course !== filterState.course) {
        return false;
      }
      if (filterState.section !== 'all' && dish.diet !== filterState.section) {
        return false;
      }
      if (filterState.popularOnly && !dish.popular) {
        return false;
      }
      if (filterState.hideSoldOut && dish.availability === 'Sold Out') {
        return false;
      }
      return true;
    }

    function renderMenuTables() {
      const filtered = MENU_ITEMS.filter(matchesFilters);
      const vegItems = filtered.filter((d) => d.diet === 'veg');
      const nonVegItems = filtered.filter((d) => d.diet === 'nonveg');

      if (vegTbody) vegTbody.replaceChildren();
      if (nonVegTbody) nonVegTbody.replaceChildren();

      vegItems.forEach((dish) => {
        vegTbody.appendChild(createDishRow(dish));
      });
      nonVegItems.forEach((dish) => {
        nonVegTbody.appendChild(createDishRow(dish));
      });

      if (vegCountBadge) {
        vegCountBadge.textContent = `${vegItems.length} ${vegItems.length === 1 ? 'Dish' : 'Dishes'}`;
      }
      if (nonVegCountBadge) {
        nonVegCountBadge.textContent = `${nonVegItems.length} ${nonVegItems.length === 1 ? 'Dish' : 'Dishes'}`;
      }

      if (vegSectionWrap) {
        vegSectionWrap.hidden = vegItems.length === 0;
      }
      if (nonVegSectionWrap) {
        nonVegSectionWrap.hidden = nonVegItems.length === 0;
      }
      if (emptyMenuState) {
        emptyMenuState.hidden = filtered.length > 0;
      }

      if (filterResultsMeta) {
        filterResultsMeta.textContent = `Showing ${filtered.length} of ${MENU_ITEMS.length} dishes`;
      }

      updateBottomBar();
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        filterState.query = searchInput.value.trim();
        renderMenuTables();
      });
    }

    if (courseFilter) {
      courseFilter.addEventListener('change', () => {
        filterState.course = courseFilter.value;
        renderMenuTables();
      });
    }

    if (sectionFilter) {
      sectionFilter.addEventListener('change', () => {
        filterState.section = sectionFilter.value;
        renderMenuTables();
      });
    }

    if (popularToggle) {
      popularToggle.addEventListener('click', () => {
        filterState.popularOnly = !filterState.popularOnly;
        popularToggle.classList.toggle('is-active', filterState.popularOnly);
        popularToggle.setAttribute('aria-pressed', String(filterState.popularOnly));
        renderMenuTables();
      });
    }

    if (hideSoldOutToggle) {
      hideSoldOutToggle.addEventListener('click', () => {
        filterState.hideSoldOut = !filterState.hideSoldOut;
        hideSoldOutToggle.classList.toggle('is-active', filterState.hideSoldOut);
        hideSoldOutToggle.setAttribute('aria-pressed', String(filterState.hideSoldOut));
        renderMenuTables();
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (getCart().length === 0) return;
        window.location.href = 'checkout.html';
      });
    }

    renderMenuTables();
  }

  /* ========================================================================
     Page 3: Auto-Correcting Checkout Summary (checkout.html)
     ======================================================================== */
  function initCheckoutPage() {
    hydrateGuestBadge();

    const listEl = document.getElementById('checkoutItemsList');
    const emptyEl = document.getElementById('checkoutEmptyState');
    const subtotalEl = document.getElementById('checkoutSubtotal');
    const gstEl = document.getElementById('checkoutGst');
    const grandTotalEl = document.getElementById('checkoutGrandTotal');
    const itemCountEl = document.getElementById('checkoutItemCount');
    const confirmPayBtn = document.getElementById('confirmPayBtn');

    function updateSummaryTotals(cart) {
      const { itemCount, subtotal, gst, grandTotal } = calculateTotals(cart);

      if (itemCountEl) {
        itemCountEl.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
      }
      if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
      if (gstEl) gstEl.textContent = formatINR(gst);
      if (grandTotalEl) grandTotalEl.textContent = formatINR(grandTotal);
      if (confirmPayBtn) confirmPayBtn.disabled = itemCount === 0;
    }

    function modifyCartEntry(dishId, delta) {
      const cart = getCart();
      const idx = cart.findIndex((entry) => entry.dishId === dishId);
      if (idx === -1) return;

      if (delta === 'delete') {
        cart.splice(idx, 1);
      } else {
        const nextQty = cart[idx].qty + delta;
        if (nextQty <= 0) {
          cart.splice(idx, 1);
        } else {
          cart[idx].qty = nextQty;
        }
      }

      saveCart(cart);
      renderCheckout();
    }

    function renderCheckout() {
      const cart = getCart().filter((entry) => {
        const dish = getDishById(entry.dishId);
        return Boolean(dish) && entry.qty > 0;
      });

      if (listEl) listEl.replaceChildren();

      if (cart.length === 0) {
        if (emptyEl) emptyEl.hidden = false;
        updateSummaryTotals([]);
        return;
      }

      if (emptyEl) emptyEl.hidden = true;

      cart.forEach((entry) => {
        const dish = getDishById(entry.dishId);
        const addOn = getAddOnById(entry.addOnId);
        const unitPrice = dish.basePrice + addOn.price;
        const lineTotal = unitPrice * entry.qty;

        const row = document.createElement('div');
        row.className = 'checkout-item';

        const img = document.createElement('img');
        img.className = 'dish-thumb';
        img.src = dish.thumb;
        img.alt = dish.name;
        img.width = 72;
        img.height = 72;

        const info = document.createElement('div');
        info.className = 'checkout-item__info';

        const title = document.createElement('h3');
        title.textContent = dish.name;

        const tags = document.createElement('div');
        tags.className = 'checkout-item__tags';

        const dietChip = document.createElement('span');
        dietChip.className = 'tag-chip';
        dietChip.textContent = dish.diet === 'veg' ? '🟢 Pure Veg' : '🔴 Non-Veg';

        const spiceChip = document.createElement('span');
        spiceChip.className = 'tag-chip';
        spiceChip.textContent = `Spice: ${entry.spice}`;

        const addOnChip = document.createElement('span');
        addOnChip.className = 'tag-chip';
        addOnChip.textContent = `Add-On: ${addOn.name}${addOn.price > 0 ? ` (+${formatINR(addOn.price)})` : ''}`;

        tags.appendChild(dietChip);
        tags.appendChild(spiceChip);
        tags.appendChild(addOnChip);

        const unitText = document.createElement('p');
        unitText.className = 'checkout-item__unit';
        unitText.textContent = `Unit Price: ${formatINR(unitPrice)}`;

        info.appendChild(title);
        info.appendChild(tags);
        info.appendChild(unitText);

        const controls = document.createElement('div');
        controls.className = 'checkout-item__controls';

        const lineTotalEl = document.createElement('div');
        lineTotalEl.className = 'checkout-item__total';
        lineTotalEl.textContent = formatINR(lineTotal);

        const actionsRow = document.createElement('div');
        actionsRow.className = 'checkout-item__row-actions';

        const stepper = document.createElement('div');
        stepper.className = 'qty-stepper';

        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'qty-btn';
        minusBtn.setAttribute('aria-label', `Decrease quantity of ${dish.name}`);
        minusBtn.textContent = '−';
        minusBtn.addEventListener('click', () => modifyCartEntry(dish.id, -1));

        const qtyVal = document.createElement('span');
        qtyVal.className = 'qty-value';
        qtyVal.textContent = String(entry.qty);

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'qty-btn';
        plusBtn.setAttribute('aria-label', `Increase quantity of ${dish.name}`);
        plusBtn.textContent = '+';
        plusBtn.addEventListener('click', () => modifyCartEntry(dish.id, 1));

        stepper.appendChild(minusBtn);
        stepper.appendChild(qtyVal);
        stepper.appendChild(plusBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn--danger-outline';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => modifyCartEntry(dish.id, 'delete'));

        actionsRow.appendChild(stepper);
        actionsRow.appendChild(deleteBtn);

        controls.appendChild(lineTotalEl);
        controls.appendChild(actionsRow);

        row.appendChild(img);
        row.appendChild(info);
        row.appendChild(controls);

        listEl.appendChild(row);
      });

      updateSummaryTotals(cart);
    }

    if (confirmPayBtn) {
      confirmPayBtn.addEventListener('click', () => {
        if (getCart().length === 0) return;
        window.location.href = 'payment.html';
      });
    }

    renderCheckout();
  }

  /* ========================================================================
     Page 4: Payment Gateway with Validation (payment.html)
     ======================================================================== */
  function initPaymentPage() {
    hydrateGuestBadge();

    const cart = getCart().filter((e) => getDishById(e.dishId) && e.qty > 0);
    const totals = calculateTotals(cart);

    const payableAmountEl = document.getElementById('paymentGrandTotal');
    const summarySubtotalEl = document.getElementById('paymentSubtotal');
    const summaryGstEl = document.getElementById('paymentGst');
    const emptyWarningEl = document.getElementById('paymentEmptyWarning');
    const form = document.getElementById('paymentForm');
    const makePaymentBtn = document.getElementById('makePaymentBtn');

    if (payableAmountEl) payableAmountEl.textContent = formatINR(totals.grandTotal);
    if (summarySubtotalEl) summarySubtotalEl.textContent = formatINR(totals.subtotal);
    if (summaryGstEl) summaryGstEl.textContent = formatINR(totals.gst);

    if (cart.length === 0) {
      if (emptyWarningEl) emptyWarningEl.hidden = false;
      if (makePaymentBtn) makePaymentBtn.disabled = true;
    }

    const radioButtons = Array.from(document.querySelectorAll('input[name="paymentMethod"]'));
    const upiOptionBox = document.getElementById('optionUpi');
    const cardOptionBox = document.getElementById('optionCard');
    const counterOptionBox = document.getElementById('optionCounter');

    const upiExtra = document.getElementById('upiExtra');
    const cardExtra = document.getElementById('cardExtra');

    const upiInput = document.getElementById('upiIdInput');
    const upiError = document.getElementById('upiIdError');
    const cardInput = document.getElementById('cardNumberInput');
    const cardError = document.getElementById('cardNumberError');

    function syncPaymentMethodUI() {
      const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'upi';

      if (upiOptionBox) upiOptionBox.classList.toggle('is-selected', selected === 'upi');
      if (cardOptionBox) cardOptionBox.classList.toggle('is-selected', selected === 'card');
      if (counterOptionBox) counterOptionBox.classList.toggle('is-selected', selected === 'counter');

      if (upiExtra) upiExtra.hidden = selected !== 'upi';
      if (cardExtra) cardExtra.hidden = selected !== 'card';

      setFieldError(upiInput, upiError, '');
      setFieldError(cardInput, cardError, '');
    }

    radioButtons.forEach((radio) => {
      radio.addEventListener('change', syncPaymentMethodUI);
    });

    if (upiInput) {
      upiInput.addEventListener('input', () => setFieldError(upiInput, upiError, ''));
    }

    if (cardInput) {
      cardInput.addEventListener('input', () => {
        setFieldError(cardInput, cardError, '');
      });
    }

    syncPaymentMethodUI();

    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (cart.length === 0) {
        return;
      }

      const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'upi';
      let isValid = true;
      let paymentLabel = 'Pay at Counter';
      let paymentDetail = 'Table Settlement';

      if (selected === 'upi') {
        paymentLabel = 'UPI / QR Scan';
        const upiVal = (upiInput.value || '').trim();
        if (!upiVal || !upiVal.includes('@') || upiVal.startsWith('@') || upiVal.endsWith('@') || /\s/.test(upiVal)) {
          setFieldError(upiInput, upiError, 'Enter a valid UPI ID containing "@" (e.g., anurudh@okaxis).');
          isValid = false;
        } else {
          setFieldError(upiInput, upiError, '');
          paymentDetail = upiVal;
        }
      } else if (selected === 'card') {
        paymentLabel = 'Credit / Debit Card';
        const rawCard = (cardInput.value || '').replace(/[\s-]/g, '');
        if (!/^\d{16}$/.test(rawCard)) {
          setFieldError(cardInput, cardError, 'Enter a valid 16-digit numeric card number.');
          isValid = false;
        } else {
          setFieldError(cardInput, cardError, '');
          paymentDetail = `•••• •••• •••• ${rawCard.slice(-4)}`;
        }
      }

      if (!isValid) {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const session = getSession();
      const randomFour = Math.floor(1000 + Math.random() * 9000);
      const orderId = `#TV-${randomFour}`;

      const lineItems = cart.map((entry) => {
        const dish = getDishById(entry.dishId);
        const addOn = getAddOnById(entry.addOnId);
        const unitPrice = dish.basePrice + addOn.price;
        return {
          dishId: dish.id,
          dishName: dish.name,
          spice: entry.spice,
          addOnName: addOn.name,
          addOnPrice: addOn.price,
          unitPrice,
          qty: entry.qty,
          lineTotal: unitPrice * entry.qty
        };
      });

      const orderRecord = {
        orderId,
        guestName: session ? session.name : 'Valued Guest',
        tableNumber: session ? session.tableNumber : 1,
        paymentMethod: paymentLabel,
        paymentDetail,
        items: lineItems,
        subtotal: totals.subtotal,
        gst: totals.gst,
        grandTotal: totals.grandTotal,
        createdAt: new Date().toISOString()
      };

      writeJSON(STORAGE_KEYS.lastOrder, orderRecord);
      saveCart([]);
      window.location.href = 'confirmation.html';
    });
  }

  /* ========================================================================
     Page 5: Confirmation, Receipt & Live DOM Customer Feedback (confirmation.html)
     ======================================================================== */
  function initConfirmationPage() {
    hydrateGuestBadge();

    const startNewOrderBtn = document.getElementById('startNewOrderBtn');
    if (startNewOrderBtn) {
      startNewOrderBtn.addEventListener('click', () => {
        saveCart([]);
        window.location.href = 'index.html';
      });
    }

    // Hydrate Order Confirmation Banner & Dashed Digital Receipt
    const lastOrder = readJSON(STORAGE_KEYS.lastOrder, null);
    const session = getSession();

    const orderIdEl = document.getElementById('confirmedOrderId');
    const paymentMethodEl = document.getElementById('confirmedPaymentMethod');
    const receiptOrderIdEl = document.getElementById('receiptOrderId');
    const receiptGuestMetaEl = document.getElementById('receiptGuestMeta');
    const receiptItemsEl = document.getElementById('receiptItemsList');
    const receiptSubtotalEl = document.getElementById('receiptSubtotal');
    const receiptGstEl = document.getElementById('receiptGst');
    const receiptGrandTotalEl = document.getElementById('receiptGrandTotal');

    const activeOrder = lastOrder || {
      orderId: '#TV-1042',
      guestName: session ? session.name : 'Guest',
      tableNumber: session ? session.tableNumber : 1,
      paymentMethod: 'Pay at Counter',
      paymentDetail: 'Sample Preview',
      items: [
        {
          dishId: 'veg-bruschetta',
          dishName: 'Truffle Mushroom Bruschetta',
          spice: 'Medium',
          addOnName: 'None',
          addOnPrice: 0,
          unitPrice: 295,
          qty: 1,
          lineTotal: 295
        }
      ],
      subtotal: 295,
      gst: 14.75,
      grandTotal: 309.75
    };

    if (orderIdEl) orderIdEl.textContent = activeOrder.orderId;
    if (paymentMethodEl) paymentMethodEl.textContent = activeOrder.paymentMethod;
    if (receiptOrderIdEl) receiptOrderIdEl.textContent = `Order ${activeOrder.orderId}`;
    if (receiptGuestMetaEl) {
      receiptGuestMetaEl.textContent = `${activeOrder.guestName} • Table #${activeOrder.tableNumber} • ${activeOrder.paymentMethod}`;
    }

    if (receiptItemsEl) {
      receiptItemsEl.replaceChildren();
      activeOrder.items.forEach((item) => {
        const line = document.createElement('div');
        line.className = 'receipt-line';

        const left = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = `${item.qty}× ${item.dishName}`;
        const detail = document.createElement('span');
        detail.className = 'receipt-line__detail';
        detail.textContent = `Spice: ${item.spice} • Add-On: ${item.addOnName}`;

        left.appendChild(title);
        left.appendChild(detail);

        const right = document.createElement('strong');
        right.textContent = formatINR(item.lineTotal);

        line.appendChild(left);
        line.appendChild(right);
        receiptItemsEl.appendChild(line);
      });
    }

    if (receiptSubtotalEl) receiptSubtotalEl.textContent = formatINR(activeOrder.subtotal);
    if (receiptGstEl) receiptGstEl.textContent = formatINR(activeOrder.gst);
    if (receiptGrandTotalEl) receiptGrandTotalEl.textContent = formatINR(activeOrder.grandTotal);

    // Feedback Form & Live Customer Feedback Wall
    const fbForm = document.getElementById('feedbackForm');
    const fbNameInput = document.getElementById('fbName');
    const fbTableInput = document.getElementById('fbTable');
    const fbDishSelect = document.getElementById('fbDish');
    const fbCommentInput = document.getElementById('fbComment');
    const starPicker = document.getElementById('starPicker');
    const starButtons = starPicker ? Array.from(starPicker.querySelectorAll('.star-btn')) : [];

    const fbNameError = document.getElementById('fbNameError');
    const fbTableError = document.getElementById('fbTableError');
    const fbRatingError = document.getElementById('fbRatingError');
    const fbCommentError = document.getElementById('fbCommentError');
    const fbSuccessNote = document.getElementById('fbSuccessNote');

    const reviewsWallEl = document.getElementById('reviewsWall');
    const wallRatingTextEl = document.getElementById('wallRatingText');

    // Pre-fill Name & Table from active session or order
    if (fbNameInput) {
      fbNameInput.value = session ? session.name : activeOrder.guestName;
    }
    if (fbTableInput) {
      fbTableInput.value = String(session ? session.tableNumber : activeOrder.tableNumber);
    }

    // Populate Dish Tried dropdown and auto-select first ordered dish
    if (fbDishSelect) {
      fbDishSelect.replaceChildren();
      const firstOrderedId = activeOrder.items[0]?.dishId || MENU_ITEMS[0].id;
      MENU_ITEMS.forEach((dish) => {
        const opt = document.createElement('option');
        opt.value = dish.name;
        opt.textContent = dish.name;
        if (dish.id === firstOrderedId) opt.selected = true;
        fbDishSelect.appendChild(opt);
      });
    }

    let selectedRating = 0;

    function updateStarUI(hoverVal) {
      const displayVal = hoverVal || selectedRating;
      starButtons.forEach((btn) => {
        const val = Number(btn.dataset.value);
        btn.classList.toggle('is-active', val <= displayVal);
        btn.setAttribute('aria-checked', String(val === selectedRating));
      });
    }

    starButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.value);
        updateStarUI(0);
        setFieldError(starPicker, fbRatingError, '');
      });
      btn.addEventListener('mouseenter', () => {
        updateStarUI(Number(btn.dataset.value));
      });
      btn.addEventListener('mouseleave', () => {
        updateStarUI(0);
      });
    });

    if (fbNameInput) fbNameInput.addEventListener('input', () => setFieldError(fbNameInput, fbNameError, ''));
    if (fbTableInput) fbTableInput.addEventListener('input', () => setFieldError(fbTableInput, fbTableError, ''));
    if (fbCommentInput) fbCommentInput.addEventListener('input', () => setFieldError(fbCommentInput, fbCommentError, ''));

    function buildReviewCard(review) {
      const card = document.createElement('article');
      card.className = 'review-card';

      const top = document.createElement('div');
      top.className = 'review-card__top';

      const authorWrap = document.createElement('div');
      const authorEl = document.createElement('div');
      authorEl.className = 'review-card__author';
      authorEl.textContent = review.name;

      const tableEl = document.createElement('div');
      tableEl.className = 'review-card__table';
      tableEl.textContent = `Table #${review.tableNumber} • Verified Diner`;

      authorWrap.appendChild(authorEl);
      authorWrap.appendChild(tableEl);

      const starsEl = document.createElement('div');
      starsEl.className = 'review-card__stars';
      starsEl.setAttribute('aria-label', `${review.rating} out of 5 stars`);
      const fullStars = '★'.repeat(review.rating);
      const emptyStars = '☆'.repeat(5 - review.rating);
      starsEl.textContent = `${fullStars}${emptyStars}`;

      top.appendChild(authorWrap);
      top.appendChild(starsEl);

      const dishTag = document.createElement('span');
      dishTag.className = 'review-card__dish';
      dishTag.textContent = review.dishName;

      const commentEl = document.createElement('p');
      commentEl.className = 'review-card__comment';
      commentEl.textContent = review.comment;

      card.appendChild(top);
      card.appendChild(dishTag);
      card.appendChild(commentEl);

      return card;
    }

    function updateWallStats(reviews) {
      const stats = calculateReviewStats(reviews);
      if (wallRatingTextEl) {
        wallRatingTextEl.textContent = `⭐ ${stats.average} / 5.0 (${stats.count} ${stats.count === 1 ? 'Review' : 'Reviews'})`;
      }
    }

    function renderInitialReviews() {
      const reviews = getReviews();
      if (reviewsWallEl) {
        reviewsWallEl.replaceChildren();
        reviews.forEach((rev) => {
          reviewsWallEl.appendChild(buildReviewCard(rev));
        });
      }
      updateWallStats(reviews);
    }

    renderInitialReviews();

    if (fbForm) {
      fbForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (fbSuccessNote) fbSuccessNote.classList.remove('is-visible');

        const nameVal = (fbNameInput.value || '').trim();
        const rawTable = (fbTableInput.value || '').trim();
        const tableNum = Number(rawTable);
        const commentVal = (fbCommentInput.value || '').trim();
        let isValid = true;

        if (nameVal.length < 2) {
          setFieldError(fbNameInput, fbNameError, 'Please enter your name (min 2 characters).');
          isValid = false;
        } else {
          setFieldError(fbNameInput, fbNameError, '');
        }

        if (!rawTable || !Number.isInteger(tableNum) || tableNum < 1 || tableNum > 20) {
          setFieldError(fbTableInput, fbTableError, 'Enter a valid table number (1–20).');
          isValid = false;
        } else {
          setFieldError(fbTableInput, fbTableError, '');
        }

        if (selectedRating < 1 || selectedRating > 5) {
          setFieldError(starPicker, fbRatingError, 'Please select a star rating between 1 and 5.');
          isValid = false;
        } else {
          setFieldError(starPicker, fbRatingError, '');
        }

        if (commentVal.length < 10) {
          setFieldError(fbCommentInput, fbCommentError, 'Please share at least 10 characters of feedback.');
          isValid = false;
        } else {
          setFieldError(fbCommentInput, fbCommentError, '');
        }

        if (!isValid) {
          const firstInvalid = fbForm.querySelector('.is-invalid');
          if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
          return;
        }

        const newReview = {
          id: `rev-${Date.now()}`,
          name: nameVal,
          tableNumber: tableNum,
          dishName: fbDishSelect ? fbDishSelect.value : MENU_ITEMS[0].name,
          rating: selectedRating,
          comment: commentVal,
          createdAt: new Date().toISOString()
        };

        const reviews = getReviews();
        reviews.unshift(newReview);
        saveReviews(reviews);

        // Dynamically create and prepend the new review card directly into the DOM
        if (reviewsWallEl) {
          const newCard = buildReviewCard(newReview);
          reviewsWallEl.prepend(newCard);
        }

        updateWallStats(reviews);

        // Reset comment & stars while keeping diner details
        fbCommentInput.value = '';
        selectedRating = 0;
        updateStarUI(0);

        if (fbSuccessNote) {
          fbSuccessNote.classList.add('is-visible');
        }
      });
    }
  }

  /* ========================================================================
     DOM Routing Entry Point
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    switch (page) {
      case 'welcome':
        initWelcomePage();
        break;
      case 'menu':
        initMenuPage();
        break;
      case 'checkout':
        initCheckoutPage();
        break;
      case 'payment':
        initPaymentPage();
        break;
      case 'confirmation':
        initConfirmationPage();
        break;
      default:
        break;
    }
  });
})();
