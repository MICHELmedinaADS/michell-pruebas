(() => {
  const config = window.CCTVSHOP_SUPABASE_CONFIG;
  const CART_KEY = "cctvshop_app_cart_v1";
  const FAV_KEY = "cctvshop_favorites_v1";
  const THEME_KEY = "cctvshop_theme_mode_v1";
  const LIVE_CHANNEL = "cctvcomshop-live";
  const categoryLabels = {
    resale: "Reventa",
    professional_services: "Servicios",
    security: "Seguridad",
    ecommerce_mentoring: "Mentoría",
    other: "General"
  };

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // Theme management (shared with matrix page)
  const themeBtn = document.getElementById("appThemeBtn");
  const themeIcon = document.getElementById("appThemeIcon");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_ICONS = {
    auto: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>'
  };

  function getThemeMode() {
    try {
      const m = localStorage.getItem(THEME_KEY);
      return m === "light" || m === "dark" || m === "auto" ? m : "auto";
    } catch { return "auto"; }
  }
  function applyTheme(mode) {
    const h = new Date().getHours();
    const resolved = mode === "light" || mode === "dark" ? mode : (h >= 6 && h < 19 ? "light" : "dark");
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themeMode = mode;
    if (themeMeta) themeMeta.setAttribute("content", resolved === "light" ? "#ffffff" : "#06070a");
    if (themeIcon) themeIcon.innerHTML = THEME_ICONS[mode];
  }
  let themeMode = getThemeMode();
  applyTheme(themeMode);
  themeBtn?.addEventListener("click", () => {
    const order = ["auto", "light", "dark"];
    themeMode = order[(order.indexOf(themeMode) + 1) % order.length];
    try { localStorage.setItem(THEME_KEY, themeMode); } catch {}
    applyTheme(themeMode);
  });
  window.setInterval(() => { if (themeMode === "auto") applyTheme("auto"); }, 60000);

  // 3D Splash controller
  const splashEl = document.getElementById("appSplash3d");
  if (splashEl) {
    const dismissSplash = () => splashEl.classList.add("is-done");
    window.setTimeout(dismissSplash, 1550);
    splashEl.addEventListener("click", dismissSplash);
    splashEl.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") dismissSplash();
    });
  }

  // Toast helper
  const toastEl = document.getElementById("appToast");
  let toastTimer = null;
  function showToast(text, kind = "") {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.className = `app-toast${kind ? ` ${kind}` : ""}`;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toastEl.hidden = true; }, 3200);
  }

  // State
  let supabaseClient = null;
  let liveChannel = null;
  let products = [];
  let orders = [];
  let currentUser = null;
  let currentRole = "customer";
  let profile = null;
  let usdRate = null;
  let usdtRate = null;
  let activeCategory = "";
  let onlyInStock = true;
  let isSignupMode = false;

  let favorites = new Set();
  try {
    const rawFav = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    if (Array.isArray(rawFav)) favorites = new Set(rawFav);
  } catch {}

  let cart = new Map();
  try {
    const rawCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (Array.isArray(rawCart)) {
      rawCart.forEach(([id, q]) => { if (id && Number(q) > 0) cart.set(id, Number(q)); });
    }
  } catch {}

  function saveFavorites() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favorites])); } catch {}
    const badge = document.getElementById("favCountBadge");
    if (badge) {
      badge.textContent = String(favorites.size);
      badge.hidden = favorites.size === 0;
    }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify([...cart.entries()])); } catch {}
    const totalQty = [...cart.values()].reduce((a, b) => a + b, 0);
    const badge = document.getElementById("cartCountBadge");
    if (badge) {
      badge.textContent = String(totalQty);
      badge.hidden = totalQty === 0;
    }
  }

  // Formatters
  function formatUsd(v) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(v || 0));
  }
  function formatBs(v) {
    return `Bs. ${new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))}`;
  }
  function formatUsdt(v) {
    return `${new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))} USDT`;
  }
  function getCategoryLabel(p) {
    if (p.category === "other" && p.category_other?.trim()) return p.category_other.trim();
    return categoryLabels[p.category] || "Catálogo";
  }
  function getProductMedia(p) {
    const list = [];
    if (p?.image_url) list.push(p.image_url);
    if (Array.isArray(p?.gallery_urls)) {
      p.gallery_urls.forEach((u) => { if (u && !list.includes(u)) list.push(u); });
    }
    return list;
  }
  function isVideo(url) {
    return /\.(mp4|webm|mov)(\?|$)/i.test(String(url || ""));
  }
  function getWhatsappPhone() {
    return String(window.CCTVSHOP_WHATSAPP_PHONE || "").replace(/\D+/g, "");
  }
  function buildWhatsappHref(text) {
    const phone = getWhatsappPhone();
    if (/^\d{8,15}$/.test(phone)) {
      const u = new URL(`https://wa.me/${phone}`);
      u.searchParams.set("text", text);
      return u.href;
    }
    return "https://wa.me/message/BCNJFQWW57TFE1";
  }

  // Live Exchange Rates (USD BCV + USDT Binance P2P)
  async function refreshRates() {
    const rateText = document.getElementById("appRateText");
    try {
      const [bcvRes, p2pRes] = await Promise.allSettled([
        fetch("https://ve.dolarapi.com/v1/dolares"),
        fetch("https://criptoya.com/api/binancep2p/usdt/ves/1")
      ]);
      if (bcvRes.status === "fulfilled" && bcvRes.value.ok) {
        const list = await bcvRes.value.json();
        const oficial = Array.isArray(list) ? list.find((d) => d.fuente === "oficial") : null;
        const paralelo = Array.isArray(list) ? list.find((d) => d.fuente === "paralelo") : null;
        if (oficial?.promedio > 0) usdRate = Number(oficial.promedio);
        if (!usdtRate && paralelo?.promedio > 0) usdtRate = Number(paralelo.promedio);
      }
      if (p2pRes.status === "fulfilled" && p2pRes.value.ok) {
        const p2p = await p2pRes.value.json();
        const ask = Number(p2p?.ask || p2p?.totalAsk || 0);
        if (ask > 0) usdtRate = ask;
      }
    } catch {}
    if (rateText) {
      rateText.textContent = usdRate ? `BCV ${usdRate.toFixed(2)}` : "USD";
    }
    renderCatalog();
    renderFavorites();
    renderCart();
    if (!document.getElementById("appProductSheet")?.hidden && sheetProduct) {
      updateSheetPrices();
    }
  }

  document.getElementById("appRatePill")?.addEventListener("click", () => {
    const parts = [
      usdRate ? `USD BCV: ${formatBs(usdRate)}` : null,
      usdtRate ? `USDT P2P: ${formatBs(usdtRate)}` : null
    ].filter(Boolean);
    showToast(parts.length ? parts.join(" · ") : "Actualizando tasas en vivo…");
    refreshRates();
  });

  // Tab Navigation
  const tabs = document.querySelectorAll("[data-tab-target]");
  const views = document.querySelectorAll("[data-app-view]");
  function switchTab(target) {
    views.forEach((v) => { v.hidden = v.dataset.appView !== target; });
    tabs.forEach((b) => {
      const active = b.dataset.tabTarget === target;
      b.classList.toggle("is-active", active);
      if (active) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  tabs.forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tabTarget)));

  const initialTab = new URLSearchParams(window.location.search).get("tab");
  if (initialTab && ["catalog", "favorites", "cart", "orders", "account"].includes(initialTab)) {
    switchTab(initialTab);
  }

  // Sync status indicator
  function pulseSync(label = "En línea · Sincronizado") {
    const badge = document.getElementById("appSyncBadge");
    const txt = document.getElementById("appSyncText");
    if (txt) txt.textContent = label;
    if (badge) {
      badge.classList.add("is-pulsing");
      window.setTimeout(() => badge.classList.remove("is-pulsing"), 400);
    }
  }

  // Category chips & Product Card Builder
  function renderCategoryChips() {
    const wrap = document.getElementById("appCategoryChips");
    if (!wrap) return;
    const cats = new Map([["", "Todos"]]);
    products.forEach((p) => {
      const key = p.category === "other" && p.category_other?.trim()
        ? `custom:${p.category_other.trim()}`
        : p.category;
      if (key && !cats.has(key)) cats.set(key, getCategoryLabel(p));
    });
    wrap.replaceChildren();
    for (const [key, label] of cats) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-chip${activeCategory === key ? " is-active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        activeCategory = key;
        renderCategoryChips();
        renderCatalog();
      });
      wrap.append(btn);
    }
  }

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "p-card";
    const mediaList = getProductMedia(product);
    const firstImg = mediaList.find((u) => !isVideo(u));

    const media = document.createElement("div");
    media.className = "p-media";
    if (firstImg) {
      const img = document.createElement("img");
      img.src = firstImg;
      img.alt = product.name;
      img.loading = "lazy";
      media.append(img);
    } else {
      const ph = document.createElement("div");
      ph.className = "p-media-placeholder";
      const logo = document.createElement("img");
      logo.src = "assets/cctvcomshop-logo.png";
      logo.alt = "";
      ph.append(logo);
      media.append(ph);
    }

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = `p-fav${favorites.has(product.id) ? " is-active" : ""}`;
    favBtn.textContent = "♥";
    favBtn.setAttribute("aria-label", "Guardar en favoritos");
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (favorites.has(product.id)) favorites.delete(product.id);
      else favorites.add(product.id);
      saveFavorites();
      renderCatalog();
      renderFavorites();
    });
    media.append(favBtn);

    if (mediaList.length > 1) {
      const cnt = document.createElement("span");
      cnt.className = "p-count";
      cnt.textContent = `1/${mediaList.length}`;
      media.append(cnt);
    }
    media.addEventListener("click", () => openProductSheet(product));

    const body = document.createElement("div");
    body.className = "p-body";
    const cat = document.createElement("span");
    cat.className = "p-cat";
    cat.textContent = getCategoryLabel(product);

    const title = document.createElement("h3");
    title.className = "p-title";
    title.textContent = product.name;
    title.addEventListener("click", () => openProductSheet(product));

    const prices = document.createElement("div");
    prices.className = "p-prices";
    const priceUsd = Number(product.price || 0);
    const usdEl = document.createElement("strong");
    usdEl.className = "p-usd";
    usdEl.textContent = usdRate ? formatBs(priceUsd * usdRate) : formatUsd(priceUsd);
    const bsEl = document.createElement("span");
    bsEl.className = "p-bs";
    bsEl.textContent = usdRate ? `Ref. ${formatUsd(priceUsd)} · ${product.stock} disp.` : `${product.stock} disp.`;
    prices.append(usdEl, bsEl);

    if (usdRate && usdtRate) {
      const promo = document.createElement("span");
      promo.className = "p-promo";
      promo.textContent = `Oferta: ${formatUsdt(priceUsd * (usdRate / usdtRate))}`;
      prices.append(promo);
    }

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "p-add-btn";
    const inStock = Number(product.stock || 0) > 0;
    addBtn.disabled = !inStock;
    addBtn.textContent = inStock ? "+ Agregar" : "Agotado";
    addBtn.addEventListener("click", () => addToCart(product, 1));

    body.append(cat, title, prices, addBtn);
    card.append(media, body);
    return card;
  }

  function renderCatalog() {
    const grid = document.getElementById("appCatalogGrid");
    const empty = document.getElementById("appCatalogEmpty");
    if (!grid) return;
    const q = (document.getElementById("appSearchInput")?.value || "").trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (onlyInStock && Number(p.stock || 0) <= 0) return false;
      if (activeCategory) {
        if (activeCategory.startsWith("custom:")) {
          const exp = activeCategory.slice(7).toLowerCase();
          if (p.category !== "other" || String(p.category_other || "").trim().toLowerCase() !== exp) return false;
        } else if (p.category !== activeCategory) return false;
      }
      if (q) {
        const hay = `${p.name || ""} ${p.description || ""} ${getCategoryLabel(p)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    grid.replaceChildren(...filtered.map(createProductCard));
    if (empty) empty.hidden = filtered.length > 0;
  }

  function renderFavorites() {
    const grid = document.getElementById("appFavoritesGrid");
    const empty = document.getElementById("appFavoritesEmpty");
    if (!grid) return;
    const favProducts = products.filter((p) => favorites.has(p.id));
    grid.replaceChildren(...favProducts.map(createProductCard));
    if (empty) empty.hidden = favProducts.length > 0;
  }

  document.getElementById("appSearchInput")?.addEventListener("input", renderCatalog);
  document.getElementById("appStockToggle")?.addEventListener("click", (e) => {
    onlyInStock = !onlyInStock;
    e.currentTarget.classList.toggle("is-active", onlyInStock);
    e.currentTarget.setAttribute("aria-pressed", String(onlyInStock));
    renderCatalog();
  });
  document.getElementById("appResetFiltersBtn")?.addEventListener("click", () => {
    activeCategory = "";
    onlyInStock = false;
    const st = document.getElementById("appStockToggle");
    if (st) { st.classList.remove("is-active"); st.setAttribute("aria-pressed", "false"); }
    const inp = document.getElementById("appSearchInput");
    if (inp) inp.value = "";
    renderCategoryChips();
    renderCatalog();
  });

  // Product Detail Sheet
  let sheetProduct = null;
  let sheetMedia = [];
  let sheetMediaIdx = 0;
  let sheetQty = 1;
  let sheetPriceMode = "bcv";

  function renderSheetMedia() {
    const img = document.getElementById("sheetMainImg");
    const vid = document.getElementById("sheetMainVideo");
    const prev = document.getElementById("sheetPrevMedia");
    const next = document.getElementById("sheetNextMedia");
    const thumbs = document.getElementById("sheetThumbs");
    const current = sheetMedia[sheetMediaIdx] || "assets/cctvcomshop-logo.png";

    if (isVideo(current)) {
      img.hidden = true;
      vid.hidden = false;
      vid.src = current;
    } else {
      vid.pause();
      vid.hidden = true;
      img.hidden = false;
      img.src = current;
    }
    if (prev) prev.disabled = sheetMedia.length <= 1;
    if (next) next.disabled = sheetMedia.length <= 1;

    if (thumbs) {
      thumbs.replaceChildren();
      if (sheetMedia.length > 1) {
        sheetMedia.forEach((u, idx) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `sheet-thumb${idx === sheetMediaIdx ? " is-active" : ""}`;
          if (isVideo(u)) {
            const v = document.createElement("video");
            v.src = u;
            v.muted = true;
            b.append(v);
          } else {
            const im = document.createElement("img");
            im.src = u;
            im.alt = "";
            b.append(im);
          }
          b.addEventListener("click", () => { sheetMediaIdx = idx; renderSheetMedia(); });
          thumbs.append(b);
        });
      }
    }
  }

  function updateSheetPrices() {
    if (!sheetProduct) return;
    const unitUsd = Number(sheetProduct.price || 0);
    const totalUsd = unitUsd * sheetQty;
    document.getElementById("sheetPriceBs").textContent = usdRate ? formatBs(totalUsd * usdRate) : formatUsd(totalUsd);
    document.getElementById("sheetPriceBcv").textContent = usdRate ? `Ref. ${formatUsd(totalUsd)}` : "Tasa BCV";
    const promoVal = usdRate && usdtRate ? formatUsdt(totalUsd * (usdRate / usdtRate)) : formatUsd(totalUsd);
    document.getElementById("sheetPriceUsdt").textContent = promoVal;
    document.getElementById("sheetQtyValue").textContent = String(sheetQty);

    const optBcv = document.getElementById("sheetOptBcv");
    const optUsdt = document.getElementById("sheetOptUsdt");
    optBcv?.classList.toggle("is-selected", sheetPriceMode === "bcv");
    optBcv?.setAttribute("aria-checked", String(sheetPriceMode === "bcv"));
    optUsdt?.classList.toggle("is-selected", sheetPriceMode === "usdt");
    optUsdt?.setAttribute("aria-checked", String(sheetPriceMode === "usdt"));

    const modeLine = sheetPriceMode === "usdt"
      ? `Modalidad: Promo Divisa / USDT (${promoVal})`
      : `Modalidad: Precio BCV ${formatUsd(totalUsd)}${usdRate ? ` (${formatBs(totalUsd * usdRate)})` : ""}`;
    const waText = [
      "Hola, quiero comprar desde la App CCTVComShop:",
      `Producto: ${sheetProduct.name}`,
      `Cantidad: ${sheetQty}`,
      modeLine
    ].join("\n");
    const waBtn = document.getElementById("sheetWhatsappBtn");
    if (waBtn) waBtn.href = buildWhatsappHref(waText);
  }

  function openProductSheet(product) {
    sheetProduct = product;
    sheetMedia = getProductMedia(product);
    if (!sheetMedia.length) sheetMedia = ["assets/cctvcomshop-logo.png"];
    sheetMediaIdx = 0;
    sheetQty = 1;
    sheetPriceMode = "bcv";

    document.getElementById("sheetCategory").textContent = getCategoryLabel(product);
    const inStock = Number(product.stock || 0) > 0;
    const st = document.getElementById("sheetStock");
    st.textContent = inStock ? `En stock (${product.stock})` : "Agotado";
    st.classList.toggle("is-out", !inStock);
    document.getElementById("sheetTitle").textContent = product.name;
    document.getElementById("sheetDescription").textContent = product.description?.trim() || "Disponible con entrega coordinada y atención directa.";
    document.getElementById("sheetAddCartBtn").disabled = !inStock;

    renderSheetMedia();
    updateSheetPrices();
    document.getElementById("appSheetBackdrop").hidden = false;
    document.getElementById("appProductSheet").hidden = false;
  }

  function closeProductSheet() {
    document.getElementById("sheetMainVideo")?.pause();
    document.getElementById("appSheetBackdrop").hidden = true;
    document.getElementById("appProductSheet").hidden = true;
  }

  document.getElementById("sheetCloseBtn")?.addEventListener("click", closeProductSheet);
  document.getElementById("appSheetBackdrop")?.addEventListener("click", closeProductSheet);
  document.getElementById("sheetPrevMedia")?.addEventListener("click", () => {
    sheetMediaIdx = (sheetMediaIdx - 1 + sheetMedia.length) % sheetMedia.length;
    renderSheetMedia();
  });
  document.getElementById("sheetNextMedia")?.addEventListener("click", () => {
    sheetMediaIdx = (sheetMediaIdx + 1) % sheetMedia.length;
    renderSheetMedia();
  });
  document.getElementById("sheetOptBcv")?.addEventListener("click", () => { sheetPriceMode = "bcv"; updateSheetPrices(); });
  document.getElementById("sheetOptUsdt")?.addEventListener("click", () => { sheetPriceMode = "usdt"; updateSheetPrices(); });
  document.getElementById("sheetQtyMinus")?.addEventListener("click", () => {
    if (sheetQty > 1) { sheetQty -= 1; updateSheetPrices(); }
  });
  document.getElementById("sheetQtyPlus")?.addEventListener("click", () => {
    if (sheetProduct && sheetQty < Number(sheetProduct.stock || 1)) { sheetQty += 1; updateSheetPrices(); }
  });
  document.getElementById("sheetAddCartBtn")?.addEventListener("click", () => {
    if (!sheetProduct) return;
    addToCart(sheetProduct, sheetQty);
    closeProductSheet();
  });

  // Cart Logic
  function addToCart(product, qty = 1) {
    const cur = cart.get(product.id) || 0;
    const max = Number(product.stock || 0);
    if (max < 1 || cur + qty > max) {
      showToast("No hay más stock disponible para este producto.", "error");
      return;
    }
    cart.set(product.id, cur + qty);
    saveCart();
    renderCart();
    showToast(`${product.name} agregado al carrito.`, "success");
  }

  function renderPaymentInstructions() {
    const box = document.getElementById("appPaymentInstructions");
    if (!box) return;
    const d = window.CCTVSHOP_PAYMENT_DETAILS;
    if (!d?.bank || !d?.phone || !d?.identity || !d?.recipient) {
      box.textContent = "Confirma los datos de transferencia por WhatsApp antes de adjuntar tu captura de pago móvil.";
      return;
    }
    box.textContent = `Pago Móvil: ${d.bank} · Tel. ${d.phone} · C.I./RIF ${d.identity} · ${d.recipient}`;
  }

  function renderCart() {
    const empty = document.getElementById("appCartEmpty");
    const content = document.getElementById("appCartContent");
    const list = document.getElementById("appCartList");
    const clearBtn = document.getElementById("appClearCartBtn");
    if (!list) return;

    list.replaceChildren();
    let totalUsd = 0;
    const waLines = ["Hola, quiero realizar este pedido desde la App CCTVComShop:"];

    for (const [pid, qty] of cart.entries()) {
      const p = products.find((x) => x.id === pid);
      if (!p) continue;
      const lineUsd = Number(p.price || 0) * qty;
      totalUsd += lineUsd;
      waLines.push(`• ${qty}x ${p.name} — ${formatUsd(lineUsd)}`);

      const row = document.createElement("div");
      row.className = "cart-item";
      const thumb = document.createElement("img");
      const firstImg = getProductMedia(p).find((u) => !isVideo(u));
      thumb.src = firstImg || "assets/cctvcomshop-logo.png";
      thumb.alt = "";

      const info = document.createElement("div");
      info.className = "cart-item-info";
      const st = document.createElement("strong");
      st.textContent = p.name;
      const sp = document.createElement("span");
      sp.textContent = `${formatUsd(p.price)} c/u · Subtotal ${formatUsd(lineUsd)}`;
      info.append(st, sp);

      const step = document.createElement("div");
      step.className = "stepper";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.addEventListener("click", () => {
        if (qty > 1) cart.set(pid, qty - 1);
        else cart.delete(pid);
        saveCart();
        renderCart();
      });
      const val = document.createElement("strong");
      val.textContent = String(qty);
      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.disabled = qty >= Number(p.stock || 0);
      plus.addEventListener("click", () => {
        cart.set(pid, qty + 1);
        saveCart();
        renderCart();
      });
      step.append(minus, val, plus);
      row.append(thumb, info, step);
      list.append(row);
    }

    const hasItems = totalUsd > 0 && list.children.length > 0;
    if (empty) empty.hidden = hasItems;
    if (content) content.hidden = !hasItems;
    if (clearBtn) clearBtn.hidden = !hasItems;

    document.getElementById("appCartTotalUsd").textContent = formatUsd(totalUsd);
    document.getElementById("appCartTotalBs").textContent = usdRate ? formatBs(totalUsd * usdRate) : "Tasa BCV pendiente";
    document.getElementById("appCartTotalUsdt").textContent = usdRate && usdtRate
      ? formatUsdt(totalUsd * (usdRate / usdtRate))
      : formatUsd(totalUsd);

    waLines.push(`Total USD (BCV): ${formatUsd(totalUsd)}${usdRate ? ` (${formatBs(totalUsd * usdRate)})` : ""}`);
    const waBtn = document.getElementById("appCartWhatsappBtn");
    if (waBtn) waBtn.href = buildWhatsappHref(waLines.join("\n"));
  }

  document.getElementById("appClearCartBtn")?.addEventListener("click", () => {
    cart.clear();
    saveCart();
    renderCart();
  });

  let checkoutOpen = false;
  function syncCheckoutVisibility() {
    const gate = document.getElementById("appCheckoutGate");
    const form = document.getElementById("appCheckoutForm");
    if (!checkoutOpen) {
      if (gate) gate.hidden = true;
      if (form) form.hidden = true;
      return;
    }
    if (currentUser) {
      if (gate) gate.hidden = true;
      if (form) form.hidden = false;
    } else {
      if (gate) gate.hidden = false;
      if (form) form.hidden = true;
    }
  }

  document.getElementById("appToggleCheckoutBtn")?.addEventListener("click", () => {
    checkoutOpen = !checkoutOpen;
    syncCheckoutVisibility();
  });
  document.getElementById("appGoLoginFromCart")?.addEventListener("click", () => switchTab("account"));
  document.getElementById("appGoLoginFromOrders")?.addEventListener("click", () => switchTab("account"));

  // Upload & Submit Synchronized Payment Order
  function safeName(file) {
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    return `${crypto.randomUUID()}.${ext}`;
  }
  async function uploadBucketFile(bucket, userId, file) {
    const path = `${userId}/${safeName(file)}`;
    const { error } = await supabaseClient.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false
    });
    if (error) throw new Error(`No se pudo subir el archivo: ${error.message}`);
    return path;
  }

  document.getElementById("appCheckoutForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser || !cart.size) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const proof = fd.get("proof");
    const docFile = fd.get("document");
    const validProof = new Set(["image/jpeg", "image/png", "image/webp"]);
    const validDoc = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

    if (!(proof instanceof File) || !proof.size || !validProof.has(proof.type) || proof.size > 5 * 1024 * 1024) {
      showToast("Adjunta una imagen JPG, PNG o WebP de máximo 5 MB.", "error");
      return;
    }
    if (docFile instanceof File && docFile.size && (!validDoc.has(docFile.type) || docFile.size > 10 * 1024 * 1024)) {
      showToast("El documento opcional no debe superar 10 MB.", "error");
      return;
    }

    const btn = document.getElementById("appSubmitOrderBtn");
    btn.disabled = true;
    let proofPath = null;
    try {
      const fullName = String(fd.get("full_name")).trim();
      const phone = String(fd.get("phone")).trim();
      const address = String(fd.get("address")).trim();
      const cedula = String(fd.get("cedula")).trim();
      const rif = String(fd.get("rif")).trim();

      const profUpdate = { full_name: fullName, phone, address, cedula: cedula || null, rif: rif || null };
      if (docFile instanceof File && docFile.size) {
        profUpdate.documentation_path = await uploadBucketFile("customer-documents", currentUser.id, docFile);
      }
      await supabaseClient.from("profiles").update(profUpdate).eq("user_id", currentUser.id);

      proofPath = await uploadBucketFile("payment-proofs", currentUser.id, proof);
      const total = [...cart.entries()].reduce((sum, [pid, q]) => {
        const p = products.find((x) => x.id === pid);
        return sum + (p ? Number(p.price) * q : 0);
      }, 0);

      const { error } = await supabaseClient.rpc("submit_payment_order", {
        customer_name: fullName,
        customer_contact: phone,
        delivery_address: address,
        bank_name: String(fd.get("bank_name")).trim(),
        bank_reference: String(fd.get("bank_reference")).trim(),
        payment_date: String(fd.get("payment_date")),
        paid_amount: Math.round(total * 100) / 100,
        proof_path: proofPath,
        items: [...cart.entries()].map(([product_id, quantity]) => ({ product_id, quantity }))
      });
      if (error) throw new Error(error.message);

      Promise.resolve(liveChannel?.send({ type: "broadcast", event: "sync", payload: { scope: "orders", ts: Date.now() } })).catch(() => {});
      cart.clear();
      saveCart();
      checkoutOpen = false;
      form.reset();
      renderCart();
      syncCheckoutVisibility();
      await loadMyOrders();
      switchTab("orders");
      showToast("Pedido enviado y sincronizado con el administrador.", "success");
    } catch (err) {
      if (proofPath) await supabaseClient.storage.from("payment-proofs").remove([proofPath]);
      showToast(err.message || "Error al enviar el pedido.", "error");
    } finally {
      btn.disabled = false;
    }
  });

  // Load Catalog & Orders from Single Shared Supabase DB
  async function loadCatalog() {
    if (!supabaseClient) return;
    let res = await supabaseClient
      .from("products_catalog")
      .select("id, name, description, price, stock, category, category_other, image_url, gallery_urls")
      .order("name");
    if (res.error && /gallery_urls|column|PGRST204/i.test(res.error.message)) {
      res = await supabaseClient
        .from("products_catalog")
        .select("id, name, description, price, stock, category, category_other, image_url")
        .order("name");
    }
    if (res.error) {
      pulseSync("Sin conexión");
      return;
    }
    products = res.data || [];
    for (const pid of [...cart.keys()]) {
      const found = products.find((p) => p.id === pid);
      if (!found || Number(found.stock || 0) < 1) cart.delete(pid);
    }
    saveCart();
    renderCategoryChips();
    renderCatalog();
    renderFavorites();
    renderCart();
    pulseSync("En línea · Sincronizado");
  }

  const orderStatusLabels = {
    pending: "Pendiente de validación",
    approved: "Pago aprobado ✓",
    rejected: "Observación / Rechazado"
  };

  async function loadMyOrders() {
    const guest = document.getElementById("appOrdersGuest");
    const empty = document.getElementById("appOrdersEmpty");
    const list = document.getElementById("appOrdersList");
    const badge = document.getElementById("ordersCountBadge");

    if (!currentUser || !supabaseClient) {
      orders = [];
      if (guest) guest.hidden = false;
      if (empty) empty.hidden = true;
      if (list) list.hidden = true;
      if (badge) badge.hidden = true;
      return;
    }
    if (guest) guest.hidden = true;

    const { data, error } = await supabaseClient
      .from("payment_orders")
      .select("id, amount, bank_name, bank_reference, payment_date, status, admin_notes, created_at, payment_order_items(product_name, quantity, line_total)")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) return;
    orders = data || [];
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    if (badge) {
      badge.textContent = String(pendingCount);
      badge.hidden = pendingCount === 0;
    }
    if (!orders.length) {
      if (empty) empty.hidden = false;
      if (list) list.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    if (list) {
      list.hidden = false;
      list.replaceChildren();
      orders.forEach((o) => {
        const card = document.createElement("article");
        card.className = "order-item-card";

        const top = document.createElement("div");
        top.className = "order-top";
        const ref = document.createElement("strong");
        ref.textContent = `Pedido #${String(o.id).slice(0, 8).toUpperCase()}`;
        const pill = document.createElement("span");
        pill.className = `status-pill ${o.status}`;
        pill.textContent = orderStatusLabels[o.status] || o.status;
        top.append(ref, pill);

        const lines = document.createElement("div");
        lines.className = "order-lines";
        (o.payment_order_items || []).forEach((it) => {
          const d = document.createElement("div");
          d.textContent = `${it.quantity}× ${it.product_name} — ${formatUsd(it.line_total)}`;
          lines.append(d);
        });
        if (o.admin_notes) {
          const note = document.createElement("div");
          note.textContent = `Nota del administrador: ${o.admin_notes}`;
          lines.append(note);
        }

        const foot = document.createElement("div");
        foot.className = "order-meta-foot";
        const meta = document.createElement("span");
        meta.textContent = `${o.bank_name} · Ref. ${o.bank_reference} · Total ${formatUsd(o.amount)}`;
        const wa = document.createElement("a");
        wa.className = "text-btn";
        wa.target = "_blank";
        wa.rel = "noopener noreferrer";
        wa.textContent = "WhatsApp ↗";
        wa.href = buildWhatsappHref(`Hola, consulto mi pedido #${String(o.id).slice(0, 8).toUpperCase()} (Ref. ${o.bank_reference}) por ${formatUsd(o.amount)}.`);
        foot.append(meta, wa);

        card.append(top, lines, foot);
        list.append(card);
      });
    }
  }

  document.getElementById("appRefreshOrdersBtn")?.addEventListener("click", () => {
    loadMyOrders();
    loadCatalog();
    showToast("Datos sincronizados con la base de datos.");
  });

  // Auth & Profile Synchronization
  let capturedAppSelfieFile = null;
  let capturedProfSelfieFile = null;

  function setAuthMode(signup) {
    isSignupMode = signup;
    document.getElementById("appModeLoginBtn")?.classList.toggle("is-active", !signup);
    document.getElementById("appModeSignupBtn")?.classList.toggle("is-active", signup);
    const fields = document.getElementById("appSignupFields");
    if (fields) fields.hidden = !signup;
    const regName = document.getElementById("appRegName");
    const regPhone = document.getElementById("appRegPhone");
    const regCedula = document.getElementById("appRegCedula");
    const regAddress = document.getElementById("appRegAddress");
    if (regName) regName.required = signup;
    if (regPhone) regPhone.required = signup;
    if (regCedula) regCedula.required = signup;
    if (regAddress) regAddress.required = signup;
    const sub = document.getElementById("appAuthSubmitBtn");
    if (sub) sub.textContent = signup ? "Crear cuenta sincronizada" : "Iniciar sesión";
  }

  document.getElementById("appRegCedulaFile")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    const img = document.getElementById("appRegCedulaPreview");
    if (f && img) {
      const r = new FileReader();
      r.onload = () => {
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, String(r.result || ""));
      };
      r.readAsDataURL(f);
    } else if (img) window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, "");
  });

  document.getElementById("appRegSelfieFile")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0] || null;
    if (f) capturedAppSelfieFile = f;
    const img = document.getElementById("appRegSelfiePreview");
    if (f && img) {
      const r = new FileReader();
      r.onload = () => {
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, String(r.result || ""));
      };
      r.readAsDataURL(f);
    } else if (img) window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, "");
  });

  document.getElementById("appRegSelfieGuideBtn")?.addEventListener("click", () => {
    window.CCTVSHOP_SELFIE_GUIDE?.openSelfieGuide({
      onCapture: (file, dataUrl) => {
        capturedAppSelfieFile = file;
        const img = document.getElementById("appRegSelfiePreview");
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, dataUrl);
        showToast("Selfie verificada y lista.", "success");
      }
    });
  });

  document.getElementById("appForgotPasswordBtn")?.addEventListener("click", async () => {
    const emailEl = document.getElementById("appAuthEmail");
    const email = emailEl?.value.trim() || "";
    if (!email) {
      showToast("Escribe tu correo arriba para enviarte el enlace.", "error");
      emailEl?.focus();
      return;
    }
    const bridgeUrl = window.CCTVSHOP_SELFIE_GUIDE?.prepareAuthBridgeRedirect() || `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: bridgeUrl
    });
    if (error) {
      showToast(`No se pudo enviar el enlace: ${error.message}`, "error");
      return;
    }
    showToast("Enlace enviado a tu correo para crear/restablecer contraseña.", "success");
  });
  document.getElementById("appModeLoginBtn")?.addEventListener("click", () => setAuthMode(false));
  document.getElementById("appModeSignupBtn")?.addEventListener("click", () => setAuthMode(true));

  let initialRouteResolved = false;
  async function syncSessionUser(user) {
    currentUser = user;
    const authCard = document.getElementById("appAuthCard");
    const profCard = document.getElementById("appProfileCard");
    const dot = document.getElementById("accountOnlineDot");
    const adminJump = document.getElementById("appAdminLinkCard");

    if (!user) {
      currentRole = "customer";
      profile = null;
      if (authCard) authCard.hidden = false;
      if (profCard) profCard.hidden = true;
      if (dot) dot.hidden = true;
      if (adminJump) adminJump.hidden = true;
      syncCheckoutVisibility();
      await loadMyOrders();
      if (!initialRouteResolved) {
        initialRouteResolved = true;
        if (!initialTab) switchTab("account");
      }
      return;
    }

    if (!initialRouteResolved) {
      initialRouteResolved = true;
      if (!initialTab) switchTab("catalog");
    }

    if (authCard) authCard.hidden = true;
    if (profCard) profCard.hidden = false;
    if (dot) dot.hidden = false;
    document.getElementById("appUserEmail").textContent = user.email || "Cuenta activa";
    document.getElementById("appUserInitial").textContent = (user.email?.[0] || "C").toUpperCase();

    const [{ data: adminRow }, { data: profRow }] = await Promise.all([
      supabaseClient.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle(),
      supabaseClient.from("profiles").select("role, full_name, phone, address, cedula, rif, cedula_photo_path, selfie_path").eq("user_id", user.id).maybeSingle()
    ]);

    let resolvedProf = profRow;
    if (!resolvedProf && !adminRow) {
      const meta = user.user_metadata || {};
      const { data: createdProf } = await supabaseClient
        .from("profiles")
        .upsert({
          user_id: user.id,
          full_name: (meta.full_name || meta.name || user.email || "Usuario").trim(),
          phone: (meta.phone || "").trim() || null,
          cedula: (meta.cedula || "").trim() || null,
          address: (meta.address || "").trim() || null,
          role: "cliente"
        }, { onConflict: "user_id" })
        .select("role, full_name, phone, address, cedula, rif, cedula_photo_path, selfie_path")
        .maybeSingle();
      if (createdProf) resolvedProf = createdProf;
    }

    currentRole = adminRow ? "admin" : (resolvedProf?.role || "cliente");
    profile = resolvedProf || {};
    const roleLabels = { admin: "Administrador", employee: "Empleado / Ventas", vendedor: "Vendedor", cliente: "Cliente", customer: "Cliente" };
    document.getElementById("appUserRoleBadge").textContent = roleLabels[currentRole] || "Cliente";
    if (adminJump) adminJump.hidden = !(currentRole === "admin" || currentRole === "employee");

    const needsKyc = !["admin", "employee"].includes(currentRole) && (!profile.phone || !profile.cedula || !profile.address || !profile.cedula_photo_path || !profile.selfie_path);
    const kycAlert = document.getElementById("appKycAlert");
    const cedStatus = document.getElementById("appProfCedulaStatus");
    const selfStatus = document.getElementById("appProfSelfieStatus");
    if (kycAlert) kycAlert.hidden = !needsKyc;
    if (cedStatus) cedStatus.hidden = !profile.cedula_photo_path;
    if (selfStatus) selfStatus.hidden = !profile.selfie_path;
    window.CCTVSHOP_SELFIE_GUIDE?.hydrateSavedKycPreviews?.(supabaseClient, profile, {
      cedulaImg: document.getElementById("appProfCedulaPreview"),
      cedulaStatus: cedStatus,
      selfieImg: document.getElementById("appProfSelfiePreview"),
      selfieStatus: selfStatus
    });
    if (needsKyc) {
      switchTab("account");
    }
    window.CCTVSHOP_SELFIE_GUIDE?.consumeJustCompletedOAuth();

    const nameVal = profile.full_name || user.user_metadata?.full_name || "";
    const phoneVal = profile.phone || user.user_metadata?.phone || "";
    ["appProfName", "appBuyerName"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = nameVal; });
    ["appProfPhone", "appBuyerPhone"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = phoneVal; });
    ["appProfCedula", "appBuyerCedula"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = profile.cedula || ""; });
    ["appProfRif", "appBuyerRif"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = profile.rif || ""; });
    ["appProfAddress", "appBuyerAddress"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = profile.address || ""; });

    const today = new Date().toISOString().slice(0, 10);
    const pDate = document.getElementById("appPaymentDate");
    if (pDate && !pDate.value) pDate.value = today;

    syncCheckoutVisibility();
    await loadMyOrders();
  }

  document.getElementById("appBrowseGuestBtn")?.addEventListener("click", () => switchTab("catalog"));

  document.getElementById("appAuthForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("appAuthSubmitBtn");
    const email = document.getElementById("appAuthEmail").value.trim();
    const password = document.getElementById("appAuthPassword").value;
    btn.disabled = true;
    try {
      if (isSignupMode) {
        const full_name = document.getElementById("appRegName").value.trim();
        const phone = document.getElementById("appRegPhone").value.trim();
        const cedula = document.getElementById("appRegCedula")?.value.trim() || "";
        const address = document.getElementById("appRegAddress")?.value.trim() || "";
        const cedulaFile = document.getElementById("appRegCedulaFile")?.files?.[0] || null;
        const selfieFile = capturedAppSelfieFile || document.getElementById("appRegSelfieFile")?.files?.[0] || null;
        const bridgeUrl = window.CCTVSHOP_SELFIE_GUIDE?.prepareAuthBridgeRedirect() || `${window.location.origin}${window.location.pathname}`;
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: bridgeUrl,
            data: { full_name, phone, cedula, address }
          }
        });
        if (error) throw error;
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          showToast("Este correo ya está registrado. Inicia sesión o usa Google.", "error");
        } else if (data.user && data.session) {
          const guide = window.CCTVSHOP_SELFIE_GUIDE;
          const [cedulaPath, selfiePath] = await Promise.all([
            guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, data.user.id, cedulaFile, "cedula") : null,
            guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, data.user.id, selfieFile, "selfie") : null
          ]);
          const profPayload = {
            user_id: data.user.id,
            full_name,
            phone,
            cedula: cedula || null,
            address: address || null,
            role: "cliente"
          };
          if (cedulaPath) profPayload.cedula_photo_path = cedulaPath;
          if (selfiePath) profPayload.selfie_path = selfiePath;
          await supabaseClient.from("profiles").upsert(profPayload, { onConflict: "user_id" });
          await syncSessionUser(data.user);
          showToast("Cuenta creada e iniciada.", "success");
        } else {
          showToast("Cuenta creada. Revisa tu correo para confirmarla.", "success");
        }
      } else {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
          if (/invalid login credentials/i.test(error.message || "")) {
            throw new Error("Correo o contraseña incorrectos. Si entraste con Google antes, usa Google o «¿Olvidaste o aún no tienes contraseña?».");
          }
          throw error;
        }
        if (data.user) await syncSessionUser(data.user);
        showToast("Sesión iniciada y sincronizada.", "success");
      }
    } catch (err) {
      showToast(err.message || "No se pudo autenticar.", "error");
    } finally {
      btn.disabled = false;
    }
  });

  document.querySelectorAll("[data-app-oauth]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const provider = btn.dataset.appOauth;
      const bridgeUrl = window.CCTVSHOP_SELFIE_GUIDE?.prepareAuthBridgeRedirect() || `${window.location.origin}${window.location.pathname}`;
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider,
        options: { redirectTo: bridgeUrl }
      });
      if (error) showToast(error.message, "error");
    });
  });

  document.getElementById("appProfCedulaFile")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    const img = document.getElementById("appProfCedulaPreview");
    const st = document.getElementById("appProfCedulaStatus");
    if (f && img) {
      const r = new FileReader();
      r.onload = () => {
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, String(r.result || ""), st);
      };
      r.readAsDataURL(f);
    } else if (img) window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, "", st);
  });

  document.getElementById("appProfSelfieFile")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0] || null;
    if (f) capturedProfSelfieFile = f;
    const img = document.getElementById("appProfSelfiePreview");
    const st = document.getElementById("appProfSelfieStatus");
    if (f && img) {
      const r = new FileReader();
      r.onload = () => {
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, String(r.result || ""), st);
      };
      r.readAsDataURL(f);
    } else if (img) window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, "", st);
  });

  document.getElementById("appProfSelfieGuideBtn")?.addEventListener("click", () => {
    window.CCTVSHOP_SELFIE_GUIDE?.openSelfieGuide({
      onCapture: (file, dataUrl) => {
        capturedProfSelfieFile = file;
        const img = document.getElementById("appProfSelfiePreview");
        const st = document.getElementById("appProfSelfieStatus");
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(img, dataUrl, st);
        showToast("Selfie verificada. Pulsa «Guardar datos y verificación».", "success");
      }
    });
  });

  document.getElementById("appSignOutBtn")?.addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
    await syncSessionUser(null);
    showToast("Sesión cerrada.");
  });

  document.getElementById("appProfileForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const btn = document.getElementById("appSaveProfileBtn");
    btn.disabled = true;
    try {
      const guide = window.CCTVSHOP_SELFIE_GUIDE;
      const cFile = document.getElementById("appProfCedulaFile")?.files?.[0] || null;
      const sFile = capturedProfSelfieFile || document.getElementById("appProfSelfieFile")?.files?.[0] || null;
      const [cedulaPath, selfiePath] = await Promise.all([
        guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, currentUser.id, cFile, "cedula") : null,
        guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, currentUser.id, sFile, "selfie") : null
      ]);
      const payload = {
        user_id: currentUser.id,
        full_name: document.getElementById("appProfName").value.trim(),
        phone: document.getElementById("appProfPhone").value.trim() || null,
        cedula: document.getElementById("appProfCedula").value.trim() || null,
        rif: document.getElementById("appProfRif").value.trim() || null,
        address: document.getElementById("appProfAddress").value.trim() || null
      };
      if (cedulaPath) payload.cedula_photo_path = cedulaPath;
      if (selfiePath) payload.selfie_path = selfiePath;
      const { error } = await supabaseClient.from("profiles").upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      await syncSessionUser(currentUser);
      showToast("Datos y verificación guardados en la base de datos.", "success");
    } catch (err) {
      showToast(`No se pudo guardar: ${err.message}`, "error");
    } finally {
      btn.disabled = false;
    }
  });

  // Social Links in Account tab
  function renderAppSocials() {
    const row = document.getElementById("appSocialRow");
    const links = window.CCTVSHOP_SOCIAL_LINKS || {};
    if (!row) return;
    const names = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", youtube: "YouTube", telegram: "Telegram" };
    row.replaceChildren();
    Object.entries(names).forEach(([k, label]) => {
      const url = String(links[k] || "").trim();
      if (/^https?:\/\//.test(url)) {
        const a = document.createElement("a");
        a.className = "app-social-pill";
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = `${label} ↗`;
        row.append(a);
      }
    });
    row.hidden = row.children.length === 0;
  }

  // Easy Install Engine (Android 1-tap + iPhone visual Safari guide)
  let deferredPrompt = null;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches
    || window.navigator.standalone === true
    || Boolean(window.Capacitor?.isNativePlatform?.());
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isIosNonSafari = isIos && /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|WhatsApp|Line/i.test(navigator.userAgent);
  const topInstallBtn = document.getElementById("appInstallBtn");
  const directPromptBtn = document.getElementById("androidDirectPromptBtn");
  const appIosSafariNotice = document.getElementById("appIosSafariNotice");
  const appOpenInSafariLink = document.getElementById("appOpenInSafariLink");

  if (isStandalone && topInstallBtn) topInstallBtn.hidden = true;
  if (isIos && !isStandalone) {
    if (topInstallBtn) topInstallBtn.hidden = false;
    if (isIosNonSafari) {
      if (appIosSafariNotice) appIosSafariNotice.hidden = false;
      if (appOpenInSafariLink) {
        const cleanUrl = `${window.location.origin}${window.location.pathname}?install=ios`;
        appOpenInSafariLink.href = cleanUrl.replace(/^https:\/\//i, "x-safari-https://");
      }
    }
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (topInstallBtn && !isStandalone) topInstallBtn.hidden = false;
    if (directPromptBtn) directPromptBtn.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (topInstallBtn) topInstallBtn.hidden = true;
    closeInstallSheet();
    showToast("Aplicación CCTVComShop instalada.", "success");
  });

  function selectInstallPlatform(ios) {
    document.getElementById("installTabAndroid")?.classList.toggle("is-active", !ios);
    document.getElementById("installTabIos")?.classList.toggle("is-active", ios);
    document.getElementById("installPaneAndroid").hidden = ios;
    document.getElementById("installPaneIos").hidden = !ios;
  }

  async function openInstallSheet() {
    if (deferredPrompt && !isIos) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        deferredPrompt = null;
        return;
      }
    }
    selectInstallPlatform(isIos);
    document.getElementById("appInstallBackdrop").hidden = false;
    document.getElementById("appInstallSheet").hidden = false;
  }
  function closeInstallSheet() {
    document.getElementById("appInstallBackdrop").hidden = true;
    document.getElementById("appInstallSheet").hidden = true;
  }

  topInstallBtn?.addEventListener("click", openInstallSheet);
  if (/[?&]install=ios\b/i.test(window.location.search || "") && !isStandalone) {
    window.setTimeout(() => {
      selectInstallPlatform(true);
      document.getElementById("appInstallBackdrop").hidden = false;
      document.getElementById("appInstallSheet").hidden = false;
    }, 500);
  }
  document.getElementById("appAccountInstallBtn")?.addEventListener("click", openInstallSheet);
  document.getElementById("installSheetClose")?.addEventListener("click", closeInstallSheet);
  document.getElementById("appInstallBackdrop")?.addEventListener("click", closeInstallSheet);
  document.getElementById("installTabAndroid")?.addEventListener("click", () => selectInstallPlatform(false));
  document.getElementById("installTabIos")?.addEventListener("click", () => selectInstallPlatform(true));
  directPromptBtn?.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    directPromptBtn.hidden = true;
    closeInstallSheet();
  });

  async function shareOrCopyAppUrl() {
    const appUrl = `${window.location.origin}${window.location.pathname}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "CCTVComShop App",
          text: "Descarga e instala la App oficial de CCTVComShop para Android y iPhone:",
          url: appUrl
        });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(appUrl);
      showToast("Enlace de la App copiado al portapapeles.", "success");
    } catch {
      showToast(appUrl);
    }
  }
  document.getElementById("copyAppUrlBtn")?.addEventListener("click", shareOrCopyAppUrl);
  document.getElementById("appShareBtn")?.addEventListener("click", shareOrCopyAppUrl);

  // Real-time Two-Way Sync with Matrix Page & Admin Panel
  function setupRealtimeSync() {
    if (!supabaseClient) return;
    liveChannel = supabaseClient
      .channel(LIVE_CHANNEL)
      .on("broadcast", { event: "sync" }, ({ payload }) => {
        if (payload?.scope === "catalog" || payload?.scope === "all") loadCatalog();
        if (payload?.scope === "orders" || payload?.scope === "all") loadMyOrders();
      })
      .on("broadcast", { event: "new_product" }, ({ payload }) => {
        if (!payload?.name) return;
        loadCatalog();
        showToast(`🆕 ¡Llegó producto nuevo! ${payload.name}`, "success");
        try {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Nuevo producto en CCTVComShop", {
              body: `${payload.name} ya está disponible en la tienda.`,
              icon: "assets/cctvcomshop-logo.png"
            });
          }
        } catch {}
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => loadCatalog())
      .on("postgres_changes", { event: "*", schema: "public", table: "payment_orders" }, () => loadMyOrders())
      .subscribe();

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        loadCatalog();
        loadMyOrders();
      }
    });
    window.setInterval(() => {
      if (!document.hidden) {
        loadCatalog();
        if (currentUser) loadMyOrders();
      }
    }, 25000);
  }

  // Boot
  saveFavorites();
  saveCart();
  renderPaymentInstructions();
  renderAppSocials();
  const waPhone = getWhatsappPhone();
  if (/^\d{8,15}$/.test(waPhone)) {
    const dl = document.getElementById("appDirectWhatsappLink");
    if (dl) dl.href = `https://wa.me/${waPhone}`;
  }

  if (!config?.url || !config?.anonKey || !window.supabase?.createClient) {
    pulseSync("Configuración pendiente");
    showToast("Configura Supabase en supabase-config.js", "error");
    return;
  }

  supabaseClient = window.supabase.createClient(config.url, config.anonKey);
  window.CCTVSHOP_SUPABASE_CLIENT = supabaseClient;
  window.CCTVSHOP_SELFIE_GUIDE?.bindRecoveryWatcher(supabaseClient);
  fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.anonKey } })
    .then((r) => (r.ok ? r.json() : null))
    .then((settings) => {
      if (!settings?.external) return;
      document.querySelectorAll("[data-app-oauth]").forEach((btn) => {
        const p = btn.dataset.appOauth;
        if (p && settings.external[p] === false) btn.hidden = true;
      });
    })
    .catch(() => {});
  refreshRates();
  window.setInterval(() => { if (!document.hidden) refreshRates(); }, 60000);
  loadCatalog();
  setupRealtimeSync();

  supabaseClient.auth.getSession().then(({ data }) => syncSessionUser(data?.session?.user || null));
  supabaseClient.auth.onAuthStateChange((_ev, session) => {
    syncSessionUser(session?.user || null);
  });
})();
