(() => {
  const config = window.CCTVSHOP_SUPABASE_CONFIG;
  const productContainer = document.getElementById("shopProducts");
  const accountForm = document.getElementById("accountForm");
  const checkoutForm = document.getElementById("checkoutForm");
  const message = document.getElementById("shopMessage");
  const cartItems = document.getElementById("cartItems");
  const signOutButton = document.getElementById("signOutButton");
  const submitOrderButton = document.getElementById("submitOrderButton");
  const paymentInstructions = document.getElementById("paymentInstructions");

  // Filter controls
  const storeSearch = document.getElementById("storeSearch");
  const storeOnlyFavorites = document.getElementById("storeOnlyFavorites");
  const storeOnlyInStock = document.getElementById("storeOnlyInStock");
  const storeCategoryFilter = document.getElementById("storeCategoryFilter");
  const storeSortFilter = document.getElementById("storeSortFilter");
  const storePriceMin = document.getElementById("storePriceMin");
  const storePriceMax = document.getElementById("storePriceMax");
  const storeClearFilters = document.getElementById("storeClearFilters");
  const storeRateBcv = document.getElementById("storeRateBcv");
  const storeRateUsdt = document.getElementById("storeRateUsdt");

  // Detail gallery modal controls
  const detailBackdrop = document.getElementById("storeDetailBackdrop");
  const detailModal = document.getElementById("storeDetailModal");
  const detailClose = document.getElementById("storeDetailClose");
  const detailPrev = document.getElementById("storeDetailPrev");
  const detailNext = document.getElementById("storeDetailNext");
  const detailImg = document.getElementById("storeDetailImg");
  const detailVideo = document.getElementById("storeDetailVideo");
  const detailThumbs = document.getElementById("storeDetailThumbs");
  const detailCat = document.getElementById("storeDetailCat");
  const detailStock = document.getElementById("storeDetailStock");
  const detailTitle = document.getElementById("storeDetailTitle");
  const detailOptBcv = document.getElementById("storeOptBcv");
  const detailOptUsdt = document.getElementById("storeOptUsdt");
  const detailBs = document.getElementById("storeDetailBs");
  const detailUsdRef = document.getElementById("storeDetailUsdRef");
  const detailUsdt = document.getElementById("storeDetailUsdt");
  const detailDesc = document.getElementById("storeDetailDesc");
  const detailWhatsapp = document.getElementById("storeDetailWhatsapp");
  const detailAddCart = document.getElementById("storeDetailAddCart");

  const FAV_KEY = "cctvshop_favorites_v1";
  const categoryLabels = {
    resale: "Productos para reventa",
    professional_services: "Servicios profesionales",
    security: "Seguridad CCTV",
    ecommerce_mentoring: "Mentoría de e-commerce",
    other: "Otra"
  };

  const maxProofBytes = 5 * 1024 * 1024;
  const maxDocumentBytes = 10 * 1024 * 1024;
  const proofTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const documentTypes = new Set([...proofTypes, "application/pdf"]);
  let supabaseClient;
  let products = [];
  let cart = new Map();
  let currentUser = null;
  let profile = null;
  let usdRate = null;
  let usdtRate = null;
  let detailProduct = null;
  let detailMedia = [];
  let detailIdx = 0;
  let detailOption = "bcv";

  let favorites = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    if (Array.isArray(raw)) favorites = new Set(raw);
  } catch {}

  function saveFavorites() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favorites])); } catch {}
  }

  function setMessage(text, kind = "") {
    message.textContent = text;
    message.className = `shop-message${kind ? ` ${kind}` : ""}`;
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value || 0));
  }

  function formatBs(value) {
    return `Bs. ${new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value || 0))}`;
  }

  function formatUsdt(value) {
    return `${new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value || 0))} USDT`;
  }

  function getCategoryName(product) {
    if (product.category === "other" && product.category_other?.trim()) return product.category_other.trim();
    return categoryLabels[product.category] || "Catálogo";
  }

  function getProductMedia(product) {
    const list = [];
    if (product?.image_url) list.push(product.image_url);
    if (Array.isArray(product?.gallery_urls)) {
      for (const u of product.gallery_urls) {
        if (u && !list.includes(u)) list.push(u);
      }
    }
    return list;
  }

  function isVideoUrl(url) {
    return /\.(mp4|webm|mov)(\?|$)/i.test(String(url || ""));
  }

  async function refreshRates() {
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

    if (storeRateBcv) storeRateBcv.textContent = usdRate ? `USD BCV: ${formatBs(usdRate)}` : "USD BCV: No disponible";
    if (storeRateUsdt) storeRateUsdt.textContent = usdtRate ? `USDT P2P: ${formatBs(usdtRate)}` : "USDT P2P: No disponible";
    renderProducts();
    if (detailModal && !detailModal.hidden && detailProduct) updateDetailPrices();
  }

  function syncCategoryFilter() {
    if (!storeCategoryFilter) return;
    const prev = storeCategoryFilter.value;
    const cats = new Map([["", "Todas las categorías"]]);
    products.forEach((p) => {
      const key = p.category === "other" && p.category_other?.trim()
        ? `custom:${p.category_other.trim()}`
        : p.category;
      if (key && !cats.has(key)) cats.set(key, getCategoryName(p));
    });
    storeCategoryFilter.replaceChildren();
    for (const [val, label] of cats) {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = label;
      storeCategoryFilter.append(opt);
    }
    if ([...storeCategoryFilter.options].some((o) => o.value === prev)) {
      storeCategoryFilter.value = prev;
    }
  }

  function getWhatsappUrl(product, quantity, option = "bcv") {
    const phone = String(window.CCTVSHOP_WHATSAPP_PHONE || "").replace(/\D/g, "");
    if (!/^\d{8,15}$/.test(phone) || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return null;
    const totalUsd = Math.round(Number(product.price) * quantity * 100) / 100;
    let priceLine = `Total (BCV): ${usdRate ? formatBs(totalUsd * usdRate) : formatPrice(totalUsd)}${usdRate ? ` (Ref. ${formatPrice(totalUsd)})` : ""}`;
    if (option === "usdt" && usdRate && usdtRate) {
      const totalUsdt = totalUsd * (usdRate / usdtRate);
      priceLine = `Oferta en divisa: ${formatUsdt(totalUsdt)}`;
    }
    const text = [
      "Hola, quiero comprar por CCTVComShop:",
      `Producto: ${product.name}`,
      `Cantidad: ${quantity}`,
      priceLine
    ].join("\n");
    const url = new URL(`https://wa.me/${phone}`);
    url.searchParams.set("text", text);
    return url.href;
  }

  function renderPaymentInstructions() {
    const details = window.CCTVSHOP_PAYMENT_DETAILS;
    paymentInstructions.replaceChildren();
    if (!details?.bank || !details?.phone || !details?.identity || !details?.recipient) {
      paymentInstructions.textContent = "Los datos para transferir deben ser configurados por la tienda antes de publicar el pago móvil.";
      return;
    }
    const label = document.createElement("strong");
    label.textContent = "Transfiere el total a la siguiente cuenta de pago móvil:";
    const instructions = document.createElement("p");
    instructions.textContent = `${details.bank} · Teléfono ${details.phone} · C.I./RIF ${details.identity} · ${details.recipient}`;
    paymentInstructions.append(label, instructions);
  }

  function renderCart() {
    cartItems.replaceChildren();
    let total = 0;
    for (const [productId, quantity] of cart) {
      const product = products.find((item) => item.id === productId);
      if (!product) continue;
      total += Number(product.price) * quantity;
      const row = document.createElement("div");
      row.className = "shop-cart-item";
      const description = document.createElement("span");
      description.textContent = `${product.name} · ${quantity} × ${usdRate ? formatBs(Number(product.price) * usdRate) : formatPrice(product.price)}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "−";
      remove.setAttribute("aria-label", `Quitar una unidad de ${product.name}`);
      remove.addEventListener("click", () => {
        const nextQuantity = quantity - 1;
        if (nextQuantity) cart.set(productId, nextQuantity);
        else cart.delete(productId);
        renderCart();
      });
      const add = document.createElement("button");
      add.type = "button";
      add.textContent = "+";
      add.setAttribute("aria-label", `Agregar una unidad de ${product.name}`);
      add.disabled = quantity >= product.stock;
      add.addEventListener("click", () => {
        cart.set(productId, quantity + 1);
        renderCart();
      });
      row.append(description, remove, add);
      cartItems.append(row);
    }
    document.getElementById("cartTotal").textContent = usdRate
      ? `${formatBs(total * usdRate)} (${formatPrice(total)})`
      : formatPrice(total);
    checkoutForm.hidden = !currentUser || window.CCTVSHOP_CURRENT_ROLE === "employee";
  }

  // Detail Modal Logic
  function renderDetailMedia() {
    if (!detailImg || !detailVideo) return;
    const current = detailMedia[detailIdx] || "";
    if (!current) {
      detailImg.hidden = false;
      detailImg.src = "assets/cctvcomshop-logo.png";
      detailVideo.hidden = true;
      detailVideo.pause();
    } else if (isVideoUrl(current)) {
      detailImg.hidden = true;
      detailVideo.hidden = false;
      detailVideo.src = current;
    } else {
      detailVideo.pause();
      detailVideo.hidden = true;
      detailImg.hidden = false;
      detailImg.src = current;
    }
    if (detailPrev) detailPrev.disabled = detailMedia.length <= 1;
    if (detailNext) detailNext.disabled = detailMedia.length <= 1;

    if (detailThumbs) {
      detailThumbs.replaceChildren();
      detailMedia.forEach((u, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `store-thumb-btn${idx === detailIdx ? " is-active" : ""}`;
        if (isVideoUrl(u)) {
          const v = document.createElement("video");
          v.src = u;
          v.muted = true;
          const badge = document.createElement("span");
          badge.className = "store-thumb-play";
          badge.textContent = "▶";
          b.append(v, badge);
        } else {
          const im = document.createElement("img");
          im.src = u;
          im.alt = "";
          b.append(im);
        }
        b.addEventListener("click", () => { detailIdx = idx; renderDetailMedia(); });
        detailThumbs.append(b);
      });
    }
  }

  function updateDetailPrices() {
    if (!detailProduct) return;
    const priceUsd = Number(detailProduct.price || 0);
    if (detailBs) detailBs.textContent = usdRate ? formatBs(priceUsd * usdRate) : formatPrice(priceUsd);
    if (detailUsdRef) detailUsdRef.textContent = usdRate ? `Ref. ${formatPrice(priceUsd)}` : "Tasa BCV pendiente";
    if (detailUsdt) detailUsdt.textContent = usdRate && usdtRate ? formatUsdt(priceUsd * (usdRate / usdtRate)) : formatPrice(priceUsd);

    detailOptBcv?.classList.toggle("is-selected", detailOption === "bcv");
    detailOptBcv?.setAttribute("aria-checked", String(detailOption === "bcv"));
    detailOptUsdt?.classList.toggle("is-selected", detailOption === "usdt");
    detailOptUsdt?.setAttribute("aria-checked", String(detailOption === "usdt"));

    const waHref = getWhatsappUrl(detailProduct, 1, detailOption);
    if (detailWhatsapp) {
      detailWhatsapp.href = waHref || "#";
      detailWhatsapp.setAttribute("aria-disabled", String(!waHref));
    }
  }

  function openDetailModal(product) {
    if (!detailModal || !detailBackdrop) return;
    detailProduct = product;
    detailMedia = getProductMedia(product);
    detailIdx = 0;
    detailOption = "bcv";

    if (detailCat) detailCat.textContent = getCategoryName(product);
    const inStock = Number(product.stock || 0) > 0;
    if (detailStock) {
      detailStock.textContent = inStock ? `En stock (${product.stock})` : "Agotado";
      detailStock.classList.toggle("is-out", !inStock);
    }
    if (detailTitle) detailTitle.textContent = product.name;
    if (detailDesc) detailDesc.textContent = product.description?.trim() || "Producto disponible para compra directa por WhatsApp o pago móvil.";
    if (detailAddCart) detailAddCart.disabled = !inStock;

    renderDetailMedia();
    updateDetailPrices();
    detailBackdrop.hidden = false;
    detailModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDetailModal() {
    if (!detailModal || !detailBackdrop) return;
    if (detailVideo) {
      detailVideo.pause();
      detailVideo.removeAttribute("src");
    }
    detailModal.hidden = true;
    detailBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  detailClose?.addEventListener("click", closeDetailModal);
  detailBackdrop?.addEventListener("click", closeDetailModal);
  detailPrev?.addEventListener("click", () => {
    if (detailMedia.length <= 1) return;
    detailIdx = (detailIdx - 1 + detailMedia.length) % detailMedia.length;
    renderDetailMedia();
  });
  detailNext?.addEventListener("click", () => {
    if (detailMedia.length <= 1) return;
    detailIdx = (detailIdx + 1) % detailMedia.length;
    renderDetailMedia();
  });
  detailOptBcv?.addEventListener("click", () => { detailOption = "bcv"; updateDetailPrices(); });
  detailOptUsdt?.addEventListener("click", () => { detailOption = "usdt"; updateDetailPrices(); });
  detailAddCart?.addEventListener("click", () => {
    if (!detailProduct) return;
    const qty = cart.get(detailProduct.id) || 0;
    if (qty >= detailProduct.stock) {
      setMessage("No hay más unidades disponibles para agregar.", "error");
      return;
    }
    cart.set(detailProduct.id, qty + 1);
    renderCart();
    setMessage(`${detailProduct.name} agregado al pedido.`, "success");
    closeDetailModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && detailModal && !detailModal.hidden) closeDetailModal();
  });

  function renderProducts() {
    productContainer.replaceChildren();
    if (!products.length) {
      productContainer.textContent = "No hay productos disponibles en este momento.";
      return;
    }

    const q = (storeSearch?.value || "").trim().toLowerCase();
    const onlyFavs = Boolean(storeOnlyFavorites?.checked);
    const onlyStock = storeOnlyInStock ? Boolean(storeOnlyInStock.checked) : true;
    const catFilter = storeCategoryFilter?.value || "";
    const minP = storePriceMin?.value.trim() ? Number(storePriceMin.value) : null;
    const maxP = storePriceMax?.value.trim() ? Number(storePriceMax.value) : null;
    const sortMode = storeSortFilter?.value || "name_asc";

    const filtered = products.filter((p) => {
      if (onlyFavs && !favorites.has(p.id)) return false;
      if (onlyStock && Number(p.stock || 0) <= 0) return false;
      const priceUsd = Number(p.price || 0);
      if (minP !== null && Number.isFinite(minP) && priceUsd < minP) return false;
      if (maxP !== null && Number.isFinite(maxP) && priceUsd > maxP) return false;
      if (catFilter) {
        if (catFilter.startsWith("custom:")) {
          const exp = catFilter.slice(7).toLowerCase();
          if (p.category !== "other" || String(p.category_other || "").trim().toLowerCase() !== exp) return false;
        } else if (p.category !== catFilter) return false;
      }
      if (q) {
        const hay = `${p.name || ""} ${p.description || ""} ${getCategoryName(p)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === "price_asc") filtered.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    else if (sortMode === "price_desc") filtered.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    else if (sortMode === "stock_desc") filtered.sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0));
    else filtered.sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));

    if (!filtered.length) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "store-empty-state";
      emptyBox.textContent = "No hay productos que coincidan con los filtros seleccionados.";
      productContainer.append(emptyBox);
      renderCart();
      return;
    }

    for (const product of filtered) {
      const card = document.createElement("article");
      card.className = "shop-product";
      const mediaList = getProductMedia(product);
      const firstPhoto = mediaList.find((u) => !isVideoUrl(u));

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "shop-product-media";
      if (firstPhoto) {
        const image = document.createElement("img");
        image.src = firstPhoto;
        image.alt = product.name;
        image.loading = "lazy";
        mediaWrap.append(image);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "shop-product-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        const logoImg = document.createElement("img");
        logoImg.src = "assets/cctvcomshop-logo.png";
        logoImg.alt = "";
        logoImg.loading = "lazy";
        placeholder.append(logoImg);
        mediaWrap.append(placeholder);
      }

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      const isFav = favorites.has(product.id);
      favBtn.className = `store-fav-btn${isFav ? " is-active" : ""}`;
      favBtn.textContent = isFav ? "♥" : "♡";
      favBtn.setAttribute("aria-label", isFav ? "Quitar de favoritos" : "Guardar en favoritos");
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (favorites.has(product.id)) favorites.delete(product.id);
        else favorites.add(product.id);
        saveFavorites();
        renderProducts();
      });
      mediaWrap.append(favBtn);

      if (mediaList.length > 1) {
        const badge = document.createElement("span");
        badge.className = "store-media-count";
        badge.textContent = `${mediaList.length} archivos`;
        mediaWrap.append(badge);
      }
      mediaWrap.addEventListener("click", () => openDetailModal(product));
      card.append(mediaWrap);

      const catTag = document.createElement("span");
      catTag.className = "store-cat-pill";
      catTag.textContent = getCategoryName(product);

      const title = document.createElement("h3");
      title.textContent = product.name;
      title.style.cursor = "pointer";
      title.addEventListener("click", () => openDetailModal(product));

      const description = document.createElement("p");
      description.textContent = product.description || "";

      // Dual price: 100% Bolívares primary + Oferta en divisa (USDT)
      const priceUsd = Number(product.price || 0);
      const priceBlock = document.createElement("div");
      priceBlock.className = "store-price-dual";

      const bcvCol = document.createElement("div");
      bcvCol.className = "store-price-col";
      const bcvLbl = document.createElement("span");
      bcvLbl.textContent = "PRECIO (BS BCV)";
      const bcvStrong = document.createElement("strong");
      bcvStrong.textContent = usdRate ? formatBs(priceUsd * usdRate) : formatPrice(priceUsd);
      const bcvRef = document.createElement("small");
      bcvRef.textContent = usdRate ? `Ref. ${formatPrice(priceUsd)}` : "Consultando Bs…";
      bcvCol.append(bcvLbl, bcvStrong, bcvRef);

      const usdtCol = document.createElement("div");
      usdtCol.className = "store-price-col is-promo";
      const usdtLbl = document.createElement("span");
      usdtLbl.textContent = "OFERTA EN DIVISA";
      const usdtStrong = document.createElement("strong");
      usdtStrong.textContent = usdRate && usdtRate ? formatUsdt(priceUsd * (usdRate / usdtRate)) : formatPrice(priceUsd);
      usdtCol.append(usdtLbl, usdtStrong);

      priceBlock.append(bcvCol, usdtCol);

      const stock = document.createElement("small");
      stock.className = `store-stock-tag${product.stock > 0 ? "" : " is-out"}`;
      stock.textContent = product.stock > 0 ? `${product.stock} disponible(s)` : "Agotado";

      const quantityLabel = document.createElement("label");
      quantityLabel.className = "shop-product-quantity";
      quantityLabel.textContent = "Cantidad";
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.min = "1";
      quantityInput.max = String(Math.max(1, product.stock));
      quantityInput.step = "1";
      quantityInput.value = "1";
      quantityInput.inputMode = "numeric";
      quantityInput.setAttribute("aria-label", `Cantidad de ${product.name}`);
      quantityLabel.append(quantityInput);

      const actions = document.createElement("div");
      actions.className = "shop-product-actions";

      const detailBtn = document.createElement("button");
      detailBtn.type = "button";
      detailBtn.className = "button button-primary";
      detailBtn.textContent = mediaList.length > 1 ? `Ver descripción y galería (${mediaList.length})` : "Ver descripción";
      detailBtn.addEventListener("click", () => openDetailModal(product));

      const button = document.createElement("button");
      button.type = "button";
      button.className = "button button-dark";
      button.textContent = "Agregar al pedido";
      button.disabled = product.stock < 1;
      button.addEventListener("click", () => {
        const quantity = cart.get(product.id) || 0;
        if (quantity >= product.stock) {
          setMessage("No hay más unidades disponibles para agregar.", "error");
          return;
        }
        cart.set(product.id, quantity + 1);
        renderCart();
        setMessage(`${product.name} agregado al pedido.`, "success");
      });

      const whatsappButton = document.createElement("a");
      whatsappButton.className = "button button-whatsapp";
      whatsappButton.target = "_blank";
      whatsappButton.rel = "noopener noreferrer";
      whatsappButton.textContent = "Comprar por WhatsApp";
      const updateWhatsappLink = () => {
        const quantity = Number(quantityInput.value);
        const url = getWhatsappUrl(product, quantity, "bcv");
        whatsappButton.href = url || "#";
        whatsappButton.setAttribute("aria-disabled", String(!url));
      };
      quantityInput.addEventListener("input", updateWhatsappLink);
      whatsappButton.addEventListener("click", (event) => {
        if (whatsappButton.getAttribute("aria-disabled") === "true") event.preventDefault();
      });
      updateWhatsappLink();

      actions.append(detailBtn, whatsappButton, button);
      card.append(catTag, title, description, priceBlock, stock, quantityLabel, actions);
      productContainer.append(card);
    }
    renderCart();
  }

  [storeSearch, storeOnlyFavorites, storeOnlyInStock, storeCategoryFilter, storeSortFilter, storePriceMin, storePriceMax].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderProducts);
    el.addEventListener("change", renderProducts);
  });
  storeClearFilters?.addEventListener("click", () => {
    if (storeSearch) storeSearch.value = "";
    if (storeOnlyFavorites) storeOnlyFavorites.checked = false;
    if (storeOnlyInStock) storeOnlyInStock.checked = true;
    if (storeCategoryFilter) storeCategoryFilter.value = "";
    if (storeSortFilter) storeSortFilter.value = "name_asc";
    if (storePriceMin) storePriceMin.value = "";
    if (storePriceMax) storePriceMax.value = "";
    renderProducts();
  });

  async function loadProducts() {
    let res = await supabaseClient.from("products_catalog")
      .select("id, name, description, price, stock, category, category_other, image_url, gallery_urls")
      .order("name");
    if (res.error && /gallery_urls|category_other|column|PGRST204/i.test(res.error.message)) {
      res = await supabaseClient.from("products_catalog")
        .select("id, name, description, price, stock, category, image_url")
        .order("name");
    }
    if (res.error) throw new Error(`No se pudo cargar el catálogo: ${res.error.message}`);
    products = res.data || [];
    window.CCTVSHOP_CATALOG_CACHE = products;
    for (const productId of cart.keys()) {
      if (!products.some((product) => product.id === productId)) cart.delete(productId);
    }
    syncCategoryFilter();
    renderProducts();
  }

  async function loadProfile(user) {
    const { data, error } = await supabaseClient.from("profiles")
      .select("full_name, phone, address, cedula, rif")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw new Error(`No se pudo cargar tu perfil: ${error.message}`);
    profile = data;
    if (!profile) return;
    document.getElementById("buyerName").value = profile.full_name || user.user_metadata?.full_name || user.user_metadata?.name || "";
    document.getElementById("buyerPhone").value = profile.phone || "";
    document.getElementById("buyerAddress").value = profile.address || "";
    document.getElementById("buyerCedula").value = profile.cedula || "";
    document.getElementById("buyerRif").value = profile.rif || "";
  }

  async function setSession(user) {
    currentUser = user;
    if (!user) {
      checkoutForm.reset();
      profile = null;
    }
    const roleLabel = window.CCTVSHOP_CURRENT_ROLE;
    document.getElementById("accountStatus").textContent = user
      ? `Sesión iniciada: ${user.email || "cuenta de usuario"}${roleLabel ? ` · Rol: ${roleLabel}` : ""}.`
      : "Inicia sesión o crea una cuenta para continuar con la compra.";
    accountForm.hidden = Boolean(user);
    document.querySelector(".oauth-actions").hidden = Boolean(user);
    signOutButton.hidden = !user;
    checkoutForm.hidden = !user || window.CCTVSHOP_CURRENT_ROLE === "employee";
    if (user) {
      await loadProfile(user);
    }
    renderCart();
  }

  window.addEventListener("cctvshop:role", (event) => {
    if (currentUser && event.detail.role) {
      document.getElementById("accountStatus").textContent =
        `Sesión iniciada: ${currentUser.email || "cuenta de usuario"} · Rol: ${event.detail.role}.`;
    }
  });

  function safeFileName(file) {
    const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    return `${crypto.randomUUID()}.${extension}`;
  }

  async function uploadFile(bucket, userId, file) {
    const path = `${userId}/${safeFileName(file)}`;
    const { error } = await supabaseClient.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false
    });
    if (error) throw new Error(`No se pudo subir el archivo: ${error.message}`);
    return path;
  }

  async function removeUpload(bucket, path) {
    const { error } = await supabaseClient.storage.from(bucket).remove([path]);
    return error;
  }

  checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) {
      setMessage("Inicia sesión para enviar el pedido.", "error");
      return;
    }
    if (!cart.size) {
      setMessage("Agrega al menos un producto antes de continuar.", "error");
      return;
    }

    const formData = new FormData(checkoutForm);
    const proof = formData.get("proof");
    const documentFile = formData.get("document");
    if (!(proof instanceof File) || !proof.size || !proofTypes.has(proof.type) || proof.size > maxProofBytes) {
      setMessage("Adjunta un comprobante JPG, PNG o WebP de máximo 5 MB.", "error");
      return;
    }
    if (documentFile instanceof File && documentFile.size
      && (!documentTypes.has(documentFile.type) || documentFile.size > maxDocumentBytes)) {
      setMessage("El documento debe ser PDF, JPG, PNG o WebP y no superar 10 MB.", "error");
      return;
    }

    submitOrderButton.disabled = true;
    let proofPath = null;
    let documentPath = null;
    let profileSaved = false;
    let orderSubmitted = false;
    let orderId = null;
    try {
      const fullName = String(formData.get("full_name")).trim();
      const phone = String(formData.get("phone")).trim();
      const address = String(formData.get("address")).trim();
      const cedula = String(formData.get("cedula")).trim();
      const rif = String(formData.get("rif")).trim();
      if (documentFile instanceof File && documentFile.size) {
        documentPath = await uploadFile("customer-documents", currentUser.id, documentFile);
      }

      const profileUpdate = {
        full_name: fullName,
        phone,
        address,
        cedula: cedula || null,
        rif: rif || null
      };
      if (documentPath) profileUpdate.documentation_path = documentPath;
      const { error: profileError } = await supabaseClient.from("profiles")
        .update(profileUpdate).eq("user_id", currentUser.id);
      if (profileError) throw new Error(`No se pudo guardar tu perfil: ${profileError.message}`);
      profileSaved = true;

      proofPath = await uploadFile("payment-proofs", currentUser.id, proof);
      const total = [...cart].reduce((sum, [productId, quantity]) => {
        const product = products.find((item) => item.id === productId);
        return sum + (product ? Number(product.price) * quantity : 0);
      }, 0);
      const { data, error: orderError } = await supabaseClient.rpc("submit_payment_order", {
        customer_name: fullName,
        customer_contact: phone,
        delivery_address: address,
        bank_name: String(formData.get("bank_name")).trim(),
        bank_reference: String(formData.get("bank_reference")).trim(),
        payment_date: String(formData.get("payment_date")),
        paid_amount: Math.round(total * 100) / 100,
        proof_path: proofPath,
        items: [...cart].map(([product_id, quantity]) => ({ product_id, quantity }))
      });
      if (orderError) throw new Error(`No se pudo enviar el pedido: ${orderError.message}`);

      orderId = data;
      orderSubmitted = true;
      Promise.resolve(liveChannel?.send({ type: "broadcast", event: "sync", payload: { scope: "orders", ts: Date.now() } })).catch(() => {});
      cart.clear();
      document.getElementById("paymentBank").value = "";
      document.getElementById("paymentReference").value = "";
      document.getElementById("paymentDate").value = "";
      document.getElementById("paymentProof").value = "";
      document.getElementById("customerDocument").value = "";
      setMessage(`Pedido ${orderId} enviado. El pago quedó pendiente de validación por el administrador.`, "success");
    } catch (error) {
      const cleanupErrors = [];
      if (proofPath && !orderSubmitted) {
        const cleanupError = await removeUpload("payment-proofs", proofPath);
        if (cleanupError) cleanupErrors.push(cleanupError.message);
      }
      if (documentPath && !profileSaved) {
        const cleanupError = await removeUpload("customer-documents", documentPath);
        if (cleanupError) cleanupErrors.push(cleanupError.message);
      }
      const result = orderSubmitted
        ? `Pedido ${orderId} enviado, pero hubo un problema al actualizar la página: ${error.message}`
        : error.message;
      setMessage(`${result}${cleanupErrors.length ? ` No se pudieron limpiar archivos temporales: ${cleanupErrors.join(", ")}` : ""}`, "error");
    } finally {
      submitOrderButton.disabled = false;
      renderCart();
    }
  });

  if (!config || !window.CCTVSHOP_SUPABASE_CLIENT) {
    setMessage("No se pudo configurar Supabase para la tienda. Comprueba la URL y la clave pública.", "error");
    return;
  }
  renderPaymentInstructions();
  supabaseClient = window.CCTVSHOP_SUPABASE_CLIENT;
  let liveChannel = null;
  try {
    liveChannel = supabaseClient
      .channel("cctvcomshop-live")
      .on("broadcast", { event: "sync" }, ({ payload }) => {
        if (payload?.scope === "catalog" || payload?.scope === "all") {
          loadProducts().catch(() => {});
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
        loadProducts().catch(() => {});
      })
      .subscribe();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) loadProducts().catch(() => {});
    });
  } catch {}
  refreshRates();
  window.setInterval(() => { if (!document.hidden) refreshRates(); }, 60000);
  loadProducts().catch((error) => setMessage(error.message, "error"));
  supabaseClient.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      return setSession(data.session?.user || null);
    })
    .catch((error) => setMessage(`No se pudo comprobar la sesión: ${error.message}`, "error"));
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    setSession(session?.user || null).catch((error) => setMessage(error.message, "error"));
  });
})();
