(() => {
  const config = window.CCTVSHOP_SUPABASE_CONFIG;
  const loginPanel = document.getElementById("loginPanel");
  const loginForm = document.getElementById("loginForm");
  const loginButton = document.getElementById("loginButton");
  const loginMessage = document.getElementById("loginMessage");
  const dashboard = document.getElementById("dashboard");
  const dashboardMessage = document.getElementById("dashboardMessage");
  const logoutButton = document.getElementById("logoutButton");
  const productForm = document.getElementById("productForm");
  const formTitle = document.getElementById("formTitle");
  const saveProductButton = document.getElementById("saveProductButton");
  const cancelEditButton = document.getElementById("cancelEditButton");
  const addProductButton = document.getElementById("addProductButton");
  const productEditorDrawer = document.getElementById("productEditorDrawer");
  const productEditorBackdrop = document.getElementById("productEditorBackdrop");
  const productEditorClose = document.getElementById("productEditorClose");
  const productsGrid = document.getElementById("productsGrid");
  const catalogSearch = document.getElementById("catalogSearch");
  const catalogCategoryFilter = document.getElementById("catalogCategoryFilter");
  const catalogOnlyFavorites = document.getElementById("catalogOnlyFavorites");
  const catalogOnlyInStock = document.getElementById("catalogOnlyInStock");
  const catalogSortFilter = document.getElementById("catalogSortFilter");
  const catalogPriceMin = document.getElementById("catalogPriceMin");
  const catalogPriceMax = document.getElementById("catalogPriceMax");
  const clearCatalogFiltersButton = document.getElementById("clearCatalogFiltersButton");
  const favoritesStorageKey = "cctvshop_favorites_v1";
  let favoriteProductIds = new Set();
  try {
    const savedFavs = JSON.parse(localStorage.getItem(favoritesStorageKey) || "[]");
    if (Array.isArray(savedFavs)) favoriteProductIds = new Set(savedFavs.filter(Boolean));
  } catch { /* ignore */ }
  const addCategoryButton = document.getElementById("addCategoryButton");
  const editRatesButton = document.getElementById("editRatesButton");
  const rateUsdCardValue = document.getElementById("rateUsdCardValue");
  const rateUsdCardMeta = document.getElementById("rateUsdCardMeta");
  const rateEurCardValue = document.getElementById("rateEurCardValue");
  const rateEurCardMeta = document.getElementById("rateEurCardMeta");
  const rateUsdtCardValue = document.getElementById("rateUsdtCardValue");
  const rateUsdtCardMeta = document.getElementById("rateUsdtCardMeta");
  const ratesEditorBackdrop = document.getElementById("ratesEditorBackdrop");
  const ratesEditorModal = document.getElementById("ratesEditorModal");
  const ratesEditorClose = document.getElementById("ratesEditorClose");
  const ratesEditorForm = document.getElementById("ratesEditorForm");
  const manualRateUsd = document.getElementById("manualRateUsd");
  const manualRateEur = document.getElementById("manualRateEur");
  const manualRateUsdt = document.getElementById("manualRateUsdt");
  const clearManualRatesButton = document.getElementById("clearManualRatesButton");
  const editorConversionPreview = document.getElementById("editorConversionPreview");
  const addClientButton = document.getElementById("addClientButton");
  const clientEditorBackdrop = document.getElementById("clientEditorBackdrop");
  const clientEditorModal = document.getElementById("clientEditorModal");
  const clientEditorClose = document.getElementById("clientEditorClose");
  const clientEditorTitle = document.getElementById("clientEditorTitle");
  const clientEditorForm = document.getElementById("clientEditorForm");
  const clientNameInput = document.getElementById("clientNameInput");
  const clientPhoneInput = document.getElementById("clientPhoneInput");
  const clientIdDocInput = document.getElementById("clientIdDocInput");
  const clientEmailInput = document.getElementById("clientEmailInput");
  const clientAddressInput = document.getElementById("clientAddressInput");
  const clientNotesInput = document.getElementById("clientNotesInput");
  const refreshUsersButton = document.getElementById("refreshUsersButton");
  const usersMessage = document.getElementById("usersMessage");
  const usersTotalCount = document.getElementById("usersTotalCount");
  const usersAdminCount = document.getElementById("usersAdminCount");
  const usersEmployeeCount = document.getElementById("usersEmployeeCount");
  const usersCustomerCount = document.getElementById("usersCustomerCount");
  const usersEmpty = document.getElementById("usersEmpty");
  const usersTable = document.getElementById("usersTable");
  const manualClientsStorageKey = "cctvshop_clients_v1";
  let manualClients = [];
  let editingClientId = null;
  let currentUserId = null;
  let userProfiles = [];
  try {
    const savedClients = JSON.parse(localStorage.getItem(manualClientsStorageKey) || "[]");
    if (Array.isArray(savedClients)) manualClients = savedClients;
  } catch { /* ignore */ }
  const emptyState = document.getElementById("emptyState");
  const galleryInput = document.getElementById("productGalleryImages");
  const galleryPreviewList = document.getElementById("galleryPreviewList");
  const historyPeriodLabel = document.getElementById("historyPeriodLabel");
  const historySaleCount = document.getElementById("historySaleCount");
  const historyUnitsSold = document.getElementById("historyUnitsSold");
  const historyRevenue = document.getElementById("historyRevenue");
  const historyProfit = document.getElementById("historyProfit");
  const historyEmptyState = document.getElementById("historyEmptyState");
  const historySalesTable = document.getElementById("historySalesTable");
  const historyTableWrap = historySalesTable?.closest(".table-wrap");
  const historySearch = document.getElementById("historySearch");
  const historyStatusFilter = document.getElementById("historyStatusFilter");
  const historyChannelFilter = document.getElementById("historyChannelFilter");
  const exportHistoryCsvButton = document.getElementById("exportHistoryCsvButton");
  const newSaleFromHistoryButton = document.getElementById("newSaleFromHistoryButton");
  const saleInvoiceBackdrop = document.getElementById("saleInvoiceBackdrop");
  const saleInvoiceModal = document.getElementById("saleInvoiceModal");
  const saleInvoiceClose = document.getElementById("saleInvoiceClose");
  const invoiceRefCode = document.getElementById("invoiceRefCode");
  const invoiceDate = document.getElementById("invoiceDate");
  const invoiceChannel = document.getElementById("invoiceChannel");
  const invoicePaymentMeta = document.getElementById("invoicePaymentMeta");
  const invoiceStatusBadge = document.getElementById("invoiceStatusBadge");
  const invoiceBuyerName = document.getElementById("invoiceBuyerName");
  const invoiceBuyerContact = document.getElementById("invoiceBuyerContact");
  const invoiceItemsBody = document.getElementById("invoiceItemsBody");
  const invoiceGrandTotal = document.getElementById("invoiceGrandTotal");
  const invoiceProfit = document.getElementById("invoiceProfit");
  const invoiceNotesWrap = document.getElementById("invoiceNotesWrap");
  const invoiceNotes = document.getElementById("invoiceNotes");
  const invoicePrintButton = document.getElementById("invoicePrintButton");
  const invoiceWhatsappLink = document.getElementById("invoiceWhatsappLink");
  const invoiceReturnButton = document.getElementById("invoiceReturnButton");
  const productDetailBackdrop = document.getElementById("productDetailBackdrop");
  const productDetailModal = document.getElementById("productDetailModal");
  const productDetailClose = document.getElementById("productDetailClose");
  const detailPrevImage = document.getElementById("detailPrevImage");
  const detailNextImage = document.getElementById("detailNextImage");
  const detailMainImage = document.getElementById("detailMainImage");
  const detailMainVideo = document.getElementById("detailMainVideo");
  const detailMediaPlaceholder = document.getElementById("detailMediaPlaceholder");
  const detailThumbs = document.getElementById("detailThumbs");
  const detailThumbsEmpty = document.getElementById("detailThumbsEmpty");
  const detailCategory = document.getElementById("detailCategory");
  const detailProductTitle = document.getElementById("detailProductTitle");
  const detailOptionBcv = document.getElementById("detailOptionBcv");
  const detailOptionUsdt = document.getElementById("detailOptionUsdt");
  const detailProductPrice = document.getElementById("detailProductPrice");
  const detailPromoPrice = document.getElementById("detailPromoPrice");
  let selectedPurchaseOption = "bcv";
  const detailStockBadge = document.getElementById("detailStockBadge");
  const detailProductDescription = document.getElementById("detailProductDescription");
  const detailBuyWhatsapp = document.getElementById("detailBuyWhatsapp");
  const detailEditProduct = document.getElementById("detailEditProduct");
  const productCount = document.getElementById("productCount");
  const inventoryTotalUsd = document.getElementById("inventoryTotalUsd");
  const inventoryMarginUsd = document.getElementById("inventoryMarginUsd");
  const heroProductCount = document.getElementById("heroProductCount");
  const heroInventoryCost = document.getElementById("heroInventoryCost");
  const heroInventoryMargin = document.getElementById("heroInventoryMargin");
  const refreshButton = document.getElementById("refreshButton");
  const refreshRateButton = document.getElementById("refreshRateButton");
  const rateStatus = document.getElementById("rateStatus");
  const rateStatusDetail = document.getElementById("rateStatusDetail");
  const rateValue = document.getElementById("rateValue");
  const topWalletUsd = document.getElementById("topWalletUsd");
  const topWalletBs = document.getElementById("topWalletBs");
  const logoutButtonMobile = document.getElementById("logoutButtonMobile");
  const adminLayout = document.getElementById("dashboard");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const pluginsQuickOpen = document.getElementById("pluginsQuickOpen");
  const pluginsDrawer = document.getElementById("pluginsDrawer");
  const pluginsBackdrop = document.getElementById("pluginsBackdrop");
  const pluginsDrawerClose = document.getElementById("pluginsDrawerClose");
  const dateFrom = document.getElementById("dateFrom");
  const dateTo = document.getElementById("dateTo");
  const currencyMode = document.getElementById("currencyMode");
  const categorySelect = document.getElementById("productCategory");
  const otherCategoryField = document.getElementById("otherCategoryField");
  const otherCategoryInput = document.getElementById("productCategoryOther");
  const imageInput = document.getElementById("productImage");
  const imagePreview = document.getElementById("imagePreview");
  const imagePreviewImg = document.getElementById("imagePreviewImg");
  const imagePreviewText = document.getElementById("imagePreviewText");
  const removeImageLabel = document.getElementById("removeImageLabel");
  const removeImageInput = document.getElementById("removeProductImage");
  const postSaleToggle = document.getElementById("postSaleToggle");
  const postSaleDrawer = document.getElementById("postSaleDrawer");
  const postSaleBackdrop = document.getElementById("postSaleBackdrop");
  const postSaleClose = document.getElementById("postSaleClose");
  const postSaleMessage = document.getElementById("postSaleMessage");
  const saleForm = document.getElementById("saleForm");
  const saleProduct = document.getElementById("saleProduct");
  const saveSaleButton = document.getElementById("saveSaleButton");
  const salesList = document.getElementById("salesList");
  const salesEmpty = document.getElementById("salesEmpty");
  const ordersPanel = document.getElementById("ordersPanel");
  const ordersMessage = document.getElementById("ordersMessage");
  const ordersList = document.getElementById("ordersList");
  const ordersEmpty = document.getElementById("ordersEmpty");
  const refreshOrdersButton = document.getElementById("refreshOrdersButton");
  const ordersInventoryTable = document.getElementById("ordersInventoryTable");
  const ordersInventoryEmpty = document.getElementById("ordersInventoryEmpty");
  const ordersInventoryAddButton = document.getElementById("ordersInventoryAddButton");
  const imageBucket = "product-images";
  const maxImageBytes = 5 * 1024 * 1024;
  const bcvRateUrl = "https://ve.dolarapi.com/v1/dolares";
  const bcvEurRateUrl = "https://ve.dolarapi.com/v1/euros/oficial";
  const binanceP2pRateUrl = "https://criptoya.com/api/binancep2p/usdt/ves/1";
  const bcvOfficialUrl = "https://www.bcv.org.ve/";
  const manualRatesStorageKey = "cctvshop_manual_rates_v1";
  const customCategoriesStorageKey = "cctvshop_custom_categories_v1";
  const categoryLabels = {
    resale: "Productos para reventa",
    professional_services: "Servicios profesionales",
    security: "Seguridad CCTV",
    ecommerce_mentoring: "Mentoría de e-commerce",
    other: "Otra"
  };

  let supabaseClient;
  let liveSyncChannel = null;
  let employeeCommissionPct = 10;
  let supportsSkuColumns = true;
  function broadcastLiveSync(scope = "all") {
    try {
      Promise.resolve(liveSyncChannel?.send({ type: "broadcast", event: "sync", payload: { scope, ts: Date.now() } })).catch(() => {});
    } catch {}
  }
  function broadcastNewProduct(name, price) {
    try {
      Promise.resolve(liveSyncChannel?.send({
        type: "broadcast",
        event: "new_product",
        payload: { name, price, ts: Date.now() }
      })).catch(() => {});
    } catch {}
  }
  function showNewProductBanner(payload) {
    const banner = document.getElementById("newProductBanner");
    const title = document.getElementById("newProductBannerTitle");
    const text = document.getElementById("newProductBannerText");
    if (!banner || !payload?.name) return;
    if (title) title.textContent = `🆕 ¡Llegó producto nuevo! ${payload.name}`;
    if (text) text.textContent = payload.price ? `Ya disponible en Megabodega · Ref. ${formatUsd(Number(payload.price))}` : "Ya disponible en Megabodega.";
    banner.hidden = false;
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Nuevo producto en CCTVComShop", {
          body: `${payload.name}${payload.price ? ` — Ref. ${formatUsd(Number(payload.price))}` : ""}`,
          icon: "assets/cctvcomshop-logo.png"
        });
      }
    } catch {}
  }
  let editingProductId = null;
  let products = [];
  let objectUrl = null;
  let bcvRate = null;
  let eurRate = null;
  let usdtRate = null;
  let manualRates = { usd: null, eur: null, usdt: null };
  let bcvUpdatedAt = null;
  let bcvRefreshTimer = null;
  let usdtRefreshTimer = null;
  let usdtSourceLabel = "Binance P2P";
  let usdtUpdatedAt = null;
  let bcvLastRefreshDate = null;
  let sales = [];
  let orders = [];
  let customCategories = [];
  let lastCurrencyMode = "USD";

  try {
    const savedRates = JSON.parse(localStorage.getItem(manualRatesStorageKey) || "null");
    if (savedRates && typeof savedRates === "object") {
      manualRates = {
        usd: Number(savedRates.usd) > 0 ? Number(savedRates.usd) : null,
        eur: Number(savedRates.eur) > 0 ? Number(savedRates.eur) : null,
        usdt: Number(savedRates.usdt) > 0 ? Number(savedRates.usdt) : null
      };
    }
  } catch { /* ignore */ }
  try {
    const savedCats = JSON.parse(localStorage.getItem(customCategoriesStorageKey) || "[]");
    if (Array.isArray(savedCats)) customCategories = savedCats.filter((c) => typeof c === "string" && c.trim());
  } catch { /* ignore */ }

  function getActiveUsdRate() { return manualRates.usd || bcvRate || null; }
  function getActiveEurRate() { return manualRates.eur || eurRate || null; }
  function getActiveUsdtRate() { return manualRates.usdt || usdtRate || null; }

  function formatEur(value) {
    return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(value);
  }
  function formatUsdt(value) {
    return `${formatAmount(value)} USDT`;
  }

  function convertToUsd(amount, mode) {
    const usdR = getActiveUsdRate();
    const eurR = getActiveEurRate();
    const usdtR = getActiveUsdtRate();
    if (mode === "USD") return amount;
    if (mode === "VES") return usdR ? amount / usdR : null;
    if (mode === "EUR") return usdR && eurR ? amount * (eurR / usdR) : null;
    if (mode === "USDT") return usdR && usdtR ? amount * (usdtR / usdR) : null;
    return amount;
  }

  function convertFromUsd(usdAmount, mode) {
    const usdR = getActiveUsdRate();
    const eurR = getActiveEurRate();
    const usdtR = getActiveUsdtRate();
    if (mode === "USD") return usdAmount;
    if (mode === "VES") return usdR ? usdAmount * usdR : null;
    if (mode === "EUR") return usdR && eurR ? usdAmount * (usdR / eurR) : null;
    if (mode === "USDT") return usdR && usdtR ? usdAmount * (usdR / usdtR) : null;
    return usdAmount;
  }

  function renderRateCards() {
    const usdR = getActiveUsdRate();
    const eurR = getActiveEurRate();
    const usdtR = getActiveUsdtRate();
    if (rateUsdCardValue) rateUsdCardValue.textContent = usdR ? formatBs(usdR) : "No disponible";
    if (rateUsdCardMeta) rateUsdCardMeta.textContent = manualRates.usd ? "Tasa manual" : "Oficial BCV";
    if (rateEurCardValue) rateEurCardValue.textContent = eurR ? formatBs(eurR) : "No disponible";
    if (rateEurCardMeta) rateEurCardMeta.textContent = manualRates.eur ? "Tasa manual" : "Oficial BCV";
    if (rateUsdtCardValue) rateUsdtCardValue.textContent = usdtR ? formatBs(usdtR) : "No disponible";
    if (rateUsdtCardMeta) {
      if (manualRates.usdt) {
        rateUsdtCardMeta.textContent = "Tasa manual";
      } else if (usdtUpdatedAt) {
        const hhmm = new Intl.DateTimeFormat("es-VE", { hour: "2-digit", minute: "2-digit", timeZone: "America/Caracas" }).format(usdtUpdatedAt);
        rateUsdtCardMeta.textContent = `${usdtSourceLabel} · ${hhmm} (auto 60s)`;
      } else {
        rateUsdtCardMeta.textContent = `${usdtSourceLabel} · auto 60s`;
      }
    }
    if (rateValue) rateValue.textContent = usdR ? `Bs ${formatAmount(usdR)}` : "No disponible";
  }

  function getAllCustomCategories() {
    const set = new Map();
    for (const name of customCategories) {
      const clean = name.trim();
      if (clean) set.set(clean.toLocaleLowerCase("es"), clean);
    }
    for (const product of products) {
      if (product.category === "other" && product.category_other && product.category_other.trim()) {
        const clean = product.category_other.trim();
        set.set(clean.toLocaleLowerCase("es"), clean);
      }
    }
    return [...set.values()].sort((a, b) => a.localeCompare(b, "es"));
  }

  function syncCategorySelects() {
    const customList = getAllCustomCategories();
    if (catalogCategoryFilter) {
      const prev = catalogCategoryFilter.value;
      catalogCategoryFilter.replaceChildren();
      const allOpt = document.createElement("option");
      allOpt.value = "";
      allOpt.textContent = "Todas las categorías";
      catalogCategoryFilter.append(allOpt);
      for (const [val, label] of Object.entries(categoryLabels)) {
        if (val === "other") continue;
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = label;
        catalogCategoryFilter.append(opt);
      }
      for (const customName of customList) {
        const opt = document.createElement("option");
        opt.value = `custom:${customName}`;
        opt.textContent = customName;
        catalogCategoryFilter.append(opt);
      }
      const otherOpt = document.createElement("option");
      otherOpt.value = "other";
      otherOpt.textContent = "Otra";
      catalogCategoryFilter.append(otherOpt);
      if ([...catalogCategoryFilter.options].some((o) => o.value === prev)) {
        catalogCategoryFilter.value = prev;
      }
    }

    if (categorySelect) {
      const prev = categorySelect.value;
      categorySelect.replaceChildren();
      for (const [val, label] of Object.entries(categoryLabels)) {
        if (val === "other") continue;
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = label;
        categorySelect.append(opt);
      }
      for (const customName of customList) {
        const opt = document.createElement("option");
        opt.value = `custom:${customName}`;
        opt.textContent = customName;
        categorySelect.append(opt);
      }
      const otherOpt = document.createElement("option");
      otherOpt.value = "other";
      otherOpt.textContent = "Otra";
      categorySelect.append(otherOpt);
      if ([...categorySelect.options].some((o) => o.value === prev)) {
        categorySelect.value = prev;
      }
    }
  }

  function updateEditorConversionPreview() {
    if (!editorConversionPreview) return;
    const costInput = document.getElementById("productCost");
    const priceInput = document.getElementById("productPrice");
    const enteredPrice = Number(priceInput?.value);
    const enteredCost = Number(costInput?.value);
    const mode = currencyMode?.value || "USD";
    const usdPrice = Number.isFinite(enteredPrice) && enteredPrice > 0 ? convertToUsd(enteredPrice, mode) : null;
    const usdCost = Number.isFinite(enteredCost) && enteredCost >= 0 ? convertToUsd(enteredCost, mode) : null;
    if (usdPrice === null || !Number.isFinite(usdPrice)) {
      editorConversionPreview.textContent = "El precio debe ser igual o mayor al costo. Se guarda en USD y se convierte automáticamente a Bs, EUR y USDT.";
      return;
    }
    const usdR = getActiveUsdRate();
    const eurR = getActiveEurRate();
    const usdtR = getActiveUsdtRate();
    let stepText = "";
    if (mode === "USDT" && usdtR && usdR) {
      stepText = `${formatUsdt(enteredPrice)} → ${formatBs(enteredPrice * usdtR)} → ${formatUsd(usdPrice)} (BCV)`;
    } else if (mode === "EUR" && eurR && usdR) {
      stepText = `${formatEur(enteredPrice)} → ${formatBs(enteredPrice * eurR)} → ${formatUsd(usdPrice)} (BCV)`;
    } else if (usdR) {
      stepText = `${formatUsd(usdPrice)} → ${formatBs(usdPrice * usdR)} (BCV)`;
    } else {
      stepText = `Venta: ${formatUsd(usdPrice)}`;
    }
    const parts = [stepText];
    if (usdCost !== null && Number.isFinite(usdCost) && usdCost > 0) {
      parts.push(`Costo USD BCV: ${formatUsd(usdCost)} (ganancia ${formatUsd(usdPrice - usdCost)})`);
    }
    editorConversionPreview.textContent = parts.join(" · ");
    if (typeof updateMarketBenchmark === "function") updateMarketBenchmark();
  }

  // Market price benchmark (Mercado Libre VE / Facebook Marketplace + optional AI Edge Function)
  const BENCHMARK_STORAGE_KEY = "cctvshop_benchmarks_v1";
  const benchMlLink = document.getElementById("benchMlLink");
  const benchFbLink = document.getElementById("benchFbLink");
  const benchMlPrice = document.getElementById("benchMlPrice");
  const benchFbPrice = document.getElementById("benchFbPrice");
  const benchResult = document.getElementById("benchResult");
  const benchStatus = document.getElementById("benchStatus");
  const benchAiButton = document.getElementById("benchAiButton");
  const detailMarketLinks = document.getElementById("detailMarketLinks");
  const detailMlLink = document.getElementById("detailMlLink");
  const detailFbLink = document.getElementById("detailFbLink");
  let lastBenchProductKey = "";

  function normalizeBenchmarkKey(name) {
    return String(name || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function readBenchmarksStore() {
    try {
      const raw = localStorage.getItem(BENCHMARK_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveBenchmarkForProduct(name, mlVal, fbVal) {
    const key = normalizeBenchmarkKey(name);
    if (!key) return;
    try {
      const store = readBenchmarksStore();
      if (!mlVal && !fbVal) delete store[key];
      else store[key] = { ml: mlVal || "", fb: fbVal || "", updatedAt: new Date().toISOString() };
      localStorage.setItem(BENCHMARK_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors cleanly.
    }
  }

  function buildMercadoLibreUrl(name) {
    const clean = String(name || "").trim();
    if (!clean) return "https://listado.mercadolibre.com.ve/";
    return `https://listado.mercadolibre.com.ve/${encodeURIComponent(clean).replace(/%20/g, "-")}`;
  }

  function buildFacebookMarketplaceUrl(name) {
    const clean = String(name || "").trim();
    if (!clean) return "https://www.facebook.com/marketplace/";
    return `https://www.facebook.com/marketplace/search/?query=${encodeURIComponent(clean)}`;
  }

  function updateMarketBenchmark(persistInputs = false) {
    const nameVal = document.getElementById("productName")?.value || "";
    const key = normalizeBenchmarkKey(nameVal);
    if (benchMlLink) benchMlLink.href = buildMercadoLibreUrl(nameVal);
    if (benchFbLink) benchFbLink.href = buildFacebookMarketplaceUrl(nameVal);

    if (key !== lastBenchProductKey && !persistInputs) {
      lastBenchProductKey = key;
      const saved = key ? readBenchmarksStore()[key] : null;
      if (benchMlPrice) benchMlPrice.value = saved?.ml ?? "";
      if (benchFbPrice) benchFbPrice.value = saved?.fb ?? "";
    } else if (persistInputs && key) {
      lastBenchProductKey = key;
      saveBenchmarkForProduct(nameVal, benchMlPrice?.value, benchFbPrice?.value);
    }

    if (!benchResult) return;
    const refs = [Number(benchMlPrice?.value), Number(benchFbPrice?.value)].filter((n) => Number.isFinite(n) && n > 0);
    const mode = currencyMode?.value || "USD";
    const enteredPrice = Number(document.getElementById("productPrice")?.value);
    const enteredCost = Number(document.getElementById("productCost")?.value);
    const myPriceUsd = Number.isFinite(enteredPrice) && enteredPrice > 0 ? convertToUsd(enteredPrice, mode) : null;
    const myCostUsd = Number.isFinite(enteredCost) && enteredCost >= 0 ? convertToUsd(enteredCost, mode) : null;

    if (!refs.length || myPriceUsd === null || !Number.isFinite(myPriceUsd)) {
      benchResult.hidden = true;
      return;
    }
    const avgRef = refs.reduce((a, b) => a + b, 0) / refs.length;
    const diffUsd = myPriceUsd - avgRef;
    const diffPct = avgRef > 0 ? (diffUsd / avgRef) * 100 : 0;
    const sign = diffUsd > 0 ? "+" : "";
    let stateClass = "is-good";
    let label = "Competitivo";
    if (diffPct > 10) {
      stateClass = "is-high";
      label = "Por encima del mercado";
    } else if (diffPct > 0) {
      stateClass = "is-warn";
      label = "Ligeramente sobre el promedio";
    }

    let extra = "";
    if (myCostUsd !== null && Number.isFinite(myCostUsd) && myCostUsd > 0) {
      const marginAtMarket = avgRef - myCostUsd;
      if (marginAtMarket < 0) {
        extra = ` · Alerta: igualar ${formatUsd(avgRef)} dejaría pérdida (${formatUsd(marginAtMarket)}).`;
        stateClass = "is-high";
      } else {
        extra = ` · Igualando el promedio te queda ${formatUsd(marginAtMarket)} de margen.`;
      }
    }
    benchResult.className = `bench-result ${stateClass}`;
    benchResult.textContent = `${label}: promedio ref. ${formatUsd(avgRef)} · Tu precio ${formatUsd(myPriceUsd)} (${sign}${formatUsd(diffUsd)}, ${sign}${diffPct.toFixed(1)}%)${extra}`;
    benchResult.hidden = false;
  }

  document.getElementById("productName")?.addEventListener("input", () => updateMarketBenchmark(false));
  benchMlPrice?.addEventListener("input", () => updateMarketBenchmark(true));
  benchFbPrice?.addEventListener("input", () => updateMarketBenchmark(true));
  benchAiButton?.addEventListener("click", async () => {
    const endpoint = String(window.CCTVSHOP_PRICE_COMPARE_ENDPOINT || "").trim();
    const nameVal = document.getElementById("productName")?.value?.trim() || "";
    const descVal = document.getElementById("productDescription")?.value?.trim() || "";
    if (!nameVal) {
      if (benchStatus) benchStatus.textContent = "Escribe primero el nombre del producto para compararlo.";
      return;
    }
    if (!/^https:\/\//.test(endpoint)) {
      if (benchStatus) benchStatus.textContent = "Aún no hay Edge Function de IA conectada (CCTVSHOP_PRICE_COMPARE_ENDPOINT). Usa los enlaces directos de Mercado Libre VE / Marketplace e ingresa las referencias arriba.";
      return;
    }
    benchAiButton.disabled = true;
    if (benchStatus) benchStatus.textContent = "Consultando referencias del mercado con IA…";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameVal,
          description: descVal,
          price_usd: convertToUsd(Number(document.getElementById("productPrice")?.value || 0), currencyMode?.value || "USD"),
          cost_usd: convertToUsd(Number(document.getElementById("productCost")?.value || 0), currencyMode?.value || "USD")
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data?.ml_avg_usd && benchMlPrice) benchMlPrice.value = Number(data.ml_avg_usd).toFixed(2);
      if (data?.fb_avg_usd && benchFbPrice) benchFbPrice.value = Number(data.fb_avg_usd).toFixed(2);
      updateMarketBenchmark(true);
      if (benchStatus && data?.summary) benchStatus.textContent = String(data.summary);
    } catch (err) {
      if (benchStatus) benchStatus.textContent = `No se pudo consultar la IA de precios (${err.message}). Usa los enlaces directos mientras tanto.`;
    } finally {
      benchAiButton.disabled = false;
    }
  });
  let currentRole = null;
  let activeDateRange = { from: "", to: "" };
  let activeHistoryPeriod = "day";
  let supportsGalleryColumns = true;
  let existingGalleryItems = [];
  let removedGalleryPaths = [];
  let newGalleryFiles = [];
  let newGalleryObjectUrls = [];
  let detailProduct = null;
  let detailImages = [];
  let detailImageIndex = 0;
  let activeInvoiceSale = null;

  const saleChannelLabels = {
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    web: "Web",
    walk_in: "Presencial",
    other: "Otro"
  };

  function setMessage(element, message, kind = "") {
    element.textContent = message;
    element.className = `message${kind ? ` ${kind}` : ""}`;
  }

  function formatAmount(value) {
    return new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }

  function formatUsd(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  }

  function formatBs(value) {
    return `${formatAmount(value)} Bs`;
  }

  function roundCurrency(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function appendBcvUnavailableLink(container, prefix = "Tasa BCV no disponible") {
    container.replaceChildren();
    container.append(`${prefix} · `);
    const link = document.createElement("a");
    link.href = bcvOfficialUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Ver tasa del día";
    container.append(link);
  }

  function getCaracasDateKey(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Caracas",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date);
    const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  function displayLogin() {
    loginPanel.hidden = false;
    dashboard.hidden = true;
    logoutButton.hidden = true;
  }

  function displayDashboard() {
    loginPanel.hidden = true;
    dashboard.hidden = false;
    logoutButton.hidden = false;
  }

  function setDualAmount(element, usdValue) {
    element.replaceChildren();
    const usd = document.createElement("span");
    usd.className = "amount-in-usd";
    usd.textContent = formatUsd(usdValue);
    const bs = document.createElement("small");
    bs.className = "amount-in-bs";
    const usdR = getActiveUsdRate();
    if (usdR) {
      bs.textContent = formatBs(usdValue * usdR);
    } else {
      appendBcvUnavailableLink(bs, "Bs: tasa BCV no disponible");
    }
    element.append(usd, bs);
  }

  function setDualCell(element, usdValue) {
    const usd = document.createElement("span");
    usd.className = "amount-in-usd";
    usd.textContent = formatUsd(usdValue);
    const bs = document.createElement("small");
    bs.className = "amount-in-bs";
    const usdR = getActiveUsdRate();
    if (usdR) {
      bs.textContent = formatBs(usdValue * usdR);
    } else {
      appendBcvUnavailableLink(bs);
    }
    element.append(usd, bs);
  }

  function revokeObjectUrl() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }

  function showImagePreview(src, text) {
    imagePreviewImg.src = src;
    imagePreviewText.textContent = text;
    imagePreview.hidden = false;
  }

  function syncImagePreview() {
    revokeObjectUrl();
    const selectedFile = imageInput.files[0];
    if (selectedFile) {
      objectUrl = URL.createObjectURL(selectedFile);
      showImagePreview(objectUrl, "Vista previa de la nueva imagen");
      return;
    }

    const product = products.find((item) => item.id === editingProductId);
    if (product?.image_url && !removeImageInput.checked) {
      showImagePreview(product.image_url, "Imagen guardada");
      return;
    }

    imagePreview.hidden = true;
    imagePreviewImg.removeAttribute("src");
    imagePreviewText.textContent = "";
  }

  function revokeGalleryObjectUrls() {
    for (const url of newGalleryObjectUrls) URL.revokeObjectURL(url);
    newGalleryObjectUrls = [];
  }

  function renderGalleryPreviews() {
    if (!galleryPreviewList) return;
    revokeGalleryObjectUrls();
    galleryPreviewList.replaceChildren();
    const total = existingGalleryItems.length + newGalleryFiles.length;
    galleryPreviewList.hidden = total === 0;

    existingGalleryItems.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "gallery-preview-item";
      if (isVideoUrl(item.url)) {
        const vid = document.createElement("video");
        vid.src = item.url;
        vid.muted = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        const badge = document.createElement("span");
        badge.className = "gallery-preview-video-badge";
        badge.textContent = "VIDEO";
        card.append(vid, badge);
      } else {
        const img = document.createElement("img");
        img.src = item.url;
        img.alt = "Imagen de galería";
        card.append(img);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-preview-remove";
      btn.setAttribute("aria-label", "Quitar archivo de galería");
      btn.textContent = "×";
      btn.addEventListener("click", () => {
        if (item.path) removedGalleryPaths.push(item.path);
        existingGalleryItems.splice(index, 1);
        renderGalleryPreviews();
      });
      card.append(btn);
      galleryPreviewList.append(card);
    });

    newGalleryFiles.forEach((file, index) => {
      const url = URL.createObjectURL(file);
      newGalleryObjectUrls.push(url);
      const card = document.createElement("div");
      card.className = "gallery-preview-item";
      if (file.type && file.type.startsWith("video/")) {
        const vid = document.createElement("video");
        vid.src = url;
        vid.muted = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        const badge = document.createElement("span");
        badge.className = "gallery-preview-video-badge";
        badge.textContent = "VIDEO";
        card.append(vid, badge);
      } else {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "Nueva imagen de galería";
        card.append(img);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-preview-remove";
      btn.setAttribute("aria-label", "Quitar nuevo archivo");
      btn.textContent = "×";
      btn.addEventListener("click", () => {
        newGalleryFiles.splice(index, 1);
        renderGalleryPreviews();
      });
      card.append(btn);
      galleryPreviewList.append(card);
    });
  }

  function resetProductForm() {
    revokeObjectUrl();
    revokeGalleryObjectUrls();
    existingGalleryItems = [];
    removedGalleryPaths = [];
    newGalleryFiles = [];
    if (galleryInput) galleryInput.value = "";
    renderGalleryPreviews();
    closeProductEditor();
    editingProductId = null;
    productForm.reset();
    document.getElementById("productStock").value = "0";
    currencyMode.value = "USD";
    categorySelect.value = "resale";
    otherCategoryField.hidden = true;
    otherCategoryInput.required = false;
    removeImageLabel.hidden = true;
    imagePreview.hidden = true;
    imagePreviewImg.removeAttribute("src");
    imagePreviewText.textContent = "";
    formTitle.textContent = "Agregar producto";
    saveProductButton.textContent = "Guardar producto";
    cancelEditButton.hidden = true;
  }

  const saleStatusLabels = {
    sold: "Vendida",
    delivered: "Entregada",
    follow_up: "Seguimiento",
    completed: "Completada",
    warranty: "Garantía"
  };

  function formatSaleDate(value) {
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("es-VE", { dateStyle: "medium" }).format(date);
  }

  function formatDateKey(value) {
    if (!value) return "—";
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }

  function getSalesInPeriod() {
    return sales.filter((sale) => sale.sale_date >= activeDateRange.from && sale.sale_date <= activeDateRange.to);
  }

  function renderDashboardMetrics() {
    if (!activeDateRange.from || !activeDateRange.to) return;
    const periodSales = getSalesInPeriod();
    const periodOrders = orders.filter((order) => {
      const orderDate = getCaracasDateKey(new Date(order.created_at));
      return orderDate >= activeDateRange.from && orderDate <= activeDateRange.to;
    });
    const revenue = periodSales.reduce((total, sale) => total + Number(sale.total_usd), 0);
    const expenses = periodSales.reduce((total, sale) => total + Number(sale.total_usd) - Number(sale.profit_usd), 0);
    const balance = revenue - expenses;
    const clientNames = new Set(periodSales.map((sale) => sale.customer_name.trim().toLocaleLowerCase("es")));
    const firstSaleByClient = new Map();
    for (const sale of sales) {
      const key = sale.customer_name.trim().toLocaleLowerCase("es");
      if (!firstSaleByClient.has(key) || sale.sale_date < firstSaleByClient.get(key)) {
        firstSaleByClient.set(key, sale.sale_date);
      }
    }
    const newClientCount = [...firstSaleByClient.values()]
      .filter((saleDate) => saleDate >= activeDateRange.from && saleDate <= activeDateRange.to).length;
    const deliveredCount = periodSales.filter((sale) => ["delivered", "completed"].includes(sale.status)).length;
    const successfulOrders = periodOrders.filter((order) => order.status === "approved").length;
    const successRate = periodOrders.length ? Math.round((successfulOrders / periodOrders.length) * 100) : 0;
    const totalClients = new Set(sales.map((sale) => sale.customer_name.trim().toLocaleLowerCase("es")));
    const walletBalance = document.getElementById("walletBalance");
    const walletEquivalent = document.getElementById("walletEquivalent");
    const walletIncome = document.getElementById("walletIncome");
    const walletIncomeBs = document.getElementById("walletIncomeBs");
    const walletExpenses = document.getElementById("walletExpenses");

    document.getElementById("heroOrderCount").textContent = String(periodOrders.length);
    document.getElementById("heroRevenue").textContent = formatUsd(revenue);
    document.getElementById("heroClientCount").textContent = String(clientNames.size);
    document.getElementById("heroSuccessRate").textContent = `${successRate}%`;
    document.getElementById("periodOrderCount").textContent = String(periodOrders.length);
    document.getElementById("periodRevenue").textContent = formatUsd(revenue);
    document.getElementById("periodClientCount").textContent = String(newClientCount);
    document.getElementById("periodDeliveredCount").textContent = String(deliveredCount);
    document.getElementById("dateRangeLabel").textContent = `${formatDateKey(activeDateRange.from)} — ${formatDateKey(activeDateRange.to)}`;
    walletBalance.textContent = formatUsd(balance);
    const usdR = getActiveUsdRate();
    walletEquivalent.textContent = usdR ? formatBs(balance * usdR) : "Bs: tasa no disponible";
    walletIncome.textContent = formatUsd(revenue);
    walletIncomeBs.textContent = usdR ? formatBs(revenue * usdR) : "Bs: tasa no disponible";
    walletExpenses.textContent = formatUsd(expenses);
    topWalletUsd.textContent = formatUsd(balance);
    topWalletBs.textContent = usdR ? formatBs(balance * usdR) : "Bs —";
    const totalClientsCount = getMergedClientsList().length;
    document.getElementById("clientsTotal").textContent = `${totalClientsCount} ${totalClientsCount === 1 ? "cliente" : "clientes"}`;
  }

  function saveManualClients() {
    try { localStorage.setItem(manualClientsStorageKey, JSON.stringify(manualClients)); } catch { /* ignore */ }
  }

  function getMergedClientsList() {
    const clientMap = new Map();
    const todayMs = new Date(`${getCaracasDateKey()}T23:59:59Z`).getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    for (const mc of manualClients) {
      const cleanName = String(mc.name || "").trim();
      if (!cleanName) continue;
      const key = cleanName.toLocaleLowerCase("es");
      clientMap.set(key, {
        id: mc.id,
        manual: true,
        name: cleanName,
        contact: mc.phone || mc.email || "—",
        phone: mc.phone || "",
        email: mc.email || "",
        idDoc: mc.idDoc || "",
        address: mc.address || "",
        notes: mc.notes || "",
        manualDebt: Number(mc.debtUsd) || 0,
        creditDebt: 0,
        debt: Number(mc.debtUsd) || 0,
        count: 0,
        weekCount: 0,
        monthCount: 0,
        yearCount: 0,
        total: 0,
        lastSale: ""
      });
    }
    for (const sale of sales) {
      const cleanName = String(sale.customer_name || "").trim();
      if (!cleanName) continue;
      const key = cleanName.toLocaleLowerCase("es");
      const existing = clientMap.get(key) || {
        id: null,
        manual: false,
        name: cleanName,
        contact: sale.customer_contact || "—",
        phone: sale.customer_contact || "",
        email: "",
        idDoc: "",
        address: "",
        notes: "",
        manualDebt: 0,
        creditDebt: 0,
        debt: 0,
        count: 0,
        weekCount: 0,
        monthCount: 0,
        yearCount: 0,
        total: 0,
        lastSale: sale.sale_date
      };
      const saleUsd = Number(sale.total_usd || 0);
      existing.count += 1;
      existing.total += saleUsd;
      const sMs = new Date(`${String(sale.sale_date || "").slice(0, 10)}T12:00:00Z`).getTime();
      if (Number.isFinite(sMs)) {
        const diffDays = (todayMs - sMs) / dayMs;
        if (diffDays <= 7) existing.weekCount += 1;
        if (diffDays <= 30) existing.monthCount += 1;
        if (diffDays <= 365) existing.yearCount += 1;
      }
      const pMeta = parseSalePaymentMeta(sale.notes);
      if (pMeta.terms === "Crédito" && sale.status !== "completed") {
        existing.creditDebt += saleUsd;
      }
      existing.debt = existing.manualDebt + existing.creditDebt;
      if (!existing.lastSale || sale.sale_date > existing.lastSale) {
        existing.lastSale = sale.sale_date;
        if (!existing.manual && sale.customer_contact) existing.contact = sale.customer_contact;
      }
      clientMap.set(key, existing);
    }
    return [...clientMap.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  let selectClientAfterSave = false;
  const clientDebtInput = document.getElementById("clientDebtInput");
  const saleClientSelect = document.getElementById("saleClientSelect");
  const saleClientInfoHint = document.getElementById("saleClientInfoHint");
  const saleNewClientBtn = document.getElementById("saleNewClientBtn");

  function syncSaleClientSelect(preferredName = "") {
    if (!saleClientSelect) return;
    const prev = preferredName || saleClientSelect.value || "";
    const clients = getMergedClientsList();
    saleClientSelect.replaceChildren();
    const ph = document.createElement("option");
    ph.value = "";
    ph.textContent = clients.length ? "Selecciona un cliente del directorio" : "Sin clientes (pulsa + Nuevo)";
    saleClientSelect.append(ph);
    for (const c of clients) {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = `${c.name}${c.phone ? ` · ${c.phone}` : ""}${c.debt > 0 ? ` (Debe ${formatUsd(c.debt)})` : ""}`;
      opt.dataset.contact = c.phone || c.email || "";
      opt.dataset.doc = c.idDoc || "";
      opt.dataset.debt = String(c.debt || 0);
      saleClientSelect.append(opt);
    }
    if (prev && [...saleClientSelect.options].some((o) => o.value === prev)) {
      saleClientSelect.value = prev;
    }
    applySelectedSaleClient();
  }

  function applySelectedSaleClient() {
    if (!saleClientSelect) return;
    const nameEl = document.getElementById("saleCustomer");
    const contactEl = document.getElementById("saleContact");
    const opt = saleClientSelect.selectedOptions?.[0];
    if (!opt || !opt.value) {
      if (nameEl) nameEl.value = "";
      if (contactEl) contactEl.value = "";
      if (saleClientInfoHint) saleClientInfoHint.hidden = true;
      return;
    }
    if (nameEl) nameEl.value = opt.value;
    if (contactEl) contactEl.value = opt.dataset.contact || "";
    if (saleClientInfoHint) {
      const debt = Number(opt.dataset.debt || 0);
      const bits = [
        opt.dataset.contact ? `Contacto: ${opt.dataset.contact}` : null,
        opt.dataset.doc ? `C.I./RIF: ${opt.dataset.doc}` : null,
        debt > 0 ? `⚠️ Deuda pendiente: ${formatUsd(debt)}` : "✓ Al día"
      ].filter(Boolean);
      saleClientInfoHint.textContent = bits.join(" · ");
      saleClientInfoHint.hidden = false;
    }
  }
  saleClientSelect?.addEventListener("change", applySelectedSaleClient);
  saleNewClientBtn?.addEventListener("click", () => {
    selectClientAfterSave = true;
    openClientEditor(null);
  });

  function openClientEditor(client = null) {
    if (!clientEditorModal) return;
    editingClientId = client?.manual ? client.id : null;
    clientEditorTitle.textContent = editingClientId ? "Editar cliente" : "Nuevo cliente";
    clientNameInput.value = client?.name || "";
    clientPhoneInput.value = client?.phone || (client?.contact && client.contact !== "—" ? client.contact : "");
    clientIdDocInput.value = client?.idDoc || "";
    clientEmailInput.value = client?.email || "";
    if (clientDebtInput) clientDebtInput.value = client?.manualDebt ? String(client.manualDebt) : "";
    clientAddressInput.value = client?.address || "";
    clientNotesInput.value = client?.notes || "";
    clientEditorBackdrop.hidden = false;
    clientEditorModal.hidden = false;
    clientNameInput.focus();
  }

  function closeClientEditor() {
    if (!clientEditorModal) return;
    clientEditorModal.hidden = true;
    clientEditorBackdrop.hidden = true;
    editingClientId = null;
    clientEditorForm.reset();
  }

  function renderClients() {
    const clients = getMergedClientsList();
    const table = document.getElementById("clientsTable");
    const empty = document.getElementById("clientsEmpty");
    const totalBadge = document.getElementById("clientsTotal");
    const tableWrap = table.closest(".table-wrap");
    if (totalBadge) totalBadge.textContent = `${clients.length} cliente${clients.length === 1 ? "" : "s"}`;
    table.replaceChildren();
    empty.hidden = clients.length > 0;
    tableWrap.hidden = clients.length === 0;
    for (const client of clients) {
      const row = document.createElement("tr");
      const lastDateText = client.lastSale ? formatSaleDate(client.lastSale) : "Sin compras";
      const smaText = `S: ${client.weekCount} · M: ${client.monthCount} · A: ${client.yearCount}`;
      for (const value of [client.name, client.contact || "—", client.idDoc || "—", smaText]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      const debtCell = document.createElement("td");
      const debtBadge = document.createElement("span");
      debtBadge.className = "sale-status";
      if (client.debt > 0) {
        debtBadge.dataset.status = "warranty";
        debtBadge.textContent = `Debe ${formatUsd(client.debt)}`;
      } else {
        debtBadge.textContent = "Al día";
      }
      debtCell.append(debtBadge);
      row.append(debtCell);
      for (const value of [lastDateText, formatUsd(client.total)]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      const actCell = document.createElement("td");
      const acts = document.createElement("div");
      acts.className = "row-actions";
      const sellBtn = document.createElement("button");
      sellBtn.type = "button";
      sellBtn.textContent = "+ Vender";
      sellBtn.addEventListener("click", () => {
        openPostSaleDrawer();
        syncSaleClientSelect(client.name);
      });
      acts.append(sellBtn);
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = client.manual ? "Editar" : "Completar";
      editBtn.addEventListener("click", () => openClientEditor(client));
      acts.append(editBtn);
      if (client.manual && currentRole === "admin") {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "delete-button";
        delBtn.textContent = "Eliminar";
        delBtn.addEventListener("click", () => {
          if (!window.confirm(`¿Eliminar el registro manual de “${client.name}”? (Sus ventas no se borran).`)) return;
          manualClients = manualClients.filter((item) => item.id !== client.id);
          saveManualClients();
          renderClients();
        });
        acts.append(delBtn);
      }
      actCell.append(acts);
      row.append(actCell);
      table.append(row);
    }
    syncSaleClientSelect();
    renderDashboardMetrics();
  }

  let userDocUrls = new Map();
  const userKycModal = document.getElementById("userKycModal");
  const userKycBackdrop = document.getElementById("userKycBackdrop");
  const userKycClose = document.getElementById("userKycClose");
  const userKycTitle = document.getElementById("userKycTitle");
  const userKycMeta = document.getElementById("userKycMeta");
  const userKycCedulaImg = document.getElementById("userKycCedulaImg");
  const userKycCedulaEmpty = document.getElementById("userKycCedulaEmpty");
  const userKycCedulaLink = document.getElementById("userKycCedulaLink");
  const userKycSelfieImg = document.getElementById("userKycSelfieImg");
  const userKycSelfieEmpty = document.getElementById("userKycSelfieEmpty");
  const userKycSelfieLink = document.getElementById("userKycSelfieLink");

  function closeUserKycModal() {
    if (userKycModal) userKycModal.hidden = true;
    if (userKycBackdrop) userKycBackdrop.hidden = true;
  }
  userKycClose?.addEventListener("click", closeUserKycModal);
  userKycBackdrop?.addEventListener("click", closeUserKycModal);

  function openUserKycModal(profile, cedulaUrl, selfieUrl) {
    if (!userKycModal || !userKycBackdrop) return;
    const displayName = profile.full_name?.trim() || `Usuario ${String(profile.user_id || "").slice(0, 8)}`;
    if (userKycTitle) userKycTitle.textContent = displayName;
    const metaParts = [
      profile.cedula ? `Cédula: ${profile.cedula}` : null,
      profile.phone ? `Tel: ${profile.phone}` : null,
      profile.address ? `Dirección: ${profile.address}` : null
    ].filter(Boolean);
    if (userKycMeta) userKycMeta.textContent = metaParts.join(" · ") || `ID: ${profile.user_id}`;

    if (cedulaUrl) {
      if (userKycCedulaImg) { userKycCedulaImg.src = cedulaUrl; userKycCedulaImg.hidden = false; }
      if (userKycCedulaEmpty) userKycCedulaEmpty.hidden = true;
      if (userKycCedulaLink) { userKycCedulaLink.href = cedulaUrl; userKycCedulaLink.hidden = false; }
    } else {
      if (userKycCedulaImg) { userKycCedulaImg.removeAttribute("src"); userKycCedulaImg.hidden = true; }
      if (userKycCedulaEmpty) userKycCedulaEmpty.hidden = false;
      if (userKycCedulaLink) userKycCedulaLink.hidden = true;
    }

    if (selfieUrl) {
      if (userKycSelfieImg) { userKycSelfieImg.src = selfieUrl; userKycSelfieImg.hidden = false; }
      if (userKycSelfieEmpty) userKycSelfieEmpty.hidden = true;
      if (userKycSelfieLink) { userKycSelfieLink.href = selfieUrl; userKycSelfieLink.hidden = false; }
    } else {
      if (userKycSelfieImg) { userKycSelfieImg.removeAttribute("src"); userKycSelfieImg.hidden = true; }
      if (userKycSelfieEmpty) userKycSelfieEmpty.hidden = false;
      if (userKycSelfieLink) userKycSelfieLink.hidden = true;
    }

    userKycBackdrop.hidden = false;
    userKycModal.hidden = false;
  }

  async function loadUsers() {
    if (!usersTable || currentRole !== "admin") return;
    if (refreshUsersButton) refreshUsersButton.disabled = true;
    setMessage(usersMessage, "Cargando perfiles y documentos de usuario…");
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("user_id, full_name, phone, cedula, address, rif, role, commission_pct, cedula_photo_path, selfie_path, documentation_path")
      .order("role", { ascending: true });
    if (refreshUsersButton) refreshUsersButton.disabled = false;
    if (error) {
      setMessage(usersMessage, `No se pudieron cargar los usuarios: ${error.message}`, "error");
      return;
    }
    userProfiles = data || [];
    userDocUrls = new Map();
    const docPaths = [...new Set(
      userProfiles.flatMap((u) => [u.cedula_photo_path, u.selfie_path, u.documentation_path]).filter(Boolean)
    )];
    if (docPaths.length) {
      try {
        const { data: signed } = await supabaseClient.storage
          .from("customer-documents")
          .createSignedUrls(docPaths, 3600);
        if (Array.isArray(signed)) {
          signed.forEach((item) => {
            if (item?.path && item?.signedUrl) userDocUrls.set(item.path, item.signedUrl);
          });
        }
      } catch {}
    }
    renderUsers();
    setMessage(usersMessage, "");
  }

  function renderUsers() {
    if (!usersTable) return;
    const admins = userProfiles.filter((u) => u.role === "admin").length;
    const employees = userProfiles.filter((u) => u.role === "employee").length;
    const customers = userProfiles.filter((u) => ["cliente", "customer", "vendedor"].includes(u.role)).length;
    if (usersTotalCount) usersTotalCount.textContent = String(userProfiles.length);
    if (usersAdminCount) usersAdminCount.textContent = String(admins);
    if (usersEmployeeCount) usersEmployeeCount.textContent = String(employees);
    if (usersCustomerCount) usersCustomerCount.textContent = String(customers);

    usersTable.replaceChildren();
    if (usersEmpty) usersEmpty.hidden = userProfiles.length > 0;
    const wrap = usersTable.closest(".table-wrap");
    if (wrap) wrap.hidden = userProfiles.length === 0;

    const roleLabels = { admin: "Administrador", employee: "Empleado", vendedor: "Vendedor", cliente: "Cliente", customer: "Cliente" };
    for (const profile of userProfiles) {
      const row = document.createElement("tr");
      const displayName = profile.full_name?.trim() || `Usuario ${String(profile.user_id || "").slice(0, 8)}`;

      const nameCell = document.createElement("td");
      const nameStack = document.createElement("div");
      nameStack.className = "user-name-stack";
      const strongName = document.createElement("strong");
      strongName.textContent = displayName;
      const subMeta = document.createElement("small");
      const metaBits = [
        profile.cedula ? `C.I. ${profile.cedula}` : null,
        profile.address ? profile.address : null
      ].filter(Boolean);
      subMeta.textContent = metaBits.join(" · ") || `ID: ${String(profile.user_id || "").slice(0, 8)}`;
      nameStack.append(strongName, subMeta);
      nameCell.append(nameStack);

      const phoneCell = document.createElement("td");
      phoneCell.textContent = profile.phone || "—";

      const kycCell = document.createElement("td");
      const kycWrap = document.createElement("div");
      kycWrap.className = "kyc-admin-cell";
      const cedulaPath = profile.cedula_photo_path || profile.documentation_path || "";
      const selfiePath = profile.selfie_path || "";
      const cedulaUrl = cedulaPath ? userDocUrls.get(cedulaPath) : null;
      const selfieUrl = selfiePath ? userDocUrls.get(selfiePath) : null;

      if (cedulaUrl) {
        const aCed = document.createElement("a");
        aCed.className = "kyc-admin-chip";
        aCed.href = cedulaUrl;
        aCed.target = "_blank";
        aCed.rel = "noopener noreferrer";
        aCed.title = "Abrir foto de la cédula directamente en el navegador";
        const thumb = document.createElement("img");
        thumb.src = cedulaUrl;
        thumb.alt = "Cédula";
        const lbl = document.createElement("span");
        lbl.textContent = "Cédula ↗";
        aCed.append(thumb, lbl);
        kycWrap.append(aCed);
      }

      if (selfieUrl) {
        const aSelf = document.createElement("a");
        aSelf.className = "kyc-admin-chip";
        aSelf.href = selfieUrl;
        aSelf.target = "_blank";
        aSelf.rel = "noopener noreferrer";
        aSelf.title = "Abrir foto selfie directamente en el navegador";
        const thumb = document.createElement("img");
        thumb.src = selfieUrl;
        thumb.alt = "Selfie";
        const lbl = document.createElement("span");
        lbl.textContent = "Selfie ↗";
        aSelf.append(thumb, lbl);
        kycWrap.append(aSelf);
      }

      if (cedulaUrl || selfieUrl) {
        const viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = "kyc-admin-view-btn";
        viewBtn.textContent = "Ver fotos";
        viewBtn.addEventListener("click", () => openUserKycModal(profile, cedulaUrl, selfieUrl));
        kycWrap.append(viewBtn);
      } else {
        const emptyBadge = document.createElement("span");
        emptyBadge.className = "kyc-admin-empty";
        emptyBadge.textContent = profile.role === "admin" ? "Cuenta admin" : "Sin fotos aún";
        kycWrap.append(emptyBadge);
      }
      kycCell.append(kycWrap);

      const roleCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "sale-status";
      if (profile.role === "employee") badge.dataset.status = "follow_up";
      else if (profile.role === "cliente" || profile.role === "customer" || profile.role === "vendedor") badge.dataset.status = "warranty";
      badge.textContent = roleLabels[profile.role] || profile.role || "Sin rol";
      roleCell.append(badge);

      const actCell = document.createElement("td");
      if (profile.role === "admin" || profile.user_id === currentUserId) {
        actCell.textContent = "Protegido";
      } else {
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "button button-secondary";
        toggleBtn.style.minHeight = "31px";
        toggleBtn.style.fontSize = "10px";
        const isEmp = profile.role === "employee";
        toggleBtn.textContent = isEmp ? "Quitar acceso empleado" : "Dar acceso empleado";
        toggleBtn.addEventListener("click", async () => {
          const nextRole = isEmp ? "cliente" : "employee";
          if (!window.confirm(`¿Cambiar el rol de “${displayName}” a ${roleLabels[nextRole]}?`)) return;
          toggleBtn.disabled = true;
          const { error } = await supabaseClient.from("profiles").update({ role: nextRole }).eq("user_id", profile.user_id);
          toggleBtn.disabled = false;
          if (error) {
            setMessage(usersMessage, `No se pudo cambiar el rol: ${error.message}`, "error");
            return;
          }
          await loadUsers();
          setMessage(usersMessage, `Rol actualizado a ${roleLabels[nextRole]}.`, "success");
        });
        actCell.append(toggleBtn);
        if (isEmp) {
          const commBtn = document.createElement("button");
          commBtn.type = "button";
          commBtn.className = "button button-secondary";
          commBtn.style.minHeight = "31px";
          commBtn.style.fontSize = "10px";
          commBtn.style.marginLeft = "4px";
          const currentPct = Number.isFinite(Number(profile.commission_pct)) ? Number(profile.commission_pct) : 10;
          commBtn.textContent = `Comisión ${currentPct}%`;
          commBtn.addEventListener("click", async () => {
            const raw = window.prompt(`Porcentaje de ganancia diaria para “${displayName}” (0 a 100):`, String(currentPct));
            if (raw === null) return;
            const nextPct = Number(raw.replace(",", "."));
            if (!Number.isFinite(nextPct) || nextPct < 0 || nextPct > 100) {
              setMessage(usersMessage, "Ingresa un porcentaje válido entre 0 y 100.", "error");
              return;
            }
            commBtn.disabled = true;
            const { error } = await supabaseClient.from("profiles").update({ commission_pct: nextPct }).eq("user_id", profile.user_id);
            commBtn.disabled = false;
            if (error) {
              setMessage(usersMessage, `No se pudo actualizar la comisión: ${error.message}`, "error");
              return;
            }
            await loadUsers();
            setMessage(usersMessage, `Comisión de ${displayName} actualizada a ${nextPct}%.`, "success");
          });
          actCell.append(commBtn);
        }
      }
      row.append(nameCell, phoneCell, kycCell, roleCell, actCell);
      usersTable.append(row);
    }
  }

  function setActiveView(view) {
    if (currentRole === "client" && view !== "products") view = "products";
    if (currentRole === "employee" && !["overview", "products", "orders", "clients"].includes(view)) view = "products";
    const target = document.querySelector(`[data-view-panel="${view}"]`);
    if (!target) return;
    document.querySelectorAll("[data-view-panel]").forEach((panel) => { panel.hidden = panel !== target; });
    document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
      const selected = button.dataset.view === view;
      button.classList.toggle("is-active", selected);
      if (selected) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    document.getElementById("dashboardTitle").textContent = view === "overview" ? "Dashboard" : target.querySelector("h1")?.textContent || "Dashboard";
    closeSidebar();
  }

  function closeSidebar() {
    adminLayout.classList.remove("sidebar-open");
    sidebarBackdrop.hidden = true;
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Abrir menú");
  }

  function openPluginsDrawer() {
    closeSidebar();
    closePostSaleDrawer();
    pluginsBackdrop.hidden = false;
    pluginsDrawer.classList.add("is-open");
    pluginsDrawer.setAttribute("aria-hidden", "false");
    pluginsQuickOpen.setAttribute("aria-expanded", "true");
  }

  function closePluginsDrawer() {
    pluginsDrawer.classList.remove("is-open");
    pluginsDrawer.setAttribute("aria-hidden", "true");
    pluginsBackdrop.hidden = true;
    pluginsQuickOpen.setAttribute("aria-expanded", "false");
  }

  function openProductEditor() {
    if (currentRole !== "admin") {
      setMessage(dashboardMessage, "Solo una cuenta administradora puede crear o editar productos.", "error");
      return;
    }
    productEditorDrawer.hidden = false;
    productEditorBackdrop.hidden = false;
    productEditorDrawer.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => {
      productEditorDrawer.classList.add("is-open");
      document.getElementById("productName").focus();
    });
  }

  function closeProductEditor() {
    productEditorDrawer.classList.remove("is-open");
    productEditorDrawer.setAttribute("aria-hidden", "true");
    productEditorBackdrop.hidden = true;
    window.setTimeout(() => {
      if (!productEditorDrawer.classList.contains("is-open")) productEditorDrawer.hidden = true;
    }, 240);
  }

  function initializeDashboard() {
    const today = getCaracasDateKey();
    const [year, month] = today.split("-");
    const startOfMonth = `${year}-${month}-01`;
    dateFrom.value = startOfMonth;
    dateTo.value = today;
    activeDateRange = { from: startOfMonth, to: today };
    document.getElementById("todayLabel").textContent = new Intl.DateTimeFormat("es-VE", {
      dateStyle: "long",
      timeZone: "America/Caracas"
    }).format(new Date());
    const rawName = document.getElementById("profileName").textContent.trim();
    const displayName = rawName ? `${rawName.charAt(0).toLocaleUpperCase("es")}${rawName.slice(1)}` : "Administrador";
    document.getElementById("greetingTitle").textContent = `Hola, ${displayName}!`;
    renderDashboardMetrics();
  }

  function openPostSaleDrawer() {
    postSaleBackdrop.hidden = false;
    postSaleDrawer.classList.add("is-open");
    postSaleDrawer.setAttribute("aria-hidden", "false");
    postSaleToggle.setAttribute("aria-expanded", "true");
  }

  function closePostSaleDrawer() {
    postSaleDrawer.classList.remove("is-open");
    postSaleDrawer.setAttribute("aria-hidden", "true");
    postSaleToggle.setAttribute("aria-expanded", "false");
    postSaleBackdrop.hidden = true;
  }

  function populateSaleProducts() {
    const selected = saleProduct.value;
    saleProduct.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Selecciona un producto";
    saleProduct.append(placeholder);
    for (const product of products.filter((item) => item.stock > 0)) {
      const option = document.createElement("option");
      option.value = product.id;
      option.textContent = `${product.name} · Stock: ${product.stock} · Precio: ${formatUsd(Number(product.price))}`;
      saleProduct.append(option);
    }
    if (products.some((item) => item.id === selected)) saleProduct.value = selected;
  }

  function getWeekStartDateKey(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const dayOfWeek = utcDate.getUTCDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    utcDate.setUTCDate(utcDate.getUTCDate() + diffToMonday);
    return utcDate.toISOString().slice(0, 10);
  }

  function getHistoryRange(period) {
    const today = getCaracasDateKey();
    const [year, month] = today.split("-");
    if (period === "day") return { from: today, to: today, label: `Mostrando ventas de hoy (${formatDateKey(today)}).` };
    if (period === "week") {
      const start = getWeekStartDateKey(today);
      return { from: start, to: today, label: `Mostrando esta semana (${formatDateKey(start)} — ${formatDateKey(today)}).` };
    }
    if (period === "month") {
      const start = `${year}-${month}-01`;
      return { from: start, to: today, label: `Mostrando este mes (${formatDateKey(start)} — ${formatDateKey(today)}).` };
    }
    if (period === "year") {
      const start = `${year}-01-01`;
      return { from: start, to: today, label: `Mostrando el año ${year} (${formatDateKey(start)} — ${formatDateKey(today)}).` };
    }
    return { from: "", to: "", label: "Mostrando todo el historial de ventas registrado." };
  }

  function getFilteredHistorySales() {
    const range = getHistoryRange(activeHistoryPeriod);
    const searchQuery = (historySearch?.value || "").trim().toLocaleLowerCase("es");
    const statusQuery = historyStatusFilter?.value || "";
    const channelQuery = historyChannelFilter?.value || "";

    return sales.filter((sale) => {
      if (range.from && range.to && (sale.sale_date < range.from || sale.sale_date > range.to)) return false;
      if (statusQuery && sale.status !== statusQuery) return false;
      if (channelQuery && (sale.channel || "") !== channelQuery) return false;
      if (searchQuery) {
        const haystack = `${sale.product_name || ""} ${sale.customer_name || ""} ${sale.customer_contact || ""} ${sale.notes || ""}`.toLocaleLowerCase("es");
        if (!haystack.includes(searchQuery)) return false;
      }
      return true;
    });
  }

  const paymentCurrencyLabels = { USD: "USD", VES: "Bs", USDT: "USDT", EUR: "EUR" };
  const paymentTermsLabels = { contado: "Contado", credito: "Crédito" };

  function parseSalePaymentMeta(notes) {
    const raw = String(notes || "");
    const match = raw.match(/\[Pago:\s*([A-Z]+)\s*·\s*(Contado|Crédito)\]/i);
    const cleaned = raw
      .replace(/\[Factura:\s*[^\]]+\]/gi, "")
      .replace(/\[BCV:\s*[\d.,]+\]/gi, "")
      .replace(/\[USDT:\s*[\d.,]+\]/gi, "")
      .replace(/\[Tracking:[^\]]+\]/gi, "");
    if (!match) return { currency: "", terms: "", cleanNotes: cleaned.trim() };
    const cleanNotes = cleaned.replace(match[0], "").trim();
    return {
      currency: match[1].toUpperCase(),
      terms: /crédito|credito/i.test(match[2]) ? "Crédito" : "Contado",
      cleanNotes
    };
  }

  function parseSaleInvoiceMeta(notes) {
    const raw = String(notes || "");
    const invMatch = raw.match(/\[Factura:\s*([^\]]+)\]/i);
    const bcvMatch = raw.match(/\[BCV:\s*([\d.,]+)\]/i);
    const usdtMatch = raw.match(/\[USDT:\s*([\d.,]+)\]/i);
    return {
      invoiceNo: invMatch ? invMatch[1].trim().toUpperCase() : "",
      rateBcv: bcvMatch ? Number(bcvMatch[1].replace(",", ".")) || null : null,
      rateUsdt: usdtMatch ? Number(usdtMatch[1].replace(",", ".")) || null : null
    };
  }

  function getNextInvoiceNumber() {
    let maxNum = 0;
    for (const s of sales) {
      const m = parseSaleInvoiceMeta(s.notes).invoiceNo.match(/FAC-(\d+)/i);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    }
    return `FAC-${String(maxNum + 1).padStart(4, "0")}`;
  }

  function groupSalesIntoInvoices(rows) {
    const map = new Map();
    const out = [];
    for (const s of rows) {
      const invMeta = parseSaleInvoiceMeta(s.notes);
      if (!invMeta.invoiceNo) {
        out.push({
          ...s,
          invoiceNo: "",
          rateBcv: invMeta.rateBcv,
          rateUsdt: invMeta.rateUsdt,
          sourceSales: [s],
          items: [{
            name: s.product_name || "Producto",
            quantity: Number(s.quantity || 1),
            unit_price: Number(s.unit_price || 0),
            total_usd: Number(s.total_usd || 0)
          }]
        });
        continue;
      }
      if (!map.has(invMeta.invoiceNo)) {
        const grp = {
          ...s,
          invoiceNo: invMeta.invoiceNo,
          rateBcv: invMeta.rateBcv,
          rateUsdt: invMeta.rateUsdt,
          quantity: Number(s.quantity || 0),
          total_usd: Number(s.total_usd || 0),
          profit_usd: Number(s.profit_usd || 0),
          sourceSales: [s],
          items: [{
            name: s.product_name || "Producto",
            quantity: Number(s.quantity || 1),
            unit_price: Number(s.unit_price || 0),
            total_usd: Number(s.total_usd || 0)
          }]
        };
        map.set(invMeta.invoiceNo, grp);
        out.push(grp);
      } else {
        const grp = map.get(invMeta.invoiceNo);
        grp.quantity += Number(s.quantity || 0);
        grp.total_usd = roundCurrency(grp.total_usd + Number(s.total_usd || 0));
        grp.profit_usd = roundCurrency(grp.profit_usd + Number(s.profit_usd || 0));
        grp.sourceSales.push(s);
        grp.items.push({
          name: s.product_name || "Producto",
          quantity: Number(s.quantity || 1),
          unit_price: Number(s.unit_price || 0),
          total_usd: Number(s.total_usd || 0)
        });
        grp.product_name = grp.items.map((it) => `${it.name} (x${it.quantity})`).join(" + ");
      }
    }
    return out;
  }

  function formatPaymentNotesWithMeta(currency, terms, userNotes, deliveryStatus = "", deliveryCost = "", invoiceNo = "", frozenBcv = null, frozenUsdt = null) {
    const curLabel = paymentCurrencyLabels[currency] || currency || "USD";
    const termLabel = paymentTermsLabels[terms] || "Contado";
    const parts = [];
    if (invoiceNo) parts.push(`Factura: ${invoiceNo}`);
    if (Number.isFinite(frozenBcv) && frozenBcv > 0) parts.push(`BCV: ${frozenBcv.toFixed(2)}`);
    if (Number.isFinite(frozenUsdt) && frozenUsdt > 0) parts.push(`USDT: ${frozenUsdt.toFixed(2)}`);
    parts.push(`Pago: ${curLabel} · ${termLabel}`);
    if (deliveryStatus) {
      const trackLabels = { pendiente: "Pendiente", despachado: "Despachado", entregado: "Entregado", devuelto: "Devuelto" };
      const dCost = Number(deliveryCost);
      parts.push(`Tracking: ${trackLabels[deliveryStatus] || deliveryStatus}${Number.isFinite(dCost) && dCost > 0 ? ` · Delivery: $${dCost.toFixed(2)}` : ""}`);
    }
    const tag = parts.map((p) => `[${p}]`).join(" ");
    const clean = String(userNotes || "").trim();
    return clean ? `${tag} ${clean}` : tag;
  }

  function parseSaleTrackingMeta(notes) {
    const raw = String(notes || "");
    const m = raw.match(/\[Tracking:\s*([^·\]]+?)(?:\s*·\s*Delivery:\s*\$?([\d.,]+))?\]/i);
    if (!m) return { status: "", label: "", deliveryCost: 0 };
    const lbl = m[1].trim();
    const status = lbl.toLowerCase();
    const deliveryCost = m[2] ? Number(m[2].replace(",", ".")) || 0 : 0;
    return { status, label: lbl, deliveryCost };
  }

  function updateEmployeeEarningsCard() {
    const card = document.getElementById("employeeEarningsCard");
    if (!card) return;
    if (currentRole !== "employee" && currentRole !== "admin") {
      card.hidden = true;
      return;
    }
    const todayKey = getCaracasDateKey();
    const todaySales = sales.filter((s) => String(s.sale_date || "").slice(0, 10) === todayKey);
    const totalToday = todaySales.reduce((acc, s) => acc + (Number(s.total_usd) || 0), 0);
    const pct = Number.isFinite(employeeCommissionPct) ? employeeCommissionPct : 10;
    const earn = totalToday * (pct / 100);
    const elCount = document.getElementById("empTodayCount");
    const elTotal = document.getElementById("empTodayTotal");
    const elPct = document.getElementById("empCommissionPct");
    const elEarn = document.getElementById("empTodayEarn");
    if (elCount) elCount.textContent = String(todaySales.length);
    if (elTotal) elTotal.textContent = formatUsd(totalToday);
    if (elPct) elPct.textContent = `${pct}%`;
    if (elEarn) elEarn.textContent = formatUsd(earn);
    card.hidden = false;
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSaleLineItems(sale) {
    if (Array.isArray(sale?.items) && sale.items.length > 0) {
      return sale.items.map((it) => {
        const qty = Math.max(1, Number(it.quantity || 1));
        const unit = Number(it.unit_price || 0);
        return {
          name: String(it.name || it.product_name || "Producto"),
          quantity: qty,
          unit_price: unit,
          total_usd: roundCurrency(Number(it.total_usd ?? unit * qty))
        };
      });
    }
    const qty = Math.max(1, Number(sale?.quantity || 1));
    const totalUsd = Number(sale?.total_usd || 0);
    const unit = Number(sale?.unit_price ?? (qty ? totalUsd / qty : 0));
    return [{
      name: String(sale?.product_name || "Producto"),
      quantity: qty,
      unit_price: roundCurrency(unit),
      total_usd: roundCurrency(totalUsd)
    }];
  }

  function formatPromoUsdt(usdValue, overrideUsdR = null, overrideUsdtR = null) {
    const usdR = overrideUsdR || getActiveUsdRate();
    const usdtR = overrideUsdtR || getActiveUsdtRate();
    if (usdR && usdtR) return formatUsdt(Number(usdValue || 0) * (usdR / usdtR));
    return formatUsd(Number(usdValue || 0));
  }

  function getLogoAbsoluteUrl() {
    try {
      return new URL("assets/cctvcomshop-logo.png", window.location.href).href;
    } catch {
      return "assets/cctvcomshop-logo.png";
    }
  }

  let cachedLogoPngDataUrl = null;
  async function loadLogoPngDataUrl() {
    if (cachedLogoPngDataUrl) return cachedLogoPngDataUrl;
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = getLogoAbsoluteUrl();
      });
      const size = 192;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, 0, 0, size, size);
      ctx.restore();
      cachedLogoPngDataUrl = canvas.toDataURL("image/png");
      return cachedLogoPngDataUrl;
    } catch {
      return null;
    }
  }

  function buildReceiptMarkup(sale, format = "pos") {
    const isPos = format === "pos";
    const payMeta = parseSalePaymentMeta(sale.notes);
    const invMeta = parseSaleInvoiceMeta(sale.notes);
    const trackMeta = parseSaleTrackingMeta(sale.notes);
    const invoiceLabel = sale.invoiceNo || invMeta.invoiceNo || String(sale.id || "").slice(0, 8).toUpperCase() || "S/N";
    const ref = escapeHtml(invoiceLabel);
    const lineItems = getSaleLineItems(sale);
    const totalUsd = lineItems.reduce((acc, it) => acc + Number(it.total_usd || 0), 0) || Number(sale.total_usd || 0);
    const delUsd = trackMeta.deliveryCost || 0;
    const grandUsd = totalUsd + delUsd;
    const usdR = sale.rateBcv || invMeta.rateBcv || getActiveUsdRate();
    const usdtR = sale.rateUsdt || invMeta.rateUsdt || getActiveUsdtRate();
    const bsTotal = usdR ? formatBs(grandUsd * usdR) : "—";
    const promoUsdtTxt = formatPromoUsdt(grandUsd, usdR, usdtR);
    const logoUrl = escapeHtml(getLogoAbsoluteUrl());
    const rowsHtml = lineItems.map((it) => {
      const unitTxt = usdR ? formatBs(it.unit_price * usdR) : formatUsd(it.unit_price);
      const subTxt = usdR ? formatBs(it.total_usd * usdR) : formatUsd(it.total_usd);
      return `<tr>
        <td style="border-bottom:1px solid #e5e7eb;padding:5px 3px;text-align:left;vertical-align:top;">${escapeHtml(it.name)}</td>
        <td style="border-bottom:1px solid #e5e7eb;padding:5px 3px;text-align:center;vertical-align:top;">${escapeHtml(it.quantity)}</td>
        <td style="border-bottom:1px solid #e5e7eb;padding:5px 3px;text-align:right;white-space:nowrap;vertical-align:top;">${escapeHtml(unitTxt)}</td>
        <td style="border-bottom:1px solid #e5e7eb;padding:5px 3px;text-align:right;white-space:nowrap;vertical-align:top;"><strong>${escapeHtml(subTxt)}</strong></td>
      </tr>`;
    }).join("");
    return {
      invoiceLabel,
      innerHtml: `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:2px solid #8f0d16;padding-bottom:8px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <img src="${logoUrl}" alt="CCTVComShop" style="width:${isPos ? "36px" : "48px"};height:${isPos ? "36px" : "48px"};border-radius:50%;object-fit:cover;flex-shrink:0;" />
            <div>
              <strong style="font-size:${isPos ? "14px" : "18px"};color:#8f0d16;display:block;line-height:1.15;">CCTVComShop</strong>
              <div style="margin:2px 0 0;font-size:${isPos ? "9.5px" : "11px"};color:#374151;line-height:1.35;">Factura de Venta / Nota de Entrega · <b>#${ref}</b><br>Tel: 0412-7069314<br>Almacén Los Teques, kilómetro 16</div>
            </div>
          </div>
          <small style="white-space:nowrap;color:#4b5563;font-size:${isPos ? "9.5px" : "11px"};">${escapeHtml(formatSaleDate(sale.sale_date))}</small>
        </div>
        <div style="margin-bottom:8px;line-height:1.4;">
          <p style="margin:2px 0;"><strong>Cliente:</strong> ${escapeHtml(sale.customer_name || "Consumidor final")}</p>
          <p style="margin:2px 0;"><strong>Contacto:</strong> ${escapeHtml(sale.customer_contact || "—")}</p>
          <p style="margin:2px 0;"><strong>Pago:</strong> ${escapeHtml(payMeta.currency || "USD")} · ${escapeHtml(payMeta.terms || "Contado")}</p>
          ${trackMeta.label ? `<p style="margin:2px 0;"><strong>Tracking:</strong> ${escapeHtml(trackMeta.label)}</p>` : ""}
        </div>
        <table style="width:100%;border-collapse:collapse;margin:10px 0;">
          <thead>
            <tr>
              <th style="border-bottom:1.5px solid #8f0d16;padding:4px 3px;text-align:left;font-size:${isPos ? "9.5px" : "11px"};color:#8f0d16;">Producto</th>
              <th style="border-bottom:1.5px solid #8f0d16;padding:4px 3px;text-align:center;font-size:${isPos ? "9.5px" : "11px"};color:#8f0d16;">Cant.</th>
              <th style="border-bottom:1.5px solid #8f0d16;padding:4px 3px;text-align:right;font-size:${isPos ? "9.5px" : "11px"};color:#8f0d16;">P. Unit</th>
              <th style="border-bottom:1.5px solid #8f0d16;padding:4px 3px;text-align:right;font-size:${isPos ? "9.5px" : "11px"};color:#8f0d16;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        ${delUsd > 0 ? `<p style="text-align:right;margin:2px 0;font-size:10.5px;">Delivery: ${escapeHtml(usdR ? formatBs(delUsd * usdR) : formatUsd(delUsd))}</p>` : ""}
        <p style="font-size:${isPos ? "13px" : "16px"};font-weight:800;text-align:right;margin:8px 0 4px;color:#111;">TOTAL (BCV): ${escapeHtml(bsTotal)}</p>
        <div style="margin:6px 0 0;padding:7px 9px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:7px;text-align:right;">
          <span style="display:block;font-size:9.5px;font-weight:700;color:#166534;letter-spacing:.03em;text-transform:uppercase;">Oferta pago en divisa / USDT</span>
          <strong style="display:block;font-size:${isPos ? "12.5px" : "15px"};color:#15803d;margin-top:1px;">${escapeHtml(promoUsdtTxt)}</strong>
        </div>
        <div style="margin-top:${isPos ? "16px" : "28px"};border-top:1px dashed #6b7280;padding-top:5px;text-align:center;font-size:9.5px;color:#4b5563;">Firma conforme / Recibido</div>
      `
    };
  }

  let printStudioSale = null;
  let printStudioFormat = "pos";
  const printStudioModal = document.getElementById("printStudioModal");
  const printStudioBackdrop = document.getElementById("printStudioBackdrop");
  const printStudioPaper = document.getElementById("printStudioPaper");
  const printStudioBadge = document.getElementById("printStudioBadge");
  const printStudioRef = document.getElementById("printStudioRef");
  const printStudioFormatPos = document.getElementById("printStudioFormatPos");
  const printStudioFormatLetter = document.getElementById("printStudioFormatLetter");
  const cctvSilentPrintFrame = document.getElementById("cctvSilentPrintFrame");

  function renderPrintStudioPreview() {
    if (!printStudioSale || !printStudioPaper) return;
    const isPos = printStudioFormat === "pos";
    const { invoiceLabel, innerHtml } = buildReceiptMarkup(printStudioSale, printStudioFormat);
    printStudioPaper.className = `print-studio-paper ${isPos ? "is-pos" : "is-letter"}`;
    printStudioPaper.innerHTML = innerHtml;
    if (printStudioRef) printStudioRef.textContent = `N° Factura: ${invoiceLabel}`;
    if (printStudioBadge) {
      printStudioBadge.textContent = isPos
        ? "VISTA PREVIA EN VIVO · TICKET TÉRMICO 80MM"
        : "VISTA PREVIA EN VIVO · HOJA CARTA / A4";
    }
    if (printStudioFormatPos) {
      printStudioFormatPos.classList.toggle("is-active", isPos);
      printStudioFormatPos.setAttribute("aria-pressed", String(isPos));
    }
    if (printStudioFormatLetter) {
      printStudioFormatLetter.classList.toggle("is-active", !isPos);
      printStudioFormatLetter.setAttribute("aria-pressed", String(!isPos));
    }
  }

  function openPrintStudio(sale, format = "pos") {
    if (!sale) return;
    printStudioSale = sale;
    printStudioFormat = format === "letter" ? "letter" : "pos";
    renderPrintStudioPreview();
    if (printStudioBackdrop) printStudioBackdrop.hidden = false;
    if (printStudioModal) printStudioModal.hidden = false;
  }

  function closePrintStudio() {
    if (printStudioModal) printStudioModal.hidden = true;
    if (printStudioBackdrop) printStudioBackdrop.hidden = true;
  }

  function printReceiptViaIframe(sale, format = "pos") {
    if (!sale) return;
    const isPos = format === "pos";
    const { invoiceLabel, innerHtml } = buildReceiptMarkup(sale, format);
    const frame = cctvSilentPrintFrame;
    if (!frame || !frame.contentWindow) {
      downloadDeliveryNotePdf(sale, format);
      return;
    }
    const doc = frame.contentWindow.document;
    doc.open();
    doc.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>CCTVComShop Factura ${escapeHtml(invoiceLabel)}</title>
      <style>
        @page{margin:0;size:${isPos ? "80mm auto" : "auto"};}
        body{font-family:Arial,sans-serif;color:#111;margin:0;padding:${isPos ? "3mm" : "12mm"};font-size:${isPos ? "10.5px" : "12px"};background:#fff;}
        .wrap{width:${isPos ? "74mm" : "180mm"};max-width:100%;margin:0 auto;}
      </style></head><body><div class="wrap">${innerHtml}</div></body></html>`);
    doc.close();
    const img = doc.querySelector("img");
    const fire = () => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch {}
    };
    if (img && !img.complete) {
      let done = false;
      const once = () => { if (!done) { done = true; setTimeout(fire, 120); } };
      img.addEventListener("load", once);
      img.addEventListener("error", once);
      setTimeout(once, 900);
    } else {
      setTimeout(fire, 150);
    }
  }

  printStudioFormatPos?.addEventListener("click", () => {
    printStudioFormat = "pos";
    renderPrintStudioPreview();
  });
  printStudioFormatLetter?.addEventListener("click", () => {
    printStudioFormat = "letter";
    renderPrintStudioPreview();
  });
  document.getElementById("printStudioPdfBtn")?.addEventListener("click", async () => {
    if (printStudioSale) await downloadDeliveryNotePdf(printStudioSale, printStudioFormat);
  });
  document.getElementById("printStudioDirectBtn")?.addEventListener("click", () => {
    if (printStudioSale) printReceiptViaIframe(printStudioSale, printStudioFormat);
  });
  document.getElementById("printStudioClose")?.addEventListener("click", closePrintStudio);
  document.getElementById("printStudioCancelBtn")?.addEventListener("click", closePrintStudio);
  printStudioBackdrop?.addEventListener("click", closePrintStudio);

  function printDeliveryNote(sale, format = "pos") {
    openPrintStudio(sale, format);
  }

  async function downloadDeliveryNotePdf(sale, format = "pos") {
    const jsPDFCtor = window.jspdf?.jsPDF;
    if (!jsPDFCtor) {
      setMessage(postSaleMessage, "No se pudo cargar el generador PDF.", "error");
      return;
    }
    const isPos = format === "pos";
    const payMeta = parseSalePaymentMeta(sale.notes);
    const invMeta = parseSaleInvoiceMeta(sale.notes);
    const trackMeta = parseSaleTrackingMeta(sale.notes);
    const ref = sale.invoiceNo || invMeta.invoiceNo || String(sale.id || "").slice(0, 8).toUpperCase() || "S/N";
    const lineItems = getSaleLineItems(sale);
    const totalUsd = lineItems.reduce((acc, it) => acc + Number(it.total_usd || 0), 0) || Number(sale.total_usd || 0);
    const delUsd = trackMeta.deliveryCost || 0;
    const grandUsd = totalUsd + delUsd;
    const usdR = sale.rateBcv || invMeta.rateBcv || getActiveUsdRate();
    const usdtR = sale.rateUsdt || invMeta.rateUsdt || getActiveUsdtRate();
    const bsTotal = usdR ? formatBs(grandUsd * usdR) : "—";
    const promoUsdtTxt = formatPromoUsdt(grandUsd, usdR, usdtR);

    try {
      const estHeight = Math.max(125, 88 + lineItems.length * 10);
      const doc = isPos
        ? new jsPDFCtor({ orientation: "portrait", unit: "mm", format: [80, estHeight] })
        : new jsPDFCtor({ orientation: "portrait", unit: "mm", format: "letter" });
      const pageW = doc.internal.pageSize.getWidth();
      const m = isPos ? 4.5 : 14;
      let y = isPos ? 8 : 16;

      const logoData = await loadLogoPngDataUrl();
      if (logoData) {
        const logoSz = isPos ? 10 : 15;
        doc.addImage(logoData, "PNG", m, y - 3, logoSz, logoSz);
      }
      const tx = logoData ? m + (isPos ? 12 : 18) : m;
      doc.setTextColor(143, 13, 22);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(isPos ? 10.5 : 15);
      doc.text("CCTVComShop", tx, y + 1);
      doc.setTextColor(55, 65, 81);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(isPos ? 6.8 : 9);
      doc.text(`Factura de Venta · #${ref}`, tx, y + (isPos ? 4.5 : 5.5));
      doc.text("Tel: 0412-7069314 · Almacén Los Teques, km 16", tx, y + (isPos ? 7.8 : 9.8));
      if (!isPos) {
        doc.text(formatSaleDate(sale.sale_date), pageW - m, y + 1, { align: "right" });
      }
      y += isPos ? 11.5 : 14;
      if (isPos) {
        doc.setFontSize(6.8);
        doc.text(`Fecha: ${formatSaleDate(sale.sale_date)}`, m, y);
        y += 3;
      }

      doc.setDrawColor(143, 13, 22);
      doc.setLineWidth(0.5);
      doc.line(m, y, pageW - m, y);
      y += isPos ? 4.5 : 6;

      doc.setTextColor(17, 24, 39);
      doc.setFontSize(isPos ? 7.4 : 9.5);
      doc.text(`Cliente: ${sale.customer_name || "Consumidor final"}`, m, y); y += isPos ? 3.8 : 4.8;
      doc.text(`Contacto: ${sale.customer_contact || "—"}`, m, y); y += isPos ? 3.8 : 4.8;
      doc.text(`Pago: ${payMeta.currency || "USD"} · ${payMeta.terms || "Contado"}`, m, y); y += isPos ? 5 : 7;

      const colQty = isPos ? pageW - 35 : pageW - 76;
      const colUnit = isPos ? pageW - 19 : pageW - 44;
      const colSub = pageW - m;
      const maxNameW = isPos ? (colQty - m - 5) : (colQty - m - 12);

      doc.setFillColor(248, 244, 244);
      doc.rect(m, y - 3.5, pageW - m * 2, isPos ? 5.2 : 6.8, "F");
      doc.setFont("helvetica", "bold");
      doc.setTextColor(143, 13, 22);
      doc.setFontSize(isPos ? 6.8 : 8.5);
      doc.text("Producto", m + 1, y);
      doc.text("Cant.", colQty, y, { align: "center" });
      doc.text("P. Unit", colUnit, y, { align: "right" });
      doc.text("Subtotal", colSub, y, { align: "right" });
      y += isPos ? 4.8 : 6.5;

      doc.setFont("helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      doc.setFontSize(isPos ? 7 : 9);
      for (const it of lineItems) {
        if (!isPos && y > 245) { doc.addPage(); y = 18; }
        const nameLines = doc.splitTextToSize(it.name, maxNameW);
        doc.text(nameLines, m + 1, y);
        doc.text(String(it.quantity), colQty, y, { align: "center" });
        doc.text(usdR ? formatBs(it.unit_price * usdR) : formatUsd(it.unit_price), colUnit, y, { align: "right" });
        doc.text(usdR ? formatBs(it.total_usd * usdR) : formatUsd(it.total_usd), colSub, y, { align: "right" });
        y += Math.max(isPos ? 4.5 : 5.8, nameLines.length * (isPos ? 3.3 : 4.2) + 1.4);
      }

      y += 1.5;
      doc.setDrawColor(209, 213, 219);
      doc.line(m, y, pageW - m, y);
      y += isPos ? 4.8 : 6.5;
      if (delUsd > 0) {
        doc.setFontSize(isPos ? 7.2 : 9);
        doc.text(`Delivery: ${usdR ? formatBs(delUsd * usdR) : formatUsd(delUsd)}`, pageW - m, y, { align: "right" });
        y += isPos ? 4.2 : 5.5;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(isPos ? 9.5 : 13);
      doc.text(`TOTAL (BCV): ${bsTotal}`, pageW - m, y, { align: "right" });
      y += isPos ? 6.5 : 8.5;

      const boxW = isPos ? (pageW - m * 2) : 78;
      const boxX = pageW - m - boxW;
      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(187, 247, 208);
      doc.roundedRect(boxX, y - 4, boxW, isPos ? 11.5 : 13.5, 2, 2, "FD");
      doc.setFontSize(isPos ? 6.5 : 7.5);
      doc.setTextColor(22, 101, 52);
      doc.text("OFERTA PAGO EN DIVISA / USDT", pageW - m - 2, y - 0.2, { align: "right" });
      doc.setFontSize(isPos ? 9 : 11.5);
      doc.setTextColor(21, 128, 61);
      doc.text(promoUsdtTxt, pageW - m - 2, y + (isPos ? 4.6 : 5.5), { align: "right" });

      doc.save(`cctvcomshop-${isPos ? "ticket-80mm" : "factura"}-${ref}.pdf`);
    } catch (err) {
      setMessage(postSaleMessage, `No se pudo generar el PDF (${err?.message || "error"}).`, "error");
    }
  }

  function openSaleInvoice(sale) {
    if (!saleInvoiceModal) return;
    activeInvoiceSale = sale;
    const invMeta = parseSaleInvoiceMeta(sale.notes);
    const shortRef = sale.invoiceNo || invMeta.invoiceNo || String(sale.id || "").slice(0, 8).toUpperCase() || "S/N";
    const payMeta = parseSalePaymentMeta(sale.notes);
    const usdR = sale.rateBcv || invMeta.rateBcv || getActiveUsdRate();
    const usdtR = sale.rateUsdt || invMeta.rateUsdt || getActiveUsdtRate();
    invoiceRefCode.textContent = shortRef;
    invoiceDate.textContent = formatSaleDate(sale.sale_date);
    invoiceChannel.textContent = saleChannelLabels[sale.channel] || sale.channel || "Sin especificar";
    if (invoicePaymentMeta) {
      invoicePaymentMeta.textContent = payMeta.currency ? `${payMeta.currency} · ${payMeta.terms}` : "No especificado";
    }
    invoiceStatusBadge.textContent = saleStatusLabels[sale.status] || sale.status;
    invoiceStatusBadge.dataset.status = sale.status;
    invoiceBuyerName.textContent = sale.customer_name || "Consumidor final";
    invoiceBuyerContact.textContent = sale.customer_contact || "Sin contacto";

    invoiceItemsBody.replaceChildren();
    const lineItems = getSaleLineItems(sale);
    for (const it of lineItems) {
      const row = document.createElement("tr");
      const prodCell = document.createElement("td");
      prodCell.textContent = it.name || "Producto";
      const qtyCell = document.createElement("td");
      qtyCell.textContent = String(it.quantity || 0);
      const unitCell = document.createElement("td");
      unitCell.textContent = usdR ? `${formatBs(it.unit_price * usdR)} · ${formatPromoUsdt(it.unit_price, usdR, usdtR)}` : formatUsd(it.unit_price);
      const totalCell = document.createElement("td");
      totalCell.textContent = usdR ? `${formatBs(it.total_usd * usdR)} · ${formatPromoUsdt(it.total_usd, usdR, usdtR)}` : formatUsd(it.total_usd);
      row.append(prodCell, qtyCell, unitCell, totalCell);
      invoiceItemsBody.append(row);
    }

    const totalUsdVal = Number(sale.total_usd || 0);
    invoiceGrandTotal.replaceChildren();
    const bsSpan = document.createElement("span");
    bsSpan.textContent = usdR ? formatBs(totalUsdVal * usdR) : formatUsd(totalUsdVal);
    const usdtSub = document.createElement("small");
    usdtSub.textContent = `Oferta pago en divisa / USDT: ${formatPromoUsdt(totalUsdVal, usdR, usdtR)}`;
    invoiceGrandTotal.append(bsSpan, usdtSub);
    invoiceProfit.textContent = formatUsd(Number(sale.profit_usd || 0));
    const hasNotes = Boolean(payMeta.cleanNotes);
    invoiceNotesWrap.hidden = !hasNotes;
    if (hasNotes) invoiceNotes.textContent = payMeta.cleanNotes;

    const contactDigits = String(sale.customer_contact || "").replace(/\D+/g, "");
    if (contactDigits.length >= 7) {
      const priceBs = usdR ? formatBs(totalUsdVal * usdR) : formatUsd(totalUsdVal);
      const promoTxt = formatPromoUsdt(totalUsdVal, usdR, usdtR);
      const itemsTxt = lineItems.map((it) => `${it.name} × ${it.quantity}`).join(", ");
      const waText = `Hola ${sale.customer_name || ""}, te compartimos tu Factura de Venta CCTVComShop.\nN° Factura: ${shortRef}\nProductos: ${itemsTxt}\nTotal (BCV): ${priceBs}\nOferta pago en divisa / USDT: ${promoTxt}\nFecha: ${formatSaleDate(sale.sale_date)}`;
      invoiceWhatsappLink.href = `https://wa.me/${contactDigits}?text=${encodeURIComponent(waText)}`;
      invoiceWhatsappLink.hidden = false;
    } else {
      invoiceWhatsappLink.hidden = true;
    }

    saleInvoiceBackdrop.hidden = false;
    saleInvoiceModal.hidden = false;
    saleInvoiceClose.focus();
  }

  function closeSaleInvoice() {
    if (!saleInvoiceModal) return;
    saleInvoiceModal.hidden = true;
    saleInvoiceBackdrop.hidden = true;
    activeInvoiceSale = null;
  }

  function printSaleInvoice() {
    if (!activeInvoiceSale) return;
    openPrintStudio(activeInvoiceSale, "pos");
  }

  function exportHistoryCsv() {
    const rows = getFilteredHistorySales();
    if (!rows.length) {
      setMessage(dashboardMessage, "No hay ventas en el filtro actual para exportar.", "error");
      return;
    }
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = ["Fecha", "Ref", "Producto", "Cliente", "Contacto", "Cantidad", "Precio unitario USD", "Total USD", "Ganancia USD", "Canal", "Estado", "Notas"];
    const csvLines = [headers.map(escapeCsv).join(",")];
    for (const sale of rows) {
      csvLines.push([
        sale.sale_date,
        String(sale.id || "").slice(0, 8).toUpperCase(),
        sale.product_name || "",
        sale.customer_name || "",
        sale.customer_contact || "",
        sale.quantity || 0,
        Number(sale.unit_price || 0).toFixed(2),
        Number(sale.total_usd || 0).toFixed(2),
        Number(sale.profit_usd || 0).toFixed(2),
        saleChannelLabels[sale.channel] || sale.channel || "",
        saleStatusLabels[sale.status] || sale.status || "",
        sale.notes || ""
      ].map(escapeCsv).join(","));
    }
    const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cctvcomshop-ventas-${activeHistoryPeriod}-${getCaracasDateKey()}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMessage(dashboardMessage, `Historial exportado (${rows.length} venta(s)).`, "success");
  }

  function renderSalesHistory() {
    if (!historySalesTable) return;
    const range = getHistoryRange(activeHistoryPeriod);
    historyPeriodLabel.textContent = range.label;
    const filteredSales = getFilteredHistorySales();
    const groupedInvoices = groupSalesIntoInvoices(filteredSales);

    const totalUnits = filteredSales.reduce((sum, sale) => sum + Number(sale.quantity || 0), 0);
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + Number(sale.total_usd || 0), 0);
    const totalProfit = filteredSales.reduce((sum, sale) => sum + Number(sale.profit_usd || 0), 0);

    historySaleCount.textContent = String(groupedInvoices.length);
    historyUnitsSold.textContent = String(totalUnits);
    setDualAmount(historyRevenue, totalRevenue);
    setDualAmount(historyProfit, totalProfit);

    historySalesTable.replaceChildren();
    historyEmptyState.hidden = groupedInvoices.length > 0;
    if (historyTableWrap) historyTableWrap.hidden = groupedInvoices.length === 0;

    for (const sale of groupedInvoices) {
      const row = document.createElement("tr");
      const dateCell = document.createElement("td");
      const invCode = sale.invoiceNo || String(sale.id || "").slice(0, 8).toUpperCase() || "S/N";
      const invStrong = document.createElement("strong");
      invStrong.style.display = "block";
      invStrong.style.color = "var(--accent)";
      invStrong.style.fontSize = "11px";
      invStrong.textContent = invCode;
      const dateSmall = document.createElement("small");
      dateSmall.textContent = formatSaleDate(sale.sale_date);
      dateCell.append(invStrong, dateSmall);

      const productCell = document.createElement("td");
      productCell.textContent = sale.product_name || "Producto";
      const customerCell = document.createElement("td");
      customerCell.textContent = sale.customer_name || "—";
      const qtyCell = document.createElement("td");
      qtyCell.textContent = String(sale.quantity || 0);
      const channelCell = document.createElement("td");
      const payMeta = parseSalePaymentMeta(sale.notes);
      const channelLabel = saleChannelLabels[sale.channel] || sale.channel || "—";
      const isCreditPending = payMeta.terms === "Crédito" && sale.status !== "completed";
      channelCell.textContent = payMeta.currency ? `${channelLabel} · ${payMeta.currency} (${payMeta.terms})` : channelLabel;
      if (isCreditPending) {
        const creditBadge = document.createElement("span");
        creditBadge.className = "sale-status";
        creditBadge.dataset.status = "warranty";
        creditBadge.style.marginLeft = "6px";
        creditBadge.textContent = "Por cobrar";
        channelCell.append(creditBadge);
      }
      const statusCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "sale-status";
      badge.dataset.status = sale.status;
      badge.textContent = saleStatusLabels[sale.status] || sale.status;
      statusCell.append(badge);
      const totalCell = document.createElement("td");
      const usdR = sale.rateBcv || getActiveUsdRate();
      const usdtR = sale.rateUsdt || getActiveUsdtRate();
      const totUsd = Number(sale.total_usd || 0);
      const bsPrimary = document.createElement("span");
      bsPrimary.className = "dual-primary";
      bsPrimary.style.fontWeight = "700";
      bsPrimary.textContent = usdR ? formatBs(totUsd * usdR) : formatUsd(totUsd);
      const usdtSecondary = document.createElement("small");
      usdtSecondary.className = "dual-secondary";
      usdtSecondary.style.display = "block";
      usdtSecondary.textContent = `Oferta: ${formatPromoUsdt(totUsd, usdR, usdtR)}`;
      totalCell.append(bsPrimary, usdtSecondary);
      const actionsCell = document.createElement("td");

      const actions = document.createElement("div");
      actions.className = "history-row-actions";
      const invoiceBtn = document.createElement("button");
      invoiceBtn.type = "button";
      invoiceBtn.textContent = "Factura";
      invoiceBtn.addEventListener("click", () => openSaleInvoice(sale));
      const returnBtn = document.createElement("button");
      returnBtn.type = "button";
      returnBtn.className = "return-button";
      returnBtn.textContent = "Devolver";
      returnBtn.addEventListener("click", async () => {
        const list = Array.isArray(sale.sourceSales) && sale.sourceSales.length > 0 ? sale.sourceSales : [sale];
        if (list.length === 1) {
          await deleteSale(list[0]);
          return;
        }
        if (!window.confirm(`¿Devolver la factura ${invCode} (${list.length} productos)? Se restaurará el inventario de todos.`)) return;
        setMessage(postSaleMessage, "Devolviendo factura…");
        for (const s of list) {
          const { error } = await supabaseClient.rpc("delete_sale", { sale_id: s.id });
          if (error) {
            setMessage(postSaleMessage, `No se pudo devolver ${s.product_name}: ${error.message}`, "error");
            return;
          }
        }
        await Promise.all([loadProducts(), loadSales()]);
        broadcastLiveSync("catalog");
        setMessage(postSaleMessage, `Factura ${invCode} devuelta y stock restaurado.`, "success");
      });
      actions.append(invoiceBtn, returnBtn);
      actionsCell.append(actions);
      row.append(dateCell, productCell, customerCell, qtyCell, channelCell, statusCell, totalCell, actionsCell);
      historySalesTable.append(row);
    }
  }

  function renderSales() {
    salesList.replaceChildren();
    salesEmpty.hidden = sales.length > 0;
    renderClients();
    renderSalesHistory();
    renderDashboardMetrics();
    updateEmployeeEarningsCard();
    if (currentRole === "admin") renderCashflow();

    for (const sale of sales) {
      const card = document.createElement("article");
      card.className = "sale-card";
      const header = document.createElement("div");
      header.className = "sale-card-header";
      const titleWrap = document.createElement("div");
      const title = document.createElement("div");
      title.className = "sale-card-name";
      title.textContent = sale.product_name || "Producto";
      const meta = document.createElement("div");
      meta.className = "sale-card-meta";
      meta.textContent = `${sale.customer_name} · ${sale.quantity} unidad(es) · ${formatUsd(Number(sale.total_usd))} · ${formatSaleDate(sale.sale_date)}${sale.customer_contact ? ` · ${sale.customer_contact}` : ""}`;
      titleWrap.append(title, meta);
      const status = document.createElement("span");
      status.className = "sale-status";
      status.dataset.status = sale.status;
      status.textContent = saleStatusLabels[sale.status] || sale.status;
      header.append(titleWrap, status);

      if (sale.notes) {
        const notes = document.createElement("div");
        notes.className = "sale-card-meta";
        notes.textContent = sale.notes;
        card.append(header, notes);
      } else {
        card.append(header);
      }

      const trackMeta = parseSaleTrackingMeta(sale.notes);
      if (trackMeta.label) {
        const trBadge = document.createElement("span");
        trBadge.className = "sale-tracking-badge";
        trBadge.dataset.track = trackMeta.status;
        trBadge.textContent = `🚚 ${trackMeta.label}${trackMeta.deliveryCost > 0 ? ` · Delivery ${formatUsd(trackMeta.deliveryCost)}` : ""}`;
        card.append(trBadge);
      }

      const printRow = document.createElement("div");
      printRow.className = "sale-print-row";
      const btnLetter = document.createElement("button");
      btnLetter.type = "button";
      btnLetter.textContent = "🖨 Nota Carta";
      btnLetter.addEventListener("click", () => printDeliveryNote(sale, "letter"));
      const btnPos = document.createElement("button");
      btnPos.type = "button";
      btnPos.textContent = "🧾 Ticket POS";
      btnPos.addEventListener("click", () => printDeliveryNote(sale, "pos"));
      printRow.append(btnLetter, btnPos);
      card.append(printRow);

      const actions = document.createElement("div");
      actions.className = "sale-card-actions";
      const statusSelect = document.createElement("select");
      statusSelect.setAttribute("aria-label", `Estado de la venta de ${sale.product_name || "producto"}`);
      for (const [value, label] of Object.entries(saleStatusLabels)) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        statusSelect.append(option);
      }
      statusSelect.value = sale.status;
      statusSelect.addEventListener("change", () => updateSaleStatus(sale.id, statusSelect.value));
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Eliminar";
      deleteButton.addEventListener("click", () => deleteSale(sale));
      actions.append(statusSelect, deleteButton);
      card.append(actions);
      salesList.append(card);
    }
  }

  function renderOrdersInventoryTable() {
    if (!ordersInventoryTable) return;
    ordersInventoryTable.replaceChildren();
    if (ordersInventoryEmpty) ordersInventoryEmpty.hidden = products.length > 0;
    const wrap = ordersInventoryTable.closest(".table-wrap");
    if (wrap) wrap.hidden = products.length === 0;

    for (const product of products) {
      const row = document.createElement("tr");
      const prodCell = document.createElement("td");
      prodCell.className = "product-cell";
      const images = getProductImages(product);
      if (images.length > 0) {
        const img = document.createElement("img");
        img.className = "product-thumbnail";
        img.src = images[0];
        img.alt = "";
        img.loading = "lazy";
        prodCell.append(img);
      } else {
        const ph = document.createElement("span");
        ph.className = "product-thumbnail image-placeholder";
        ph.textContent = "—";
        prodCell.append(ph);
      }
      const txt = document.createElement("span");
      txt.className = "product-cell-text";
      const nm = document.createElement("span");
      nm.className = "product-name";
      nm.textContent = product.name;
      txt.append(nm);
      prodCell.append(txt);

      const catCell = document.createElement("td");
      catCell.textContent = getCategoryName(product);
      const costCell = document.createElement("td");
      setDualCell(costCell, Number(product.cost || 0));
      const priceCell = document.createElement("td");
      setDualCell(priceCell, Number(product.price || 0));
      const stockCell = document.createElement("td");
      const stockBadge = document.createElement("span");
      const stockNum = Number(product.stock || 0);
      stockBadge.className = `sale-status${stockNum === 0 ? " is-out" : ""}`;
      if (stockNum === 0) stockBadge.dataset.status = "warranty";
      else if (stockNum <= 3) stockBadge.dataset.status = "follow_up";
      stockBadge.textContent = stockNum === 0 ? "Agotado (0)" : String(stockNum);
      stockCell.append(stockBadge);
      const totalCostCell = document.createElement("td");
      setDualCell(totalCostCell, Number(product.cost || 0) * stockNum);
      const marginCell = document.createElement("td");
      setDualCell(marginCell, (Number(product.price || 0) - Number(product.cost || 0)) * stockNum);
      const actCell = document.createElement("td");
      if (currentRole === "admin") {
        const acts = document.createElement("div");
        acts.className = "row-actions";
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Editar";
        editBtn.addEventListener("click", () => beginEdit(product));
        acts.append(editBtn);
        actCell.append(acts);
      } else {
        actCell.textContent = "—";
      }
      row.append(prodCell, catCell, costCell, priceCell, stockCell, totalCostCell, marginCell, actCell);
      ordersInventoryTable.append(row);
    }
  }

  function renderOrders(orders) {
    ordersList.replaceChildren();
    const pendingOrders = orders.filter((order) => order.status === "pending");
    ordersEmpty.hidden = pendingOrders.length > 0;
    for (const id of ["pendingOrderCount", "notificationCount"]) {
      const badge = document.getElementById(id);
      badge.textContent = String(pendingOrders.length);
      badge.hidden = pendingOrders.length === 0;
    }

    for (const order of pendingOrders) {
      const card = document.createElement("article");
      card.className = "order-card";
      const heading = document.createElement("h3");
      heading.textContent = `${order.customer_name} · ${formatUsd(Number(order.amount))}`;
      const details = document.createElement("p");
      details.textContent = `${order.customer_contact} · ${order.delivery_address} · ${order.bank_name} · Ref. ${order.bank_reference} · ${formatSaleDate(order.payment_date)}`;
      const productsList = document.createElement("p");
      productsList.textContent = (order.payment_order_items || [])
        .map((item) => `${item.product_name} × ${item.quantity} (${formatUsd(Number(item.line_total))})`)
        .join(" · ");

      const actions = document.createElement("div");
      actions.className = "order-actions";
      const proofButton = document.createElement("button");
      proofButton.className = "button button-secondary";
      proofButton.type = "button";
      proofButton.textContent = "Ver comprobante";
      proofButton.addEventListener("click", () => openOrderProof(order.proof_path, proofButton));
      const approveButton = document.createElement("button");
      approveButton.className = "button button-primary";
      approveButton.type = "button";
      approveButton.textContent = "Aprobar pago";
      approveButton.addEventListener("click", () => reviewOrder(order, "approved"));
      const rejectButton = document.createElement("button");
      rejectButton.className = "button button-danger";
      rejectButton.type = "button";
      rejectButton.textContent = "Rechazar";
      rejectButton.addEventListener("click", () => reviewOrder(order, "rejected"));
      actions.append(proofButton, approveButton, rejectButton);
      card.append(heading, details, productsList, actions);
      ordersList.append(card);
    }
  }

  async function loadOrders() {
    setMessage(ordersMessage, "Cargando pedidos…");
    // Si se cambia a JSON/API local, conservar aquí los campos usados por renderOrders y las métricas.
    const { data, error } = await supabaseClient.from("payment_orders")
      .select("id, user_id, customer_name, customer_contact, delivery_address, bank_name, bank_reference, payment_date, amount, proof_path, status, created_at, payment_order_items(product_name, quantity, line_total)")
      .order("created_at", { ascending: true });
    if (error) {
      orders = [];
      renderDashboardMetrics();
      setMessage(ordersMessage, `No se pudieron cargar los pedidos: ${error.message}`, "error");
      return;
    }
    orders = data || [];
    renderOrders(orders);
    renderDashboardMetrics();
    setMessage(ordersMessage, "");
  }

  async function openOrderProof(path, button) {
    const proofWindow = window.open("about:blank", "_blank");
    if (!proofWindow) {
      setMessage(ordersMessage, "Permite las ventanas emergentes para abrir el comprobante.", "error");
      return;
    }
    proofWindow.opener = null;
    button.disabled = true;
    const { data, error } = await supabaseClient.storage.from("payment-proofs").createSignedUrl(path, 300);
    button.disabled = false;
    if (error) {
      proofWindow.close();
      setMessage(ordersMessage, `No se pudo abrir el comprobante: ${error.message}`, "error");
      return;
    }
    proofWindow.location.href = data.signedUrl;
  }

  async function reviewOrder(order, decision) {
    const action = decision === "approved" ? "aprobar el pago" : "rechazar el pedido";
    if (!window.confirm(`¿Confirmas ${action} del pedido ${order.id}?`)) return;
    const notes = window.prompt("Nota para el registro (opcional):", "") || "";
    setMessage(ordersMessage, "Actualizando pedido…");
    const { error } = await supabaseClient.rpc("review_payment_order", {
      order_id: order.id,
      decision,
      notes
    });
    if (error) {
      setMessage(ordersMessage, `No se pudo revisar el pedido: ${error.message}`, "error");
      return;
    }
    await Promise.all([loadOrders(), loadProducts(), loadSales()]);
    broadcastLiveSync("all");
    setMessage(ordersMessage, decision === "approved" ? "Pago aprobado y venta registrada." : "Pedido rechazado.", "success");
  }

  function getCategoryName(product) {
    return product.category === "other"
      ? product.category_other || "Otra"
      : categoryLabels[product.category] || "Sin categoría";
  }

  function getProductImages(product) {
    const urls = [];
    if (product?.image_url) urls.push(product.image_url);
    if (Array.isArray(product?.gallery_urls)) {
      for (const url of product.gallery_urls) {
        if (url && !urls.includes(url)) urls.push(url);
      }
    }
    return urls;
  }

  function buildWhatsappUrl(product, option = "bcv") {
    const rawPhone = String(window.CCTVSHOP_WHATSAPP_PHONE || "").replace(/\D+/g, "");
    const priceUsd = Number(product.price || 0);
    const usdR = getActiveUsdRate();
    const usdtR = getActiveUsdtRate();
    let optionLine = `Precio del producto (BCV): ${formatUsd(priceUsd)}${usdR ? ` (${formatBs(priceUsd * usdR)})` : ""}`;
    if (option === "usdt") {
      const promoUsdt = usdR && usdtR ? formatUsdt(priceUsd * (usdR / usdtR)) : formatUsd(priceUsd);
      optionLine = `Precio promo (Divisa / USDT): ${promoUsdt}`;
    }
    const text = `Hola, quiero comprar: ${product.name}\nOpción elegida: ${optionLine}\n¿Está disponible?`;
    return rawPhone ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(text)}` : "#";
  }

  function applyPurchaseOptionSelection(option) {
    selectedPurchaseOption = option === "usdt" ? "usdt" : "bcv";
    if (detailOptionBcv) {
      const active = selectedPurchaseOption === "bcv";
      detailOptionBcv.classList.toggle("is-selected", active);
      detailOptionBcv.setAttribute("aria-checked", String(active));
    }
    if (detailOptionUsdt) {
      const active = selectedPurchaseOption === "usdt";
      detailOptionUsdt.classList.toggle("is-selected", active);
      detailOptionUsdt.setAttribute("aria-checked", String(active));
    }
    if (detailProduct && detailBuyWhatsapp) {
      detailBuyWhatsapp.href = buildWhatsappUrl(detailProduct, selectedPurchaseOption);
      detailBuyWhatsapp.textContent = selectedPurchaseOption === "usdt"
        ? "Comprar en Divisa / USDT por WhatsApp"
        : "Comprar a tasa BCV por WhatsApp";
    }
  }

  function isVideoUrl(url) {
    return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(String(url || ""));
  }

  function updateDetailImageView() {
    if (!detailMainImage || !detailMediaPlaceholder || !detailThumbs) return;
    const hasMedia = detailImages.length > 0;
    const currentUrl = hasMedia ? detailImages[detailImageIndex] : "";
    const isVideo = hasMedia && isVideoUrl(currentUrl);

    if (detailMainVideo) {
      if (isVideo) {
        detailMainVideo.hidden = false;
        if (detailMainVideo.src !== currentUrl) detailMainVideo.src = currentUrl;
      } else {
        detailMainVideo.pause();
        detailMainVideo.removeAttribute("src");
        detailMainVideo.hidden = true;
      }
    }

    detailMainImage.hidden = !hasMedia || isVideo;
    detailMediaPlaceholder.hidden = hasMedia;
    if (hasMedia && !isVideo) {
      detailMainImage.src = currentUrl;
      detailMainImage.alt = detailProduct?.name || "Producto";
    } else {
      detailMainImage.removeAttribute("src");
    }

    const multiple = detailImages.length > 1;
    detailPrevImage.hidden = false;
    detailNextImage.hidden = false;
    detailPrevImage.disabled = !multiple;
    detailNextImage.disabled = !multiple;

    detailThumbs.replaceChildren();
    if (detailThumbsEmpty) detailThumbsEmpty.hidden = detailImages.length > 1;
    detailImages.forEach((url, index) => {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = `detail-thumb-btn${index === detailImageIndex ? " is-active" : ""}`;
      thumbBtn.setAttribute("aria-label", isVideoUrl(url) ? `Ver video ${index + 1}` : `Ver imagen ${index + 1}`);
      if (isVideoUrl(url)) {
        const vid = document.createElement("video");
        vid.src = url;
        vid.muted = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        const badge = document.createElement("span");
        badge.className = "detail-video-badge";
        badge.textContent = "▶";
        thumbBtn.append(vid, badge);
      } else {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "";
        thumbBtn.append(img);
      }
      thumbBtn.addEventListener("click", () => {
        detailImageIndex = index;
        updateDetailImageView();
      });
      detailThumbs.append(thumbBtn);
    });
  }

  function openProductDetail(product) {
    if (!productDetailModal) return;
    detailProduct = product;
    detailImages = getProductImages(product);
    detailImageIndex = 0;
    detailCategory.textContent = getCategoryName(product);
    detailProductTitle.textContent = product.name;
    const usdR = getActiveUsdRate();
    const usdtR = getActiveUsdtRate();
    const priceUsd = Number(product.price || 0);
    setDualAmount(detailProductPrice, priceUsd);
    if (detailPromoPrice) {
      detailPromoPrice.replaceChildren();
      if (usdR && usdtR) {
        const promoUsdt = priceUsd * (usdR / usdtR);
        const valSpan = document.createElement("span");
        valSpan.textContent = formatUsdt(promoUsdt);
        const subSpan = document.createElement("small");
        subSpan.textContent = "Pago directo en divisa / USDT";
        detailPromoPrice.append(valSpan, subSpan);
      } else {
        detailPromoPrice.textContent = formatUsd(priceUsd);
      }
    }
    applyPurchaseOptionSelection("bcv");
    const inStock = Number(product.stock || 0) > 0;
    detailStockBadge.textContent = inStock ? `En stock (${product.stock} disp.)` : "Agotado";
    detailStockBadge.classList.toggle("is-out", !inStock);
    detailProductDescription.textContent = product.description?.trim() || "Este producto aún no tiene descripción detallada.";
    detailBuyWhatsapp.href = buildWhatsappUrl(product);
    detailBuyWhatsapp.hidden = !window.CCTVSHOP_WHATSAPP_PHONE;
    detailEditProduct.hidden = currentRole !== "admin";
    if (detailMarketLinks) {
      const showMarket = currentRole === "admin" && Boolean(product.name);
      detailMarketLinks.hidden = !showMarket;
      if (detailMlLink) detailMlLink.href = buildMercadoLibreUrl(product.name);
      if (detailFbLink) detailFbLink.href = buildFacebookMarketplaceUrl(product.name);
    }
    updateDetailImageView();
    productDetailBackdrop.hidden = false;
    productDetailModal.hidden = false;
    productDetailClose.focus();
  }

  function closeProductDetail() {
    if (!productDetailModal) return;
    if (detailMainVideo) {
      detailMainVideo.pause();
      detailMainVideo.removeAttribute("src");
    }
    productDetailModal.hidden = true;
    productDetailBackdrop.hidden = true;
    detailProduct = null;
  }

  function renderProducts() {
    productsGrid.replaceChildren();
    populateSaleProducts();
    productCount.textContent = String(products.length);
    const inventoryCost = products.reduce((total, product) => total + Number(product.cost || 0) * product.stock, 0);
    const inventoryMargin = products.reduce((total, product) => total + (Number(product.price || 0) - Number(product.cost || 0)) * product.stock, 0);
    setDualAmount(inventoryTotalUsd, inventoryCost);
    setDualAmount(inventoryMarginUsd, inventoryMargin);
    if (heroProductCount) heroProductCount.textContent = String(products.length);
    if (heroInventoryCost) heroInventoryCost.textContent = formatUsd(inventoryCost);
    if (heroInventoryMargin) heroInventoryMargin.textContent = formatUsd(inventoryMargin);
    renderOrdersInventoryTable();
    syncCashflowProductSelect();

    const searchQuery = (catalogSearch?.value || "").trim().toLocaleLowerCase("es");
    const categoryQuery = catalogCategoryFilter?.value || "";
    const onlyFavs = Boolean(catalogOnlyFavorites?.checked);
    const onlyInStock = Boolean(catalogOnlyInStock?.checked);
    const minPriceVal = catalogPriceMin?.value.trim() ? Number(catalogPriceMin.value) : null;
    const maxPriceVal = catalogPriceMax?.value.trim() ? Number(catalogPriceMax.value) : null;
    const sortMode = catalogSortFilter?.value || "newest";

    const filteredProducts = products.filter((product) => {
      if (onlyFavs && !favoriteProductIds.has(product.id)) return false;
      if (onlyInStock && Number(product.stock || 0) <= 0) return false;
      const pPrice = Number(product.price || 0);
      if (minPriceVal !== null && Number.isFinite(minPriceVal) && pPrice < minPriceVal) return false;
      if (maxPriceVal !== null && Number.isFinite(maxPriceVal) && pPrice > maxPriceVal) return false;
      if (categoryQuery) {
        if (categoryQuery.startsWith("custom:")) {
          const expected = categoryQuery.slice(7).trim().toLocaleLowerCase("es");
          if (product.category !== "other" || String(product.category_other || "").trim().toLocaleLowerCase("es") !== expected) return false;
        } else if (product.category !== categoryQuery) {
          return false;
        }
      }
      if (searchQuery) {
        const haystack = `${product.name || ""} ${product.description || ""} ${getCategoryName(product)}`.toLocaleLowerCase("es");
        if (!haystack.includes(searchQuery)) return false;
      }
      return true;
    });

    if (sortMode === "price_asc") {
      filteredProducts.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortMode === "price_desc") {
      filteredProducts.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortMode === "stock_desc") {
      filteredProducts.sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0));
    }

    emptyState.hidden = filteredProducts.length > 0;

    for (const product of filteredProducts) {
      const images = getProductImages(product);
      const card = document.createElement("article");
      card.className = "dropanas-card";

      const media = document.createElement("div");
      media.className = "dropanas-card-media";
      media.addEventListener("click", () => openProductDetail(product));
      if (images.length > 0) {
        const img = document.createElement("img");
        img.src = images[0];
        img.alt = product.name;
        img.loading = "lazy";
        img.onerror = () => {
          img.hidden = true;
          const fallback = document.createElement("div");
          fallback.className = "dropanas-media-placeholder";
          fallback.textContent = "Sin imagen";
          media.append(fallback);
        };
        media.append(img);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "dropanas-media-placeholder";
        placeholder.textContent = "Sin imagen";
        media.append(placeholder);
      }

      const stockPill = document.createElement("span");
      const inStock = Number(product.stock || 0) > 0;
      stockPill.className = `dropanas-stock-pill${inStock ? "" : " is-out"}`;
      stockPill.textContent = inStock ? `Stock: ${product.stock}` : "Agotado";
      media.append(stockPill);

      const favBtn = document.createElement("button");
      const isFav = favoriteProductIds.has(product.id);
      favBtn.type = "button";
      favBtn.className = `dropanas-fav-btn${isFav ? " is-active" : ""}`;
      favBtn.setAttribute("aria-label", isFav ? "Quitar de favoritos" : "Agregar a favoritos");
      favBtn.setAttribute("aria-pressed", String(isFav));
      favBtn.textContent = isFav ? "♥" : "♡";
      favBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        if (favoriteProductIds.has(product.id)) favoriteProductIds.delete(product.id);
        else favoriteProductIds.add(product.id);
        try { localStorage.setItem(favoritesStorageKey, JSON.stringify([...favoriteProductIds])); } catch { /* ignore */ }
        renderProducts();
      });
      media.append(favBtn);

      if (images.length > 1) {
        const photoCount = document.createElement("span");
        photoCount.className = "dropanas-photo-count";
        photoCount.textContent = `${images.length} fotos`;
        media.append(photoCount);
      }

      const body = document.createElement("div");
      body.className = "dropanas-card-body";

      const categoryPill = document.createElement("span");
      categoryPill.className = "dropanas-category";
      categoryPill.textContent = getCategoryName(product);

      const title = document.createElement("h3");
      title.className = "dropanas-title";
      title.textContent = product.name;

      const desc = document.createElement("p");
      desc.className = "dropanas-desc";
      desc.textContent = product.description?.trim() || "Toca «Ver descripción» para ver detalles y comprar.";

      const priceRow = document.createElement("div");
      priceRow.className = "dropanas-price-dual";
      const usdR = getActiveUsdRate();
      const usdtR = getActiveUsdtRate();
      const priceUsd = Number(product.price || 0);

      const bcvBox = document.createElement("div");
      bcvBox.className = "dropanas-price-col";
      const bcvLbl = document.createElement("span");
      bcvLbl.className = "dropanas-price-label";
      bcvLbl.textContent = "Precio (Bs BCV)";
      const bcvMain = document.createElement("strong");
      bcvMain.className = "dropanas-price-bs";
      bcvMain.textContent = usdR ? formatBs(priceUsd * usdR) : formatUsd(priceUsd);
      const bcvSub = document.createElement("small");
      bcvSub.className = "dropanas-price-ref";
      bcvSub.textContent = usdR ? `Ref. ${formatUsd(priceUsd)}` : "Tasa BCV pendiente";
      bcvBox.append(bcvLbl, bcvMain, bcvSub);

      const promoBox = document.createElement("div");
      promoBox.className = "dropanas-price-col is-promo";
      const promoLbl = document.createElement("span");
      promoLbl.className = "dropanas-price-label";
      promoLbl.textContent = "Oferta en divisa";
      const promoMain = document.createElement("strong");
      promoMain.className = "dropanas-price-usdt";
      promoMain.textContent = usdR && usdtR ? formatUsdt(priceUsd * (usdR / usdtR)) : formatUsd(priceUsd);
      promoBox.append(promoLbl, promoMain);

      priceRow.append(bcvBox, promoBox);

      const actions = document.createElement("div");
      actions.className = "dropanas-card-actions";
      const detailButton = document.createElement("button");
      detailButton.type = "button";
      detailButton.className = "button button-primary button-detail";
      detailButton.textContent = "Ver descripción";
      detailButton.addEventListener("click", () => openProductDetail(product));
      actions.append(detailButton);

      if (currentRole === "admin") {
        const adminActions = document.createElement("div");
        adminActions.className = "dropanas-admin-actions";
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Editar";
        editButton.addEventListener("click", () => beginEdit(product));
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Eliminar";
        deleteButton.addEventListener("click", () => deleteProduct(product));
        adminActions.append(editButton, deleteButton);
        actions.append(adminActions);
      }

      body.append(categoryPill, title, desc, priceRow, actions);
      card.append(media, body);
      productsGrid.append(card);
    }
  }

  async function refreshBinanceUsdtRate() {
    try {
      const res = await fetch(binanceP2pRateUrl, { headers: { Accept: "application/json" }, cache: "no-store" });
      if (!res.ok) return false;
      const data = await res.json();
      const rate = Number(data?.ask ?? data?.totalAsk ?? data?.bid);
      if (Number.isFinite(rate) && rate > 0) {
        usdtRate = rate;
        usdtSourceLabel = "Binance P2P";
        usdtUpdatedAt = new Date();
        renderRateCards();
        updateEditorConversionPreview();
        return true;
      }
    } catch { /* fallback below */ }
    return false;
  }

  function startUsdtAutoRefresh() {
    if (usdtRefreshTimer) window.clearInterval(usdtRefreshTimer);
    usdtRefreshTimer = window.setInterval(() => {
      if (!document.hidden && !manualRates.usdt) {
        refreshBinanceUsdtRate();
      }
    }, 60000);
  }

  async function refreshBcvRate() {
    refreshRateButton.disabled = true;
    rateStatus.classList.remove("error");
    rateStatus.textContent = "Consultando tasas Binance P2P, EUR y USD BCV…";
    let fetchError = null;
    try {
      const [usdRes, eurRes, binanceOk] = await Promise.all([
        fetch(bcvRateUrl, { headers: { Accept: "application/json" }, cache: "no-store" }),
        fetch(bcvEurRateUrl, { headers: { Accept: "application/json" }, cache: "no-store" }),
        refreshBinanceUsdtRate()
      ]);
      if (usdRes.ok) {
        const list = await usdRes.json();
        const oficial = Array.isArray(list) ? list.find((item) => /oficial/i.test(String(item.fuente || ""))) : list;
        const paralelo = Array.isArray(list) ? list.find((item) => /paralelo/i.test(String(item.fuente || ""))) : null;
        const rUsd = Number(oficial?.venta ?? oficial?.promedio);
        if (Number.isFinite(rUsd) && rUsd > 0) bcvRate = rUsd;
        if (!binanceOk) {
          const rUsdt = Number(paralelo?.venta ?? paralelo?.promedio);
          if (Number.isFinite(rUsdt) && rUsdt > 0) {
            usdtRate = rUsdt;
            usdtSourceLabel = "Ref. Paralelo";
            usdtUpdatedAt = new Date();
          }
        }
      } else {
        fetchError = `USD API ${usdRes.status}`;
      }
      if (eurRes.ok) {
        const eurData = await eurRes.json();
        const rEur = Number(eurData?.venta ?? eurData?.promedio);
        if (Number.isFinite(rEur) && rEur > 0) eurRate = rEur;
      } else {
        fetchError = fetchError ? `${fetchError} / EUR API ${eurRes.status}` : `EUR API ${eurRes.status}`;
      }
      bcvUpdatedAt = new Date();
      bcvLastRefreshDate = getCaracasDateKey();
      const formattedDate = new Intl.DateTimeFormat("es-VE", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Caracas"
      }).format(bcvUpdatedAt);
      const usdActive = getActiveUsdRate();
      if (usdActive) {
        rateStatus.textContent = `Actualizado ${formattedDate} · 1 USD = ${formatBs(usdActive)}${fetchError ? ` (aviso: ${fetchError})` : ""}`;
        rateStatusDetail.classList.remove("error");
        rateStatusDetail.textContent = rateStatus.textContent;
        document.getElementById("integrationRate").textContent = rateStatus.textContent;
      } else {
        throw new Error(fetchError || "no se recibieron tasas válidas");
      }
    } catch (error) {
      rateStatus.classList.add("error");
      if (getActiveUsdRate()) {
        rateStatus.textContent = `No se pudieron actualizar todas las tasas; se conservan las activas. ${error.message}`;
      } else {
        appendBcvUnavailableLink(rateStatus, "No se pudieron consultar las tasas. Conversión a Bs desactivada");
      }
      rateStatusDetail.textContent = rateStatus.textContent;
      rateStatusDetail.classList.add("error");
      document.getElementById("integrationRate").textContent = rateStatus.textContent;
    } finally {
      renderRateCards();
      renderProducts();
      renderSalesHistory();
      renderDashboardMetrics();
      updateEditorConversionPreview();
      refreshRateButton.disabled = false;
    }
  }

  function scheduleDailyBcvRefresh() {
    if (bcvRefreshTimer) window.clearTimeout(bcvRefreshTimer);

    const now = new Date();
    const todayKey = getCaracasDateKey(now);
    const [year, month, day] = todayKey.split("-").map(Number);
    const nextMidnightUtc = Date.UTC(year, month - 1, day + 1, 4, 0, 0);
    const delay = Math.max(1000, nextMidnightUtc - now.getTime());

    bcvRefreshTimer = window.setTimeout(async () => {
      await refreshBcvRate();
      scheduleDailyBcvRefresh();
    }, delay);
  }

  function beginEdit(product) {
    if (currentRole !== "admin") {
      setMessage(dashboardMessage, "Solo una cuenta administradora puede editar productos.", "error");
      return;
    }
    revokeObjectUrl();
    editingProductId = product.id;
    document.getElementById("productName").value = product.name;
    const skuEl = document.getElementById("productSku");
    const serEl = document.getElementById("productSerial");
    if (skuEl) skuEl.value = product.sku || "";
    if (serEl) serEl.value = product.serial_number || "";
    document.getElementById("productDescription").value = product.description || "";
    syncCategorySelects();
    if (product.category === "other" && product.category_other && product.category_other.trim()) {
      const customVal = `custom:${product.category_other.trim()}`;
      categorySelect.value = [...categorySelect.options].some((o) => o.value === customVal) ? customVal : "other";
    } else {
      categorySelect.value = product.category || "other";
    }
    otherCategoryField.hidden = categorySelect.value !== "other";
    otherCategoryInput.required = categorySelect.value === "other";
    otherCategoryInput.value = categorySelect.value === "other" ? (product.category_other || "") : "";
    currencyMode.value = "USD";
    lastCurrencyMode = "USD";
    document.getElementById("productCost").value = String(product.cost);
    document.getElementById("productPrice").value = String(product.price);
    updateEditorConversionPreview();
    document.getElementById("productStock").value = String(product.stock);
    imageInput.value = "";
    removeImageInput.checked = false;
    removeImageLabel.hidden = !product.image_url;
    syncImagePreview();
    existingGalleryItems = Array.isArray(product.gallery_urls)
      ? product.gallery_urls.map((url, idx) => ({ url, path: Array.isArray(product.gallery_paths) ? product.gallery_paths[idx] || null : null }))
      : [];
    removedGalleryPaths = [];
    newGalleryFiles = [];
    if (galleryInput) galleryInput.value = "";
    renderGalleryPreviews();
    formTitle.textContent = "Editar producto";
    saveProductButton.textContent = "Guardar cambios";
    cancelEditButton.hidden = false;
    setMessage(dashboardMessage, "");
    openProductEditor();
  }

  async function loadProducts() {
    refreshButton.disabled = true;
    setMessage(dashboardMessage, "Cargando productos…");
    // El admin lee products; el perfil empleado/tienda usa products_catalog sin costos ni márgenes.
    const isPublicCatalogRole = currentRole === "employee" || currentRole === "client";
    const selectCols = (withGallery) => isPublicCatalogRole
      ? `id, name, description, price, stock, category, category_other, image_url${withGallery ? ", gallery_urls" : ""}`
      : `id, name, description, cost, price, stock, category, category_other, image_url, image_path${supportsSkuColumns ? ", sku, serial_number" : ""}${withGallery ? ", gallery_urls, gallery_paths" : ""}`;
    const runQuery = (withGallery) => isPublicCatalogRole
      ? supabaseClient.from("products_catalog").select(selectCols(withGallery)).order("name")
      : supabaseClient.from("products").select(selectCols(withGallery)).order("created_at", { ascending: false });

    let { data, error } = await runQuery(supportsGalleryColumns);
    if (error && supportsSkuColumns && /\bsku\b|serial_number|42703|PGRST204/i.test(`${error.message || ""} ${error.code || ""}`)) {
      supportsSkuColumns = false;
      ({ data, error } = await runQuery(supportsGalleryColumns));
    }
    if (error && supportsGalleryColumns && /gallery_urls|gallery_paths|42703|PGRST204/i.test(`${error.message || ""} ${error.code || ""}`)) {
      supportsGalleryColumns = false;
      ({ data, error } = await runQuery(false));
    }
    refreshButton.disabled = false;
    if (error) {
      setMessage(dashboardMessage, `No se pudieron cargar los productos: ${error.message}`, "error");
      return;
    }
    products = data;
    syncCategorySelects();
    renderProducts();
    setMessage(dashboardMessage, "");
  }

  async function loadSales() {
    setMessage(postSaleMessage, "Cargando ventas…");
    // Fuente de las ventas, clientes y billetera estimada; mapear la misma forma si cambia el backend.
    const { data, error } = await supabaseClient
      .from("sales")
      .select("id, product_id, product_name, customer_name, customer_contact, quantity, unit_cost, unit_price, total_usd, profit_usd, status, sale_date, channel, notes")
      .order("sale_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) {
      setMessage(postSaleMessage, `No se pudieron cargar las ventas: ${error.message}`, "error");
      return;
    }
    sales = data || [];
    renderSales();
    setMessage(postSaleMessage, "");
  }

  async function updateSaleStatus(saleId, status) {
    setMessage(postSaleMessage, "Actualizando estado…");
    const { error } = await supabaseClient.from("sales").update({ status }).eq("id", saleId);
    if (error) {
      setMessage(postSaleMessage, `No se pudo actualizar la venta: ${error.message}`, "error");
      await loadSales();
      return;
    }
    await loadSales();
    setMessage(postSaleMessage, "Estado actualizado.", "success");
  }

  async function deleteSale(sale) {
    if (!window.confirm(`¿Eliminar la venta de “${sale.product_name || "producto"}”? Se devolverá la cantidad al inventario.`)) return;
    setMessage(postSaleMessage, "Eliminando venta…");
    const { error } = await supabaseClient.rpc("delete_sale", { sale_id: sale.id });
    if (error) {
      setMessage(postSaleMessage, `No se pudo eliminar la venta: ${error.message}`, "error");
      return;
    }
    await Promise.all([loadProducts(), loadSales()]);
    broadcastLiveSync("catalog");
    setMessage(postSaleMessage, "Venta eliminada y stock restaurado.", "success");
  }

  let isRedirectingAuthBridge = false;

  async function authorizeSession(session, isExplicitLogin = false) {
    if (isRedirectingAuthBridge) return;
    if (!session) {
      currentRole = null;
      currentUserId = null;
      document.body.classList.remove("employee-session", "client-session");
      const cwb = document.getElementById("clientWelcomeBanner");
      if (cwb) cwb.hidden = true;
      displayLogin();
      return;
    }
    if (!isExplicitLogin && window.CCTVSHOP_SELFIE_GUIDE?.maybeReturnFromAuthBridge(session)) {
      isRedirectingAuthBridge = true;
      return;
    }
    const { data: adminData, error: adminError } = await supabaseClient.from("admin_users")
      .select("user_id").eq("user_id", session.user.id).maybeSingle();
    if (adminError) {
      displayLogin();
      setMessage(loginMessage, `No se pudo verificar el acceso: ${adminError.message}`, "error");
      return;
    }
    let role = adminData ? "admin" : null;
    if (!role) {
      const { data: profile, error: profileError } = await supabaseClient.from("profiles")
        .select("role, commission_pct").eq("user_id", session.user.id).maybeSingle();
      if (profileError) {
        displayLogin();
        setMessage(loginMessage, `No se pudo verificar el perfil: ${profileError.message}`, "error");
        return;
      }
      if (profile?.role === "employee") {
        role = "employee";
        employeeCommissionPct = Number.isFinite(Number(profile.commission_pct)) ? Number(profile.commission_pct) : 10;
      } else {
        role = "client";
      }
    }
    currentRole = role;
    currentUserId = session.user.id;
    document.body.classList.toggle("employee-session", currentRole === "employee");
    document.body.classList.toggle("client-session", currentRole === "client");
    const cwb = document.getElementById("clientWelcomeBanner");
    if (cwb) cwb.hidden = currentRole !== "client";
    displayDashboard();
    addProductButton.hidden = currentRole !== "admin";
    if (ordersInventoryAddButton) ordersInventoryAddButton.hidden = currentRole !== "admin";
    if (addCategoryButton) addCategoryButton.hidden = currentRole !== "admin";
    if (editRatesButton) editRatesButton.hidden = currentRole !== "admin";
    syncCategorySelects();
    renderRateCards();
    const userEmail = session.user.email || "Usuario";
    const userName = userEmail.split("@")[0];
    document.getElementById("profileName").textContent = userName;
    const roleTitleMap = { admin: "Administrador", employee: "Empleado", client: "Cliente" };
    document.getElementById("profileRole").textContent = roleTitleMap[currentRole] || "Cliente";
    document.getElementById("currentUserEmail").textContent = userEmail;
    document.getElementById("currentUserRole").textContent = `Rol: ${roleTitleMap[currentRole] || "Cliente"}`;
    setMessage(loginMessage, "");
    resetSaleForm();

    if (currentRole === "client") {
      ordersPanel.hidden = true;
      postSaleToggle.hidden = true;
      if (postSaleDrawer.classList.contains("is-open")) closePostSaleDrawer();
      setActiveView("products");
      await Promise.all([loadProducts(), refreshBcvRate()]);
      startUsdtAutoRefresh();
      return;
    }

    if (currentRole === "employee") {
      ordersPanel.hidden = false;
      postSaleToggle.hidden = false;
      initializeDashboard();
      setActiveView("products");
      if (postSaleDrawer.classList.contains("is-open")) closePostSaleDrawer();
      await Promise.all([loadProducts(), loadSales(), loadOrders(), refreshBcvRate()]);
      scheduleDailyBcvRefresh();
      startUsdtAutoRefresh();
      updateEmployeeEarningsCard();
      return;
    }

    ordersPanel.hidden = false;
    postSaleToggle.hidden = false;
    initializeDashboard();
    setActiveView("overview");
    if (postSaleDrawer.classList.contains("is-open")) closePostSaleDrawer();
    await Promise.all([loadProducts(), loadSales(), loadOrders(), loadUsers(), loadCashflow(), refreshBcvRate()]);
    scheduleDailyBcvRefresh();
    startUsdtAutoRefresh();
    updateEmployeeEarningsCard();
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    window.CCTVSHOP_SELFIE_GUIDE?.clearAuthBridgeReturn();
    loginButton.disabled = true;
    setMessage(loginMessage, "Verificando acceso…");
    const formData = new FormData(loginForm);
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password"))
    });
    loginButton.disabled = false;
    if (error) {
      const msg = /invalid login credentials/i.test(error.message || "")
        ? "Correo o contraseña incorrectos. Si esta cuenta usa Google, entra con Google o pulsa «¿Olvidaste o aún no tienes contraseña?»."
        : `No se pudo iniciar sesión: ${error.message}`;
      setMessage(loginMessage, msg, "error");
      return;
    }
    await authorizeSession(data.session, true);
  });

  document.getElementById("adminForgotPasswordBtn")?.addEventListener("click", async () => {
    const emailEl = document.getElementById("email");
    const email = emailEl?.value.trim() || "";
    if (!email) {
      setMessage(loginMessage, "Escribe tu correo arriba para enviarte el enlace.", "error");
      emailEl?.focus();
      return;
    }
    window.CCTVSHOP_SELFIE_GUIDE?.clearAuthBridgeReturn();
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${window.location.pathname}`
    });
    if (error) {
      setMessage(loginMessage, `No se pudo enviar el enlace: ${error.message}`, "error");
      return;
    }
    setMessage(loginMessage, "Te enviamos un enlace a tu correo para crear o restablecer tu contraseña.", "success");
  });

  document.querySelectorAll("[data-oauth-provider]").forEach((button) => {
    button.addEventListener("click", async () => {
      window.CCTVSHOP_SELFIE_GUIDE?.clearAuthBridgeReturn();
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: button.dataset.oauthProvider,
        options: { redirectTo: `${window.location.origin}${window.location.pathname}` }
      });
      if (error) setMessage(loginMessage, `No se pudo iniciar sesión: ${error.message}`, "error");
    });
  });

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    const { error } = await supabaseClient.auth.signOut();
    logoutButton.disabled = false;
    if (error) {
      setMessage(dashboardMessage, `No se pudo cerrar sesión: ${error.message}`, "error");
      return;
    }
    resetProductForm();
    document.body.classList.remove("employee-session");
    currentRole = null;
    currentUserId = null;
    displayLogin();
    setMessage(loginMessage, "Sesión cerrada.", "success");
  });
  logoutButtonMobile.addEventListener("click", () => logoutButton.click());
  document.getElementById("drawerLogoutButton").addEventListener("click", () => logoutButton.click());
  addProductButton.addEventListener("click", () => {
    if (currentRole !== "admin") {
      setMessage(dashboardMessage, "Solo una cuenta administradora puede crear productos.", "error");
      return;
    }
    resetProductForm();
    openProductEditor();
  });
  if (ordersInventoryAddButton) {
    ordersInventoryAddButton.addEventListener("click", () => addProductButton.click());
  }
  productEditorClose.addEventListener("click", closeProductEditor);
  productEditorBackdrop.addEventListener("click", closeProductEditor);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && productEditorDrawer.classList.contains("is-open")) closeProductEditor();
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setActiveView(button.dataset.view));
  });

  sidebarToggle.addEventListener("click", () => {
    const open = !adminLayout.classList.contains("sidebar-open");
    adminLayout.classList.toggle("sidebar-open", open);
    sidebarBackdrop.hidden = !open;
    sidebarToggle.setAttribute("aria-expanded", String(open));
    sidebarToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  sidebarBackdrop.addEventListener("click", closeSidebar);
  pluginsQuickOpen.addEventListener("click", openPluginsDrawer);
  pluginsDrawerClose.addEventListener("click", closePluginsDrawer);
  pluginsBackdrop.addEventListener("click", closePluginsDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && adminLayout.classList.contains("sidebar-open")) closeSidebar();
    if (event.key === "Escape" && pluginsDrawer.classList.contains("is-open")) closePluginsDrawer();
  });

  document.getElementById("applyDateFilter").addEventListener("click", () => {
    if (!dateFrom.value || !dateTo.value || dateFrom.value > dateTo.value) {
      setMessage(dashboardMessage, "Selecciona un rango válido: la fecha DESDE debe ser anterior o igual a HASTA.", "error");
      return;
    }
    activeDateRange = { from: dateFrom.value, to: dateTo.value };
    setMessage(dashboardMessage, "");
    renderDashboardMetrics();
  });
  document.getElementById("clearDateFilter").addEventListener("click", () => {
    const today = getCaracasDateKey();
    const [year, month] = today.split("-");
    dateFrom.value = `${year}-${month}-01`;
    dateTo.value = today;
    activeDateRange = { from: dateFrom.value, to: dateTo.value };
    setMessage(dashboardMessage, "");
    renderDashboardMetrics();
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.action === "refresh-rate") refreshBcvRate();
      if (button.dataset.action === "open-post-sale") openPostSaleDrawer();
      if (button.dataset.action === "export-catalog") document.getElementById("exportCatalogButton").click();
      if (button.dataset.action === "open-mobile-app") window.open("app.html", "_blank", "noopener");
    });
  });

  document.querySelectorAll("[data-plugin-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.pluginAction;
      closePluginsDrawer();
      if (action === "catalog") setActiveView("products");
      if (action === "orders") setActiveView("orders");
      if (action === "post-sale") openPostSaleDrawer();
      if (action === "rate") refreshBcvRate();
    });
  });

  function getCatalogFilteredProducts() {
    const searchQuery = (catalogSearch?.value || "").trim().toLocaleLowerCase("es");
    const categoryQuery = catalogCategoryFilter?.value || "";
    const onlyFavs = Boolean(catalogOnlyFavorites?.checked);
    const onlyInStock = Boolean(catalogOnlyInStock?.checked);
    const minPriceVal = catalogPriceMin?.value.trim() ? Number(catalogPriceMin.value) : null;
    const maxPriceVal = catalogPriceMax?.value.trim() ? Number(catalogPriceMax.value) : null;
    const sortMode = catalogSortFilter?.value || "newest";

    const list = products.filter((product) => {
      if (onlyFavs && !favoriteProductIds.has(product.id)) return false;
      if (onlyInStock && Number(product.stock || 0) <= 0) return false;
      const pPrice = Number(product.price || 0);
      if (minPriceVal !== null && Number.isFinite(minPriceVal) && pPrice < minPriceVal) return false;
      if (maxPriceVal !== null && Number.isFinite(maxPriceVal) && pPrice > maxPriceVal) return false;
      if (categoryQuery) {
        if (categoryQuery.startsWith("custom:")) {
          const expected = categoryQuery.slice(7).trim().toLocaleLowerCase("es");
          if (product.category !== "other" || String(product.category_other || "").trim().toLocaleLowerCase("es") !== expected) return false;
        } else if (product.category !== categoryQuery) {
          return false;
        }
      }
      if (searchQuery) {
        const haystack = `${product.name || ""} ${product.description || ""} ${getCategoryName(product)}`.toLocaleLowerCase("es");
        if (!haystack.includes(searchQuery)) return false;
      }
      return true;
    });

    if (sortMode === "price_asc") list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    else if (sortMode === "price_desc") list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    else if (sortMode === "stock_desc") list.sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0));
    return list;
  }

  function loadImageDataForPdf(url, maxPx = 420, asPng = false) {
    return new Promise((resolve) => {
      if (!url) { resolve(null); return; }
      const img = new Image();
      img.crossOrigin = "anonymous";
      const timer = window.setTimeout(() => resolve(null), 4500);
      img.onload = () => {
        window.clearTimeout(timer);
        try {
          const ratio = Math.min(1, maxPx / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(1, Math.round((img.naturalWidth || 1) * ratio));
          const h = Math.max(1, Math.round((img.naturalHeight || 1) * ratio));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!asPng) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL(asPng ? "image/png" : "image/jpeg", asPng ? 1 : 0.82);
          resolve({ dataUrl, w, h, format: asPng ? "PNG" : "JPEG" });
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      img.src = url;
    });
  }

  function isVideoUrl(url) {
    return /\.(mp4|webm|mov)(\?|$)/i.test(String(url || ""));
  }

  async function exportCatalogToPdf() {
    setActiveView("products");
    const items = getCatalogFilteredProducts();
    if (!items.length) {
      setMessage(dashboardMessage, "No hay productos en la vista actual para exportar a PDF.", "error");
      return;
    }
    const jsPDFCtor = window.jspdf?.jsPDF;
    if (!jsPDFCtor) {
      setMessage(dashboardMessage, "No se pudo cargar el generador PDF; abriendo impresión del navegador.", "error");
      window.print();
      return;
    }

    const btn = document.getElementById("exportCatalogButton");
    const originalHtml = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Generando PDF…";
    }
    setMessage(dashboardMessage, `Preparando PDF del catálogo (${items.length} productos)…`);

    try {
      const doc = new jsPDFCtor({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 12;
      const gap = 6;
      const cols = 2;
      const rowsPerPage = 3;
      const cardsPerPage = cols * rowsPerPage;
      const cardW = (pageW - margin * 2 - gap) / cols;
      const headerBottom = 38;
      const footerTop = pageH - 12;
      const cardH = (footerTop - headerBottom - gap * (rowsPerPage - 1) - 4) / rowsPerPage;

      const usdR = getActiveUsdRate();
      const usdtR = getActiveUsdtRate();
      const eurR = getActiveEurRate();
      const dateStr = new Date().toLocaleDateString("es-VE");
      const fileDate = new Date().toISOString().slice(0, 10);
      const waPhone = String(window.CCTVSHOP_WHATSAPP_PHONE || "").replace(/\D+/g, "");

      const logoData = await loadImageDataForPdf("assets/cctvcomshop-logo.png", 256, true);
      const thumbs = await Promise.all(
        items.map((p) => {
          const imgs = getProductImages(p).filter((u) => !isVideoUrl(u));
          return imgs.length ? loadImageDataForPdf(imgs[0], 420, false) : Promise.resolve(null);
        })
      );

      const drawPageHeader = () => {
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageW, 27, "F");
        doc.setFillColor(143, 13, 22);
        doc.rect(0, 27, pageW, 1.8, "F");
        if (logoData) {
          doc.addImage(logoData.dataUrl, logoData.format, margin, 4.5, 18, 18);
        }
        const tx = logoData ? margin + 22 : margin;
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text("CCTVComShop", tx, 12.5);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(203, 213, 225);
        doc.text("Catálogo Megabodega · cctvcom.work.gd", tx, 18.5);
        doc.setFontSize(8.5);
        doc.text(`Fecha: ${dateStr}${waPhone ? ` · WhatsApp: +${waPhone}` : ""}`, pageW - margin, 12.5, { align: "right" });
        doc.text(`${items.length} producto${items.length === 1 ? "" : "s"}`, pageW - margin, 18.5, { align: "right" });

        doc.setFillColor(246, 247, 249);
        doc.rect(0, 28.8, pageW, 6.2, "F");
        doc.setFontSize(7.8);
        doc.setTextColor(71, 85, 105);
        const rateParts = [
          usdR ? `USD BCV: ${formatBs(usdR)}` : null,
          usdtR ? `USDT P2P: ${formatBs(usdtR)}` : null,
          eurR ? `EUR BCV: ${formatBs(eurR)}` : null
        ].filter(Boolean);
        doc.text(rateParts.length ? rateParts.join("   |   ") : "Precios expresados en USD", margin, 33);
      };

      const totalPages = Math.ceil(items.length / cardsPerPage);
      for (let i = 0; i < items.length; i += 1) {
        const pageIdx = Math.floor(i / cardsPerPage);
        const slot = i % cardsPerPage;
        if (slot === 0) {
          if (pageIdx > 0) doc.addPage();
          drawPageHeader();
        }
        const col = slot % cols;
        const row = Math.floor(slot / cols);
        const x = margin + col * (cardW + gap);
        const y = headerBottom + row * (cardH + gap);
        const p = items[i];
        const thumb = thumbs[i];

        // Card container
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.35);
        doc.roundedRect(x, y, cardW, cardH, 3, 3, "FD");

        // Image area
        const imgBoxX = x + 3;
        const imgBoxY = y + 3;
        const imgBoxW = cardW - 6;
        const imgBoxH = 38;
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(imgBoxX, imgBoxY, imgBoxW, imgBoxH, 2, 2, "F");
        if (thumb) {
          const scale = Math.min((imgBoxW - 2) / thumb.w, (imgBoxH - 2) / thumb.h);
          const drawW = thumb.w * scale;
          const drawH = thumb.h * scale;
          const dx = imgBoxX + (imgBoxW - drawW) / 2;
          const dy = imgBoxY + (imgBoxH - drawH) / 2;
          doc.addImage(thumb.dataUrl, thumb.format, dx, dy, drawW, drawH);
        } else {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(148, 163, 184);
          doc.text("Sin imagen", imgBoxX + imgBoxW / 2, imgBoxY + imgBoxH / 2 + 1, { align: "center" });
        }

        // Category & stock badges
        const textX = x + 4;
        const textW = cardW - 8;
        const badgeY = imgBoxY + imgBoxH + 4.5;
        const inStock = Number(p.stock || 0) > 0;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(6.8);
        doc.setTextColor(143, 13, 22);
        doc.text(getCategoryName(p).toUpperCase().slice(0, 26), textX, badgeY);
        doc.setTextColor(inStock ? 21 : 185, inStock ? 128 : 28, inStock ? 61 : 28);
        doc.text(inStock ? `Stock: ${p.stock}` : "Agotado", x + cardW - 4, badgeY, { align: "right" });

        // Title
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        const titleLines = doc.splitTextToSize(String(p.name || "Producto"), textW).slice(0, 2);
        doc.text(titleLines, textX, badgeY + 5);

        // Description
        const descStartY = badgeY + 5 + titleLines.length * 4.1;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        const cleanDesc = String(p.description || "").replace(/\s+/g, " ").trim();
        if (cleanDesc) {
          const descLines = doc.splitTextToSize(cleanDesc, textW).slice(0, 2);
          doc.text(descLines, textX, descStartY);
        }

        // Price block (100% Bolívares BCV principal + Oferta en divisa/USDT — never exposes cost)
        const priceY = y + cardH - 12;
        doc.setDrawColor(241, 245, 249);
        doc.line(textX, priceY - 3, x + cardW - 4, priceY - 3);
        const priceUsd = Number(p.price || 0);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.4);
        doc.setTextColor(100, 116, 139);
        doc.text("PRECIO (BS BCV)", textX, priceY + 0.5);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.2);
        doc.setTextColor(15, 23, 42);
        doc.text(usdR ? formatBs(priceUsd * usdR) : formatUsd(priceUsd), textX, priceY + 5.2);
        if (usdR) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(6.8);
          doc.setTextColor(100, 116, 139);
          doc.text(`Ref. ${formatUsd(priceUsd)}`, textX, priceY + 8.8);
        }

        if (usdR && usdtR) {
          const promoUsdt = priceUsd * (usdR / usdtR);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(6.4);
          doc.setTextColor(21, 128, 61);
          doc.text("OFERTA EN DIVISA", x + cardW - 4, priceY + 0.5, { align: "right" });
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10.2);
          doc.text(formatUsdt(promoUsdt), x + cardW - 4, priceY + 5.2, { align: "right" });
        }
      }

      // Page footers
      for (let pNum = 1; pNum <= totalPages; pNum += 1) {
        doc.setPage(pNum);
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, footerTop + 2, pageW - margin, footerTop + 2);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.2);
        doc.setTextColor(100, 116, 139);
        doc.text("Catálogo oficial CCTVComShop · cctvcom.work.gd · Precios sujetos a disponibilidad y tasa del día.", margin, footerTop + 6.5);
        doc.text(`Página ${pNum} de ${totalPages}`, pageW - margin, footerTop + 6.5, { align: "right" });
      }

      const fileName = `catalogo-cctvcomshop-${fileDate}.pdf`;
      doc.save(fileName);
      setMessage(dashboardMessage, `PDF descargado: ${fileName} (${items.length} producto${items.length === 1 ? "" : "s"}).`, "success");
    } catch (error) {
      setMessage(dashboardMessage, `No se pudo generar el PDF automáticamente (${error.message}). Abriendo impresión del navegador.`, "error");
      window.print();
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
      }
    }
  }

  document.getElementById("exportCatalogButton").addEventListener("click", () => {
    exportCatalogToPdf();
  });

  function updateSalePriceLabelAndHint() {}

  function applySaleProductPriceForCurrency() {}

  function resetSaleForm() {
    saleForm.reset();
    const ds = document.getElementById("saleDeliveryStatus");
    const dc = document.getElementById("saleDeliveryCost");
    const ch = document.getElementById("saleChannel");
    const nt = document.getElementById("saleNotes");
    if (ds) ds.value = "pendiente";
    if (dc) dc.value = "";
    if (ch) ch.value = "";
    if (nt) nt.value = "";
  }

  postSaleToggle.addEventListener("click", openPostSaleDrawer);
  postSaleClose.addEventListener("click", closePostSaleDrawer);
  postSaleBackdrop.addEventListener("click", closePostSaleDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && postSaleDrawer.classList.contains("is-open")) closePostSaleDrawer();
  });

  saleProduct.addEventListener("change", applySaleProductPriceForCurrency);

  const saleBarcodeInput = document.getElementById("saleBarcodeInput");
  const saleBarcodeBtn = document.getElementById("saleBarcodeBtn");
  const posAddCartBtn = document.getElementById("posAddCartBtn");
  const posClearCartBtn = document.getElementById("posClearCartBtn");
  const posCartList = document.getElementById("posCartList");
  const posCartEmpty = document.getElementById("posCartEmpty");
  const posCartTotals = document.getElementById("posCartTotals");
  const posCartCount = document.getElementById("posCartCount");
  const posCartTotalUsd = document.getElementById("posCartTotalUsd");
  const posCartTotalMeta = document.getElementById("posCartTotalMeta");
  let posCart = []; // [{ id, name, sku, unit_price, quantity, stock, rateMode }]

  function formatPosAmountByRate(usdAmount, mode = "BCV") {
    const usdR = getActiveUsdRate();
    const eurR = getActiveEurRate();
    const usdtR = getActiveUsdtRate();
    const val = Number(usdAmount || 0);
    if (mode === "USDT") {
      return usdR && usdtR ? formatUsdt(val * (usdR / usdtR)) : formatUsd(val);
    }
    if (mode === "EUR") {
      return usdR && eurR ? formatEur(val * (usdR / eurR)) : formatUsd(val);
    }
    return usdR ? formatBs(val * usdR) : formatUsd(val);
  }

  function renderPosCart() {
    if (!posCartList) return;
    posCartList.replaceChildren();
    const hasItems = posCart.length > 0;
    if (posCartEmpty) posCartEmpty.hidden = hasItems;
    posCartList.hidden = !hasItems;
    if (posCartTotals) posCartTotals.hidden = !hasItems;
    if (!hasItems) return;

    let totalQty = 0;
    let totalUsd = 0;
    for (const item of posCart) {
      const mode = item.rateMode || "BCV";
      totalQty += item.quantity;
      totalUsd += item.unit_price * item.quantity;
      const row = document.createElement("div");
      row.className = "pos-cart-item";

      const meta = document.createElement("div");
      meta.className = "pos-cart-meta";
      const nm = document.createElement("strong");
      nm.textContent = item.name;
      const sub = document.createElement("small");
      sub.textContent = `${item.sku ? `${item.sku} · ` : ""}${formatPosAmountByRate(item.unit_price, mode)} c/u = ${formatPosAmountByRate(item.unit_price * item.quantity, mode)}`;
      meta.append(nm, sub);

      const ratePills = document.createElement("div");
      ratePills.className = "pos-rate-pills";
      ratePills.setAttribute("role", "group");
      ratePills.setAttribute("aria-label", `Tasa para ${item.name}`);
      for (const rKey of ["USDT", "EUR", "BCV"]) {
        const pBtn = document.createElement("button");
        pBtn.type = "button";
        const isActive = mode === rKey;
        pBtn.className = `pos-rate-pill${isActive ? " is-active" : ""}`;
        pBtn.textContent = rKey;
        pBtn.setAttribute("aria-pressed", String(isActive));
        pBtn.addEventListener("click", () => {
          item.rateMode = rKey;
          renderPosCart();
        });
        ratePills.append(pBtn);
      }

      const stepper = document.createElement("div");
      stepper.className = "pos-cart-stepper";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.addEventListener("click", () => {
        if (item.quantity > 1) item.quantity -= 1;
        else posCart = posCart.filter((x) => x.id !== item.id);
        renderPosCart();
      });
      const qSpan = document.createElement("span");
      qSpan.textContent = String(item.quantity);
      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.addEventListener("click", () => {
        if (item.quantity < item.stock) {
          item.quantity += 1;
          renderPosCart();
        } else {
          setMessage(postSaleMessage, `Stock máximo alcanzado para ${item.name} (${item.stock}).`, "error");
        }
      });
      stepper.append(minus, qSpan, plus);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "pos-cart-del";
      del.textContent = "×";
      del.addEventListener("click", () => {
        posCart = posCart.filter((x) => x.id !== item.id);
        renderPosCart();
      });

      const side = document.createElement("div");
      side.className = "pos-cart-side";
      side.append(ratePills, stepper, del);

      row.append(meta, side);
      posCartList.append(row);
    }

    if (posCartCount) posCartCount.textContent = String(totalQty);
    if (posCartTotalUsd) posCartTotalUsd.textContent = formatPosAmountByRate(totalUsd, "BCV");
    if (posCartTotalMeta) {
      posCartTotalMeta.textContent = formatPromoUsdt(totalUsd);
    }
  }

  const historySaleCountCard = document.getElementById("historySaleCountCard");
  function showTodaySalesInline() {
    activeHistoryPeriod = "day";
    document.querySelectorAll("[data-history-period]").forEach((t) => {
      const active = t.dataset.historyPeriod === "day";
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    renderSalesHistory();
    const target = historyTableWrap && !historyTableWrap.hidden ? historyTableWrap : historyEmptyState;
    target?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  historySaleCountCard?.addEventListener("click", showTodaySalesInline);
  historySaleCountCard?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showTodaySalesInline();
    }
  });

  function addProductToPosCart(product, qtyToAdd = 1) {
    if (!product) return false;
    if (Number(product.stock || 0) <= 0) {
      setMessage(postSaleMessage, `“${product.name}” no tiene stock disponible.`, "error");
      return false;
    }
    const existing = posCart.find((i) => i.id === product.id);
    if (existing) {
      if (existing.quantity + qtyToAdd > product.stock) {
        setMessage(postSaleMessage, `Solo quedan ${product.stock} unidad(es) de “${product.name}”.`, "error");
        return false;
      }
      existing.quantity += qtyToAdd;
    } else {
      posCart.push({
        id: product.id,
        name: product.name,
        sku: product.sku || product.serial_number || "",
        unit_price: Number(product.price || 0),
        quantity: Math.min(qtyToAdd, product.stock),
        stock: Number(product.stock || 0),
        rateMode: "BCV"
      });
    }
    renderPosCart();
    setMessage(postSaleMessage, `✓ Agregado: ${product.name}`, "success");
    return true;
  }

  posAddCartBtn?.addEventListener("click", () => {
    const pid = saleProduct.value;
    if (!pid) {
      setMessage(postSaleMessage, "Selecciona un producto primero.", "error");
      return;
    }
    const prod = products.find((p) => p.id === pid);
    if (prod) addProductToPosCart(prod, 1);
  });
  posClearCartBtn?.addEventListener("click", () => {
    posCart = [];
    renderPosCart();
  });

  function lookupProductByBarcode(exactOnly = false) {
    const code = String(saleBarcodeInput?.value || "").trim().toLowerCase();
    if (!code) return;
    const exactMatch = products.find((item) =>
      (item.sku && String(item.sku).trim().toLowerCase() === code)
      || (item.serial_number && String(item.serial_number).trim().toLowerCase() === code)
      || String(item.id || "").trim().toLowerCase() === code
    );
    const match = exactMatch || (!exactOnly ? products.find((item) => String(item.name || "").trim().toLowerCase().includes(code)) : null);
    if (!match) {
      if (!exactOnly) setMessage(postSaleMessage, `No se encontró ningún producto con código/serial “${code}”.`, "error");
      return;
    }
    saleProduct.value = match.id;
    applySaleProductPriceForCurrency();
    addProductToPosCart(match, 1);
    if (saleBarcodeInput) saleBarcodeInput.value = "";
  }
  saleBarcodeBtn?.addEventListener("click", () => lookupProductByBarcode(false));
  saleBarcodeInput?.addEventListener("input", () => lookupProductByBarcode(true));
  saleBarcodeInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      lookupProductByBarcode(false);
    }
  });

  let pendingSalePayload = null;
  const saleTermsModal = document.getElementById("saleTermsModal");
  const saleTermsBackdrop = document.getElementById("saleTermsBackdrop");
  const saleTermsMeta = document.getElementById("saleTermsMeta");
  function closeSaleTermsModal() {
    if (saleTermsModal) saleTermsModal.hidden = true;
    if (saleTermsBackdrop) saleTermsBackdrop.hidden = true;
    pendingSalePayload = null;
  }
  async function finalizePendingSale(terms) {
    const payload = pendingSalePayload;
    if (!payload) return;
    closeSaleTermsModal();
    saveSaleButton.disabled = true;
    setMessage(postSaleMessage, terms === "credito" ? "Registrando venta a crédito (por cobrar)…" : "Registrando venta de contado…");
    const ds = document.getElementById("saleDeliveryStatus")?.value || "pendiente";
    const dc = document.getElementById("saleDeliveryCost")?.value || "";
    const ch = document.getElementById("saleChannel")?.value || "";
    const nt = document.getElementById("saleNotes")?.value || "";
    const invoiceNo = getNextInvoiceNumber();
    const frozenBcv = getActiveUsdRate();
    const frozenUsdt = getActiveUsdtRate();
    const builtNotes = formatPaymentNotesWithMeta(
      payload.paymentCurrency,
      terms,
      nt,
      ds,
      dc,
      invoiceNo,
      frozenBcv,
      frozenUsdt
    );
    for (const item of payload.itemsToSell) {
      const { error } = await supabaseClient.rpc("register_sale", {
        sale_product_id: item.product_id,
        sale_customer_name: payload.customerName,
        sale_customer_contact: payload.saleContactVal,
        sale_quantity: item.quantity,
        sale_unit_price: item.unit_price,
        sale_status: payload.saleStatusVal,
        sale_date: payload.saleDateVal,
        sale_channel: ch || null,
        sale_notes: builtNotes
      });
      if (error) {
        saveSaleButton.disabled = false;
        setMessage(postSaleMessage, `No se pudo registrar “${item.name}”: ${error.message}`, "error");
        return;
      }
    }
    saveSaleButton.disabled = false;
    const totalUsdCombined = payload.itemsToSell.reduce((acc, i) => acc + i.unit_price * i.quantity, 0);
    const totalQtyCombined = payload.itemsToSell.reduce((acc, i) => acc + i.quantity, 0);
    const combinedNames = payload.itemsToSell.map((i) => `${i.name} (x${i.quantity})`).join(" + ");
    const justRegisteredSale = {
      id: invoiceNo,
      invoiceNo,
      rateBcv: frozenBcv,
      rateUsdt: frozenUsdt,
      product_name: combinedNames,
      customer_name: payload.customerName,
      customer_contact: payload.saleContactVal,
      quantity: totalQtyCombined,
      unit_price: roundCurrency(totalUsdCombined / Math.max(1, totalQtyCombined)),
      total_usd: roundCurrency(totalUsdCombined),
      sale_date: payload.saleDateVal,
      status: payload.saleStatusVal,
      notes: builtNotes,
      items: payload.itemsToSell.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unit_price: roundCurrency(i.unit_price),
        total_usd: roundCurrency(i.unit_price * i.quantity)
      }))
    };
    posCart = [];
    renderPosCart();
    resetSaleForm();
    await Promise.all([loadProducts(), loadSales()]);
    broadcastLiveSync("catalog");
    setMessage(
      postSaleMessage,
      terms === "credito"
        ? `✓ Venta registrada A CRÉDITO (${payload.itemsToSell.length} producto(s)). Agregada a cuentas por cobrar del cliente.`
        : `✓ Venta registrada DE CONTADO (${payload.itemsToSell.length} producto(s)). Stock actualizado.`,
      "success"
    );
    openSalePostPrintModal(justRegisteredSale);
  }
  document.getElementById("saleTermsContadoBtn")?.addEventListener("click", () => finalizePendingSale("contado"));
  document.getElementById("saleTermsCreditoBtn")?.addEventListener("click", () => finalizePendingSale("credito"));
  document.getElementById("saleTermsCancelBtn")?.addEventListener("click", closeSaleTermsModal);
  document.getElementById("saleTermsClose")?.addEventListener("click", closeSaleTermsModal);
  saleTermsBackdrop?.addEventListener("click", closeSaleTermsModal);

  saleForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(saleForm);
    const productId = String(formData.get("product_id"));
    const customerName = String(formData.get("customer_name")).trim();
    const product = products.find((item) => item.id === productId);
    const itemsToSell = posCart.length > 0
      ? posCart.map((c) => ({ product_id: c.id, name: c.name, quantity: c.quantity, unit_price: roundCurrency(c.unit_price) }))
      : (product ? [{ product_id: product.id, name: product.name, quantity: 1, unit_price: roundCurrency(Number(product.price || 0)) }] : []);

    if (!customerName) {
      setMessage(postSaleMessage, "Selecciona un cliente del directorio para registrar la venta.", "error");
      return;
    }
    if (!itemsToSell.length || itemsToSell.some((i) => !i.product_id || i.quantity < 1 || !Number.isFinite(i.unit_price) || i.unit_price < 0)) {
      setMessage(postSaleMessage, "Agrega al menos un producto válido a la lista de compra.", "error");
      return;
    }
    if (posCart.length === 0 && (!product || Number(product.stock || 0) < 1)) {
      setMessage(postSaleMessage, "El producto seleccionado no tiene stock disponible.", "error");
      return;
    }

    const totalUsdPreview = itemsToSell.reduce((acc, i) => acc + i.unit_price * i.quantity, 0);
    const usdR = getActiveUsdRate();
    const bsPreview = usdR ? formatBs(totalUsdPreview * usdR) : formatUsd(totalUsdPreview);
    const promoPreview = formatPromoUsdt(totalUsdPreview);
    const defaultCur = posCart.length > 0
      ? (posCart[0].rateMode === "USDT" ? "USDT" : posCart[0].rateMode === "EUR" ? "EUR" : "USD")
      : "USD";

    pendingSalePayload = {
      itemsToSell,
      customerName,
      saleContactVal: String(formData.get("customer_contact")).trim() || null,
      saleDateVal: getCaracasDateKey(),
      saleStatusVal: "sold",
      paymentCurrency: defaultCur
    };

    if (saleTermsMeta) {
      saleTermsMeta.textContent = `${customerName} · ${itemsToSell.length} producto(s) · Total: ${bsPreview} (Divisa: ${promoPreview})`;
    }
    if (saleTermsBackdrop) saleTermsBackdrop.hidden = false;
    if (saleTermsModal) saleTermsModal.hidden = false;
  });

  categorySelect.addEventListener("change", () => {
    const isOther = categorySelect.value === "other";
    otherCategoryField.hidden = !isOther;
    otherCategoryInput.required = isOther;
    if (!isOther) otherCategoryInput.value = "";
  });

  currencyMode.addEventListener("change", () => {
    const costInput = document.getElementById("productCost");
    const priceInput = document.getElementById("productPrice");
    const nextMode = currencyMode.value;
    const prevMode = lastCurrencyMode || "USD";
    const costVal = costInput.value !== "" ? Number(costInput.value) : null;
    const priceVal = priceInput.value !== "" ? Number(priceInput.value) : null;

    if (nextMode === "VES" && !getActiveUsdRate()) {
      currencyMode.value = prevMode;
      setMessage(dashboardMessage, "No se puede ingresar en Bs sin una tasa USD disponible. Actualiza o ajusta las tasas.", "error");
      return;
    }
    if (nextMode === "EUR" && (!getActiveUsdRate() || !getActiveEurRate())) {
      currencyMode.value = prevMode;
      setMessage(dashboardMessage, "No se puede ingresar en EUR sin tasas USD y EUR disponibles.", "error");
      return;
    }
    if (nextMode === "USDT" && (!getActiveUsdRate() || !getActiveUsdtRate())) {
      currencyMode.value = prevMode;
      setMessage(dashboardMessage, "No se puede ingresar en USDT sin tasas USD y USDT disponibles.", "error");
      return;
    }

    if (costVal !== null && Number.isFinite(costVal)) {
      const usdCost = convertToUsd(costVal, prevMode);
      const nextCost = usdCost !== null ? convertFromUsd(usdCost, nextMode) : null;
      if (nextCost !== null) costInput.value = String(roundCurrency(nextCost));
    }
    if (priceVal !== null && Number.isFinite(priceVal)) {
      const usdPrice = convertToUsd(priceVal, prevMode);
      const nextPrice = usdPrice !== null ? convertFromUsd(usdPrice, nextMode) : null;
      if (nextPrice !== null) priceInput.value = String(roundCurrency(nextPrice));
    }
    lastCurrencyMode = nextMode;
    updateEditorConversionPreview();
    setMessage(dashboardMessage, "");
  });
  document.getElementById("productCost").addEventListener("input", updateEditorConversionPreview);
  document.getElementById("productPrice").addEventListener("input", updateEditorConversionPreview);

  function openRatesEditor() {
    if (!ratesEditorModal || currentRole !== "admin") return;
    manualRateUsd.value = manualRates.usd ? String(manualRates.usd) : "";
    manualRateEur.value = manualRates.eur ? String(manualRates.eur) : "";
    manualRateUsdt.value = manualRates.usdt ? String(manualRates.usdt) : "";
    ratesEditorBackdrop.hidden = false;
    ratesEditorModal.hidden = false;
    manualRateUsd.focus();
  }
  function closeRatesEditor() {
    if (!ratesEditorModal) return;
    ratesEditorModal.hidden = true;
    ratesEditorBackdrop.hidden = true;
  }
  if (editRatesButton) editRatesButton.addEventListener("click", openRatesEditor);
  if (ratesEditorClose) ratesEditorClose.addEventListener("click", closeRatesEditor);
  if (ratesEditorBackdrop) ratesEditorBackdrop.addEventListener("click", closeRatesEditor);
  if (ratesEditorForm) {
    ratesEditorForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const parseRate = (input) => {
        const val = Number(input.value);
        return input.value.trim() && Number.isFinite(val) && val > 0 ? val : null;
      };
      manualRates = {
        usd: parseRate(manualRateUsd),
        eur: parseRate(manualRateEur),
        usdt: parseRate(manualRateUsdt)
      };
      localStorage.setItem(manualRatesStorageKey, JSON.stringify(manualRates));
      closeRatesEditor();
      renderRateCards();
      renderProducts();
      renderSalesHistory();
      renderDashboardMetrics();
      updateEditorConversionPreview();
      setMessage(dashboardMessage, "Tasas actualizadas correctamente.", "success");
    });
  }
  if (clearManualRatesButton) {
    clearManualRatesButton.addEventListener("click", () => {
      manualRates = { usd: null, eur: null, usdt: null };
      localStorage.removeItem(manualRatesStorageKey);
      closeRatesEditor();
      refreshBcvRate();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && ratesEditorModal && !ratesEditorModal.hidden) closeRatesEditor();
  });

  if (addCategoryButton) {
    addCategoryButton.addEventListener("click", () => {
      if (currentRole !== "admin") return;
      const name = (window.prompt("Nombre de la nueva categoría:", "") || "").trim();
      if (!name) return;
      if (name.length > 80) {
        setMessage(dashboardMessage, "El nombre de la categoría no debe superar 80 caracteres.", "error");
        return;
      }
      const exists = getAllCustomCategories().some((c) => c.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"));
      if (!exists) {
        customCategories.push(name);
        localStorage.setItem(customCategoriesStorageKey, JSON.stringify(customCategories));
      }
      syncCategorySelects();
      if (catalogCategoryFilter) catalogCategoryFilter.value = `custom:${name}`;
      renderProducts();
      setMessage(dashboardMessage, `Categoría «${name}» agregada. Al asignar productos a esta categoría, todos los usuarios podrán verla.`, "success");
    });
  }

  imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) {
      syncImagePreview();
      return;
    }
    if (!new Set(["image/jpeg", "image/png", "image/webp"]).has(file.type) || file.size > maxImageBytes) {
      imageInput.value = "";
      syncImagePreview();
      setMessage(dashboardMessage, "La imagen debe ser JPG, PNG o WebP y no superar 5 MB.", "error");
      return;
    }
    removeImageInput.checked = false;
    syncImagePreview();
    setMessage(dashboardMessage, "");
  });

  document.querySelectorAll(".history-tab").forEach((button) => {
    button.addEventListener("click", () => {
      activeHistoryPeriod = button.dataset.historyPeriod || "day";
      document.querySelectorAll(".history-tab").forEach((tab) => {
        const selected = tab === button;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      renderSalesHistory();
    });
  });

  if (addClientButton) addClientButton.addEventListener("click", () => openClientEditor(null));
  if (clientEditorClose) clientEditorClose.addEventListener("click", closeClientEditor);
  if (clientEditorBackdrop) clientEditorBackdrop.addEventListener("click", closeClientEditor);
  if (clientEditorForm) {
    clientEditorForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = clientNameInput.value.trim();
      if (!name) return;
      const entry = {
        id: editingClientId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
        name,
        phone: clientPhoneInput.value.trim(),
        idDoc: clientIdDocInput.value.trim(),
        email: clientEmailInput.value.trim(),
        debtUsd: Math.max(0, Number(clientDebtInput?.value || 0) || 0),
        address: clientAddressInput.value.trim(),
        notes: clientNotesInput.value.trim()
      };
      if (editingClientId) {
        manualClients = manualClients.map((item) => (item.id === editingClientId ? entry : item));
      } else {
        manualClients.push(entry);
      }
      saveManualClients();
      closeClientEditor();
      renderClients();
      if (selectClientAfterSave) {
        selectClientAfterSave = false;
        syncSaleClientSelect(name);
      }
      setMessage(dashboardMessage, `Cliente «${name}» guardado.`, "success");
    });
  }

  // Post-sale print prompt modal
  let lastPrintableSale = null;
  const salePostPrintModal = document.getElementById("salePostPrintModal");
  const salePostPrintBackdrop = document.getElementById("salePostPrintBackdrop");
  const salePostPrintMeta = document.getElementById("salePostPrintMeta");
  function closeSalePostPrintModal() {
    if (salePostPrintModal) salePostPrintModal.hidden = true;
    if (salePostPrintBackdrop) salePostPrintBackdrop.hidden = true;
  }
  function openSalePostPrintModal(sale) {
    lastPrintableSale = sale;
    if (!salePostPrintModal || !salePostPrintBackdrop) return;
    if (salePostPrintMeta) {
      salePostPrintMeta.textContent = `${sale.customer_name} · ${sale.product_name} (x${sale.quantity}) · Total ${formatUsd(sale.total_usd)}`;
    }
    salePostPrintBackdrop.hidden = false;
    salePostPrintModal.hidden = false;
  }
  document.getElementById("salePostPrintClose")?.addEventListener("click", closeSalePostPrintModal);
  document.getElementById("salePostPrintSkipBtn")?.addEventListener("click", closeSalePostPrintModal);
  salePostPrintBackdrop?.addEventListener("click", closeSalePostPrintModal);
  document.getElementById("salePostPrintLetterBtn")?.addEventListener("click", () => {
    if (lastPrintableSale) printDeliveryNote(lastPrintableSale, "letter");
    closeSalePostPrintModal();
  });
  document.getElementById("salePostPrintPosBtn")?.addEventListener("click", () => {
    if (lastPrintableSale) printDeliveryNote(lastPrintableSale, "pos");
    closeSalePostPrintModal();
  });
  document.getElementById("salePostPrintPdfBtn")?.addEventListener("click", async () => {
    if (lastPrintableSale) await downloadDeliveryNotePdf(lastPrintableSale);
    closeSalePostPrintModal();
  });

  // Admin Cashflow (Ingresos, Salidas pagadas y Cuentas pendientes)
  let cashMovements = [];
  let cashflowFilter = "all";
  let cashflowInvoiceUrls = new Map();
  const cfDateInput = document.getElementById("cfDate");
  const cfInvoiceFile = document.getElementById("cfInvoiceFile");
  const cfInvoicePreview = document.getElementById("cfInvoicePreview");
  const cfInvoiceName = document.getElementById("cfInvoiceName");
  const cfInvoiceClearBtn = document.getElementById("cfInvoiceClearBtn");
  const cfUploadWrap = document.getElementById("cfUploadWrap");
  if (cfDateInput && !cfDateInput.value) cfDateInput.value = getCaracasDateKey();

  function clearCashflowInvoiceInput() {
    if (cfInvoiceFile) cfInvoiceFile.value = "";
    if (cfInvoicePreview) { cfInvoicePreview.removeAttribute("src"); cfInvoicePreview.hidden = true; }
    if (cfInvoiceName) cfInvoiceName.textContent = "Sin comprobante adjunto";
    if (cfInvoiceClearBtn) cfInvoiceClearBtn.hidden = true;
    cfUploadWrap?.classList.remove("has-file");
  }
  cfInvoiceClearBtn?.addEventListener("click", clearCashflowInvoiceInput);
  cfInvoiceFile?.addEventListener("change", () => {
    const f = cfInvoiceFile.files?.[0];
    if (!f) { clearCashflowInvoiceInput(); return; }
    if (f.size > 5 * 1024 * 1024) {
      setMessage(document.getElementById("cashflowMessage"), "La imagen de la factura supera el máximo de 5 MB.", "error");
      clearCashflowInvoiceInput();
      return;
    }
    if (cfInvoiceName) cfInvoiceName.textContent = f.name;
    if (cfInvoiceClearBtn) cfInvoiceClearBtn.hidden = false;
    cfUploadWrap?.classList.add("has-file");
    const reader = new FileReader();
    reader.onload = () => {
      if (cfInvoicePreview) { cfInvoicePreview.src = String(reader.result || ""); cfInvoicePreview.hidden = false; }
    };
    reader.readAsDataURL(f);
  });

  document.querySelectorAll("[data-cf-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cashflowFilter = btn.dataset.cfFilter || "all";
      document.querySelectorAll("[data-cf-filter]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("button-primary", active);
        b.classList.toggle("button-secondary", !active);
        b.classList.toggle("is-active", active);
      });
      renderCashflow();
    });
  });

  async function loadCashflow() {
    if (currentRole !== "admin") return;
    const msgEl = document.getElementById("cashflowMessage");
    const { data, error } = await supabaseClient
      .from("cash_movements")
      .select("id, type, status, category, beneficiary, description, amount_usd, payment_method, movement_date, due_date, invoice_path, created_at")
      .order("movement_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) {
      setMessage(msgEl, `No se pudo cargar la caja: ${error.message}`, "error");
      return;
    }
    cashMovements = data || [];
    cashflowInvoiceUrls = new Map();
    const invPaths = [...new Set(cashMovements.map((m) => m.invoice_path).filter(Boolean))];
    if (invPaths.length) {
      try {
        const { data: signed } = await supabaseClient.storage.from("payment-proofs").createSignedUrls(invPaths, 3600);
        if (Array.isArray(signed)) {
          signed.forEach((item) => {
            if (item?.path && item?.signedUrl) cashflowInvoiceUrls.set(item.path, item.signedUrl);
          });
        }
      } catch {}
    }
    renderCashflow();
    setMessage(msgEl, "");
  }

  function renderCashflow() {
    const table = document.getElementById("cashflowTable");
    const empty = document.getElementById("cashflowEmpty");
    if (!table || currentRole !== "admin") return;
    const salesInc = sales.reduce((s, r) => s + Number(r.total_usd || 0), 0);
    const otherInc = cashMovements
      .filter((m) => m.type === "ingreso")
      .reduce((s, m) => s + Number(m.amount_usd || 0), 0);
    const paidExp = cashMovements
      .filter((m) => m.type === "egreso" && m.status !== "pendiente")
      .reduce((s, m) => s + Number(m.amount_usd || 0), 0);
    const pendingList = cashMovements.filter((m) => m.type === "egreso" && m.status === "pendiente");
    const pendingExp = pendingList.reduce((s, m) => s + Number(m.amount_usd || 0), 0);
    const net = salesInc + otherInc - paidExp;

    const elSales = document.getElementById("cfSalesIncome");
    const elOther = document.getElementById("cfOtherIncome");
    const elExp = document.getElementById("cfTotalExpense");
    const elPend = document.getElementById("cfPendingExpense");
    const elPendCnt = document.getElementById("cfPendingCount");
    const elNet = document.getElementById("cfNetBalance");
    const elNetBs = document.getElementById("cfNetBalanceBs");
    if (elSales) elSales.textContent = formatUsd(salesInc);
    if (elOther) elOther.textContent = formatUsd(otherInc);
    if (elExp) elExp.textContent = formatUsd(paidExp);
    if (elPend) elPend.textContent = formatUsd(pendingExp);
    if (elPendCnt) elPendCnt.textContent = `${pendingList.length} por pagar`;
    if (elNet) {
      elNet.textContent = formatUsd(net);
      elNet.style.color = net >= 0 ? "#15803d" : "#b91c1c";
    }
    if (elNetBs) elNetBs.textContent = bcvRate ? formatBs(net * bcvRate) : "—";

    const filtered = cashMovements.filter((m) => {
      if (cashflowFilter === "ingreso") return m.type === "ingreso";
      if (cashflowFilter === "pendiente") return m.type === "egreso" && m.status === "pendiente";
      if (cashflowFilter === "pagado_egreso") return m.type === "egreso" && m.status !== "pendiente";
      return true;
    });

    table.replaceChildren();
    if (empty) empty.hidden = filtered.length > 0;
    const wrap = table.closest(".table-wrap");
    if (wrap) wrap.hidden = filtered.length === 0;
    for (const mov of filtered) {
      const isPending = mov.type === "egreso" && mov.status === "pendiente";
      const row = document.createElement("tr");
      const cDate = document.createElement("td");
      const dTxt = formatSaleDate(mov.movement_date);
      if (mov.due_date && isPending) {
        const stack = document.createElement("div");
        stack.className = "user-name-stack";
        const s1 = document.createElement("strong"); s1.textContent = dTxt;
        const s2 = document.createElement("small"); s2.textContent = `Vence: ${formatSaleDate(mov.due_date)}`;
        s2.style.color = "#b45309";
        stack.append(s1, s2);
        cDate.append(stack);
      } else {
        cDate.textContent = dTxt;
      }

      const cType = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "sale-status";
      if (isPending) {
        badge.dataset.status = "follow_up";
        badge.textContent = "Pendiente";
      } else if (mov.type === "egreso") {
        badge.dataset.status = "warranty";
        badge.textContent = "Salida pagada";
      } else {
        badge.textContent = "Ingreso";
      }
      cType.append(badge);

      const cCat = document.createElement("td"); cCat.textContent = mov.category || "General";
      const cDesc = document.createElement("td");
      if (mov.beneficiary) {
        const dStack = document.createElement("div");
        dStack.className = "user-name-stack";
        const bEl = document.createElement("strong"); bEl.textContent = mov.beneficiary;
        const sEl = document.createElement("small"); sEl.textContent = mov.description || "—";
        dStack.append(bEl, sEl);
        cDesc.append(dStack);
      } else {
        cDesc.textContent = mov.description || "—";
      }

      const cMethod = document.createElement("td"); cMethod.textContent = mov.payment_method || "—";
      const cAmt = document.createElement("td");
      cAmt.textContent = `${mov.type === "egreso" ? "-" : "+"}${formatUsd(Number(mov.amount_usd || 0))}`;
      cAmt.style.fontWeight = "700";
      cAmt.style.color = isPending ? "#b45309" : (mov.type === "egreso" ? "#b91c1c" : "#15803d");

      const cAct = document.createElement("td");
      const actWrap = document.createElement("div");
      actWrap.className = "row-actions";
      const invUrl = mov.invoice_path ? cashflowInvoiceUrls.get(mov.invoice_path) : null;
      if (invUrl) {
        const aInv = document.createElement("a");
        aInv.className = "kyc-admin-chip";
        aInv.href = invUrl;
        aInv.target = "_blank";
        aInv.rel = "noopener noreferrer";
        aInv.title = "Abrir factura en una nueva pestaña";
        const th = document.createElement("img");
        th.src = invUrl;
        th.alt = "Factura";
        const lb = document.createElement("span");
        lb.textContent = "Factura ↗";
        aInv.append(th, lb);
        actWrap.append(aInv);
      }
      if (isPending) {
        const payBtn = document.createElement("button");
        payBtn.type = "button";
        payBtn.textContent = "Marcar pagado";
        payBtn.addEventListener("click", async () => {
          payBtn.disabled = true;
          const { error } = await supabaseClient
            .from("cash_movements")
            .update({ status: "pagado" })
            .eq("id", mov.id);
          if (error) {
            payBtn.disabled = false;
            setMessage(document.getElementById("cashflowMessage"), error.message, "error");
            return;
          }
          await loadCashflow();
          setMessage(document.getElementById("cashflowMessage"), `«${mov.description}» marcado como salida pagada.`, "success");
        });
        actWrap.append(payBtn);
      }
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-button";
      delBtn.textContent = "Eliminar";
      delBtn.addEventListener("click", async () => {
        if (!window.confirm(`¿Eliminar movimiento “${mov.description}”?`)) return;
        const { error } = await supabaseClient.from("cash_movements").delete().eq("id", mov.id);
        if (error) {
          setMessage(document.getElementById("cashflowMessage"), error.message, "error");
          return;
        }
        await loadCashflow();
      });
      actWrap.append(delBtn);
      cAct.append(actWrap);
      row.append(cDate, cType, cCat, cDesc, cMethod, cAmt, cAct);
      table.append(row);
    }
  }

  const cfProductSelect = document.getElementById("cfProductSelect");
  const cfProductQty = document.getElementById("cfProductQty");
  const cfNewProductBtn = document.getElementById("cfNewProductBtn");

  function syncCashflowProductSelect() {
    if (!cfProductSelect) return;
    const prev = cfProductSelect.value || "";
    cfProductSelect.replaceChildren();
    const ph = document.createElement("option");
    ph.value = "";
    ph.textContent = "Sin producto vinculado";
    cfProductSelect.append(ph);
    for (const p of products) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.name} (Stock: ${p.stock} · Venta ${formatUsd(Number(p.price || 0))})`;
      cfProductSelect.append(opt);
    }
    if (prev && [...cfProductSelect.options].some((o) => o.value === prev)) {
      cfProductSelect.value = prev;
    }
  }

  function applyCashflowProductToForm() {
    const pid = cfProductSelect?.value || "";
    if (!pid) return;
    const prod = products.find((p) => p.id === pid);
    if (!prod) return;
    const qty = Math.max(1, Number(cfProductQty?.value || 1) || 1);
    const mType = document.getElementById("cfType")?.value || "egreso";
    const unit = mType === "egreso" ? Number(prod.cost || prod.price || 0) : Number(prod.price || 0);
    const amtEl = document.getElementById("cfAmount");
    const descEl = document.getElementById("cfDesc");
    if (amtEl && Number.isFinite(unit)) amtEl.value = (unit * qty).toFixed(2);
    if (descEl) descEl.value = `${prod.name} (x${qty})`;
    updateCashflowAmountPreview();
  }

  function getCashflowMethodCurrency() {
    const method = document.getElementById("cfMethod")?.value || "Efectivo USD";
    if (/pago móvil|bs/i.test(method)) return "VES";
    if (/usdt/i.test(method)) return "USDT";
    if (/\beur\b/i.test(method)) return "EUR";
    return "USD";
  }

  function updateCashflowAmountPreview() {
    const labelEl = document.getElementById("cfAmountLabel");
    const previewEl = document.getElementById("cfAmountPreview");
    const amtEl = document.getElementById("cfAmount");
    if (!previewEl) return;
    const cur = getCashflowMethodCurrency();
    const curLabel = cur === "VES" ? "Bs" : cur;
    if (labelEl) labelEl.textContent = `Monto (${curLabel})`;
    const val = Number(amtEl?.value || 0);
    if (!Number.isFinite(val) || val <= 0) {
      previewEl.textContent = `Ingresa el monto en ${curLabel} para ver su conversión en vivo (BCV / USDT / EUR).`;
      return;
    }
    const usdR = getActiveUsdRate();
    const usdtR = getActiveUsdtRate();
    const eurR = getActiveEurRate();
    let usdEquiv = null;
    if (cur === "USD") usdEquiv = val;
    else if (cur === "VES" && usdR) usdEquiv = val / usdR;
    else if (cur === "USDT" && usdR && usdtR) usdEquiv = (val * usdtR) / usdR;
    else if (cur === "EUR" && usdR && eurR) usdEquiv = (val * eurR) / usdR;

    if (usdEquiv === null) {
      previewEl.textContent = "Tasa en línea no disponible todavía. Actualiza las tasas.";
      return;
    }
    const bsEquiv = usdR ? formatBs(usdEquiv * usdR) : "—";
    const usdtEquiv = usdR && usdtR ? formatUsdt((usdEquiv * usdR) / usdtR) : "—";
    const eurEquiv = usdR && eurR ? `${((usdEquiv * usdR) / eurR).toFixed(2)} €` : "—";
    previewEl.textContent = `Costo en USD (BCV): ${formatUsd(usdEquiv)} · ${bsEquiv} · ${usdtEquiv} · ${eurEquiv}`;
  }

  document.getElementById("cfAmount")?.addEventListener("input", updateCashflowAmountPreview);
  document.getElementById("cfMethod")?.addEventListener("change", updateCashflowAmountPreview);

  cfProductSelect?.addEventListener("change", applyCashflowProductToForm);
  cfProductQty?.addEventListener("input", applyCashflowProductToForm);
  document.getElementById("cfType")?.addEventListener("change", applyCashflowProductToForm);
  cfNewProductBtn?.addEventListener("click", () => {
    resetProductForm();
    openProductEditor();
  });

  document.getElementById("refreshCashflowButton")?.addEventListener("click", loadCashflow);
  document.getElementById("cashflowForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (currentRole !== "admin") return;
    const btn = document.getElementById("cfSaveButton");
    const msgEl = document.getElementById("cashflowMessage");
    btn.disabled = true;
    const mType = document.getElementById("cfType").value;
    const mStatus = mType === "egreso" ? (document.getElementById("cfStatus")?.value || "pagado") : "pagado";
    const dueDateVal = document.getElementById("cfDueDate")?.value || "";
    const beneficiaryVal = document.getElementById("cfBeneficiary")?.value.trim() || "";
    let uploadedInvoicePath = null;
    const invFile = cfInvoiceFile?.files?.[0] || null;
    if (invFile) {
      const ext = (invFile.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
      const path = `${currentUserId}/cf-${Date.now()}.${ext}`;
      const { error: upErr } = await supabaseClient.storage
        .from("payment-proofs")
        .upload(path, invFile, { upsert: true, contentType: invFile.type || "image/png" });
      if (upErr) {
        btn.disabled = false;
        setMessage(msgEl, `No se pudo subir la factura: ${upErr.message}`, "error");
        return;
      }
      uploadedInvoicePath = path;
    }
    const rawAmount = Number(document.getElementById("cfAmount").value);
    const cfCur = getCashflowMethodCurrency();
    const usdR = getActiveUsdRate();
    const usdtR = getActiveUsdtRate();
    const eurR = getActiveEurRate();
    let convertedUsd = rawAmount;
    if (cfCur === "VES") {
      if (!usdR) { btn.disabled = false; setMessage(msgEl, "Falta la tasa BCV para convertir Bs a USD.", "error"); return; }
      convertedUsd = rawAmount / usdR;
    } else if (cfCur === "USDT") {
      if (!usdR || !usdtR) { btn.disabled = false; setMessage(msgEl, "Faltan tasas BCV/USDT para convertir.", "error"); return; }
      convertedUsd = (rawAmount * usdtR) / usdR;
    } else if (cfCur === "EUR") {
      if (!usdR || !eurR) { btn.disabled = false; setMessage(msgEl, "Faltan tasas BCV/EUR para convertir.", "error"); return; }
      convertedUsd = (rawAmount * eurR) / usdR;
    }
    const baseDesc = document.getElementById("cfDesc").value.trim();
    const fullDesc = cfCur === "USD" ? baseDesc : `${baseDesc} [${rawAmount.toFixed(2)} ${cfCur === "VES" ? "Bs" : cfCur}]`;
    const payload = {
      type: mType,
      status: mStatus,
      category: document.getElementById("cfCategory").value,
      beneficiary: beneficiaryVal || null,
      amount_usd: roundCurrency(convertedUsd),
      payment_method: document.getElementById("cfMethod").value,
      movement_date: document.getElementById("cfDate").value,
      due_date: dueDateVal || null,
      invoice_path: uploadedInvoicePath,
      description: fullDesc,
      created_by: currentUserId
    };
    const { error } = await supabaseClient.from("cash_movements").insert(payload);
    btn.disabled = false;
    if (error) {
      setMessage(msgEl, `No se pudo guardar: ${error.message}`, "error");
      return;
    }
    document.getElementById("cfAmount").value = "";
    document.getElementById("cfDesc").value = "";
    if (cfProductSelect) cfProductSelect.value = "";
    if (cfProductQty) cfProductQty.value = "1";
    clearCashflowInvoiceInput();
    const bEl = document.getElementById("cfBeneficiary"); if (bEl) bEl.value = "";
    const dEl = document.getElementById("cfDueDate"); if (dEl) dEl.value = "";
    await loadCashflow();
    setMessage(msgEl, mStatus === "pendiente" ? "Cuenta pendiente registrada." : "Movimiento registrado en caja.", "success");
  });
  if (refreshUsersButton) refreshUsersButton.addEventListener("click", loadUsers);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && clientEditorModal && !clientEditorModal.hidden) closeClientEditor();
  });

  if (catalogSearch) catalogSearch.addEventListener("input", renderProducts);
  if (catalogCategoryFilter) catalogCategoryFilter.addEventListener("change", renderProducts);
  if (catalogOnlyFavorites) catalogOnlyFavorites.addEventListener("change", renderProducts);
  if (catalogOnlyInStock) catalogOnlyInStock.addEventListener("change", renderProducts);
  if (catalogSortFilter) catalogSortFilter.addEventListener("change", renderProducts);
  if (catalogPriceMin) catalogPriceMin.addEventListener("input", renderProducts);
  if (catalogPriceMax) catalogPriceMax.addEventListener("input", renderProducts);
  if (clearCatalogFiltersButton) {
    clearCatalogFiltersButton.addEventListener("click", () => {
      if (catalogSearch) catalogSearch.value = "";
      if (catalogCategoryFilter) catalogCategoryFilter.value = "";
      if (catalogOnlyFavorites) catalogOnlyFavorites.checked = false;
      if (catalogOnlyInStock) catalogOnlyInStock.checked = false;
      if (catalogSortFilter) catalogSortFilter.value = "newest";
      if (catalogPriceMin) catalogPriceMin.value = "";
      if (catalogPriceMax) catalogPriceMax.value = "";
      renderProducts();
    });
  }

  if (historySearch) historySearch.addEventListener("input", renderSalesHistory);
  if (historyStatusFilter) historyStatusFilter.addEventListener("change", renderSalesHistory);
  if (historyChannelFilter) historyChannelFilter.addEventListener("change", renderSalesHistory);
  if (exportHistoryCsvButton) exportHistoryCsvButton.addEventListener("click", exportHistoryCsv);
  if (newSaleFromHistoryButton) newSaleFromHistoryButton.addEventListener("click", openPostSaleDrawer);
  if (saleInvoiceClose) saleInvoiceClose.addEventListener("click", closeSaleInvoice);
  if (saleInvoiceBackdrop) saleInvoiceBackdrop.addEventListener("click", closeSaleInvoice);
  if (invoicePrintButton) invoicePrintButton.addEventListener("click", printSaleInvoice);
  document.getElementById("invoicePdfButton")?.addEventListener("click", async () => {
    if (activeInvoiceSale) await downloadDeliveryNotePdf(activeInvoiceSale, "pos");
  });
  if (invoiceReturnButton) {
    invoiceReturnButton.addEventListener("click", async () => {
      if (!activeInvoiceSale) return;
      const saleToReturn = activeInvoiceSale;
      const list = Array.isArray(saleToReturn.sourceSales) && saleToReturn.sourceSales.length > 0
        ? saleToReturn.sourceSales
        : [saleToReturn];
      closeSaleInvoice();
      if (list.length === 1) {
        await deleteSale(list[0]);
        return;
      }
      const invCode = saleToReturn.invoiceNo || String(saleToReturn.id || "").slice(0, 8).toUpperCase() || "S/N";
      if (!window.confirm(`¿Devolver la factura ${invCode} (${list.length} productos)? Se restaurará el inventario de todos.`)) return;
      setMessage(postSaleMessage, "Devolviendo factura…");
      for (const s of list) {
        const { error } = await supabaseClient.rpc("delete_sale", { sale_id: s.id });
        if (error) {
          setMessage(postSaleMessage, `No se pudo devolver ${s.product_name}: ${error.message}`, "error");
          return;
        }
      }
      await Promise.all([loadProducts(), loadSales()]);
      broadcastLiveSync("catalog");
      setMessage(postSaleMessage, `Factura ${invCode} devuelta y stock restaurado.`, "success");
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (printStudioModal && !printStudioModal.hidden) {
        closePrintStudio();
        return;
      }
      if (saleInvoiceModal && !saleInvoiceModal.hidden) closeSaleInvoice();
    }
  });

  if (productDetailClose) productDetailClose.addEventListener("click", closeProductDetail);
  if (productDetailBackdrop) productDetailBackdrop.addEventListener("click", closeProductDetail);
  if (detailOptionBcv) detailOptionBcv.addEventListener("click", () => applyPurchaseOptionSelection("bcv"));
  if (detailOptionUsdt) detailOptionUsdt.addEventListener("click", () => applyPurchaseOptionSelection("usdt"));
  if (detailPrevImage) {
    detailPrevImage.addEventListener("click", () => {
      if (detailImages.length < 2) return;
      detailImageIndex = (detailImageIndex - 1 + detailImages.length) % detailImages.length;
      updateDetailImageView();
    });
  }
  if (detailNextImage) {
    detailNextImage.addEventListener("click", () => {
      if (detailImages.length < 2) return;
      detailImageIndex = (detailImageIndex + 1) % detailImages.length;
      updateDetailImageView();
    });
  }
  if (detailEditProduct) {
    detailEditProduct.addEventListener("click", () => {
      if (!detailProduct) return;
      const target = detailProduct;
      closeProductDetail();
      beginEdit(target);
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && productDetailModal && !productDetailModal.hidden) closeProductDetail();
  });

  if (galleryInput) {
    galleryInput.addEventListener("change", () => {
      const files = [...(galleryInput.files || [])];
      if (!files.length) return;
      const allowedImages = new Set(["image/jpeg", "image/png", "image/webp"]);
      const allowedVideos = new Set(["video/mp4", "video/webm"]);
      const invalid = files.find((file) => {
        const isImg = allowedImages.has(file.type);
        const isVid = allowedVideos.has(file.type);
        if (!isImg && !isVid) return true;
        const limit = isVid ? 25 * 1024 * 1024 : maxImageBytes;
        return file.size > limit;
      });
      if (invalid) {
        galleryInput.value = "";
        setMessage(dashboardMessage, "Cada archivo debe ser imagen (JPG, PNG, WebP hasta 5 MB) o video (MP4, WebM hasta 25 MB).", "error");
        return;
      }
      newGalleryFiles = [...newGalleryFiles, ...files];
      galleryInput.value = "";
      renderGalleryPreviews();
      setMessage(dashboardMessage, "");
    });
  }

  removeImageInput.addEventListener("change", syncImagePreview);

  async function uploadProductImage(file) {
    const safeName = file.name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100) || "product-image";
    const path = `${crypto.randomUUID()}/${safeName}`;
    const { error } = await supabaseClient.storage.from(imageBucket).upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false
    });
    if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);
    const { data } = supabaseClient.storage.from(imageBucket).getPublicUrl(path);
    return { path, url: data.publicUrl };
  }

  async function removeStoredImage(path) {
    if (!path) return null;
    const { error } = await supabaseClient.storage.from(imageBucket).remove([path]);
    return error;
  }

  productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveProductButton.disabled = true;
    setMessage(dashboardMessage, editingProductId ? "Guardando cambios…" : "Guardando producto…");
    const formData = new FormData(productForm);
    const enteredCost = Number(formData.get("cost"));
    const enteredPrice = Number(formData.get("price"));
    const currency = String(formData.get("currency_mode"));
    const stock = Number(formData.get("stock"));
    const rawCategory = String(formData.get("category"));
    const isCustomCategory = rawCategory.startsWith("custom:");
    const category = isCustomCategory ? "other" : rawCategory;
    const categoryOther = isCustomCategory ? rawCategory.slice(7).trim() : String(formData.get("category_other")).trim();
    const selectedImage = imageInput.files[0];
    const usdCostRaw = convertToUsd(enteredCost, currency);
    const usdPriceRaw = convertToUsd(enteredPrice, currency);
    if (usdCostRaw === null || usdPriceRaw === null) {
      saveProductButton.disabled = false;
      setMessage(dashboardMessage, "No se puede guardar en esa moneda sin las tasas disponibles. Actualiza o ajusta las tasas.", "error");
      return;
    }
    const cost = roundCurrency(usdCostRaw);
    const price = roundCurrency(usdPriceRaw);
    if (!Number.isFinite(cost) || !Number.isFinite(price) || cost < 0 || price < cost || !Number.isInteger(stock) || stock < 0) {
      saveProductButton.disabled = false;
      setMessage(dashboardMessage, "Revisa los valores: costo y stock no pueden ser negativos, y el precio debe ser igual o mayor al costo.", "error");
      return;
    }
    if (category === "other" && !categoryOther) {
      saveProductButton.disabled = false;
      setMessage(dashboardMessage, "Especifica la categoría seleccionada como «Otra».", "error");
      return;
    }

    const existingProduct = products.find((product) => product.id === editingProductId);
    let uploadedImage = null;
    const uploadedGallery = [];
    let cleanupWarning = "";
    try {
      if (selectedImage) uploadedImage = await uploadProductImage(selectedImage);
      if (supportsGalleryColumns && newGalleryFiles.length > 0) {
        for (const file of newGalleryFiles) {
          uploadedGallery.push(await uploadProductImage(file));
        }
      }
      const product = {
        name: String(formData.get("name")).trim(),
        description: String(formData.get("description")).trim() || null,
        cost,
        price,
        stock,
        category,
        category_other: category === "other" ? categoryOther : null,
        image_url: uploadedImage?.url || (removeImageInput.checked ? null : existingProduct?.image_url || null),
        image_path: uploadedImage?.path || (removeImageInput.checked ? null : existingProduct?.image_path || null)
      };
      if (supportsSkuColumns) {
        product.sku = String(formData.get("sku") || "").trim() || null;
        product.serial_number = String(formData.get("serial_number") || "").trim() || null;
      }
      if (supportsGalleryColumns) {
        product.gallery_urls = [
          ...existingGalleryItems.map((item) => item.url),
          ...uploadedGallery.map((item) => item.url)
        ];
        product.gallery_paths = [
          ...existingGalleryItems.map((item) => item.path).filter(Boolean),
          ...uploadedGallery.map((item) => item.path)
        ];
      }
      const request = editingProductId
        ? supabaseClient.from("products").update(product).eq("id", editingProductId)
        : supabaseClient.from("products").insert(product);
      const { error } = await request;
      if (error) {
        const tempPaths = [uploadedImage?.path, ...uploadedGallery.map((item) => item.path)].filter(Boolean);
        for (const path of tempPaths) {
          await removeStoredImage(path);
        }
        throw new Error(`No se pudo guardar el producto: ${error.message}`);
      }

      const oldImagePath = existingProduct?.image_path;
      if (oldImagePath && (uploadedImage || removeImageInput.checked)) {
        const cleanupError = await removeStoredImage(oldImagePath);
        if (cleanupError) cleanupWarning = ` El producto se guardó, pero no se pudo eliminar la imagen anterior: ${cleanupError.message}`;
      }
      for (const path of removedGalleryPaths) {
        await removeStoredImage(path);
      }
      if (!supportsGalleryColumns && newGalleryFiles.length > 0) {
        cleanupWarning = " Producto guardado. Ejecuta supabase/product-gallery-migration.sql en Supabase para activar la galería de varias fotos.";
      }
      const wasNewProduct = !editingProductId;
      resetProductForm();
      await loadProducts();
      broadcastLiveSync("catalog");
      if (wasNewProduct) broadcastNewProduct(product.name, product.price);
      setMessage(dashboardMessage, cleanupWarning || "Producto guardado.", cleanupWarning ? "error" : "success");
    } catch (error) {
      setMessage(dashboardMessage, error.message, "error");
    } finally {
      saveProductButton.disabled = false;
    }
  });

  cancelEditButton.addEventListener("click", () => {
    resetProductForm();
    setMessage(dashboardMessage, "");
  });
  refreshButton.addEventListener("click", loadProducts);
  refreshOrdersButton.addEventListener("click", loadOrders);
  refreshRateButton.addEventListener("click", refreshBcvRate);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && bcvLastRefreshDate !== getCaracasDateKey()) {
      refreshBcvRate();
    }
  });

  async function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar “${product.name}”? Esta acción no se puede deshacer.`)) return;
    setMessage(dashboardMessage, "Eliminando producto…");
    const { error } = await supabaseClient.from("products").delete().eq("id", product.id);
    if (error) {
      setMessage(dashboardMessage, `No se pudo eliminar el producto: ${error.message}`, "error");
      return;
    }
    let successMessage = "Producto eliminado.";
    const cleanupError = await removeStoredImage(product.image_path);
    if (cleanupError) successMessage = `Producto eliminado, pero no se pudo borrar su imagen de Storage: ${cleanupError.message}`;
    if (editingProductId === product.id) resetProductForm();
    await loadProducts();
    broadcastLiveSync("catalog");
    setMessage(dashboardMessage, successMessage, cleanupError ? "error" : "success");
  }

  if (!config || !/^https:\/\/[\w.-]+\.supabase\.co$/.test(config.url) || !config.anonKey || config.anonKey === "YOUR_SUPABASE_ANON_KEY") {
    loginButton.disabled = true;
    document.querySelectorAll("[data-oauth-provider]").forEach((button) => { button.disabled = true; });
    setMessage(loginMessage, "Configura la URL del proyecto y la clave anon/public en supabase-config.js para habilitar el acceso.", "error");
    return;
  }
  if (!window.supabase?.createClient) {
    loginButton.disabled = true;
    document.querySelectorAll("[data-oauth-provider]").forEach((button) => { button.disabled = true; });
    setMessage(loginMessage, "No se pudo cargar el cliente de Supabase. Comprueba tu conexión e inténtalo de nuevo.", "error");
    return;
  }

  supabaseClient = window.supabase.createClient(config.url, config.anonKey);
  window.CCTVSHOP_SUPABASE_CLIENT = supabaseClient;
  window.CCTVSHOP_SELFIE_GUIDE?.bindRecoveryWatcher(supabaseClient);
  fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.anonKey } })
    .then((r) => (r.ok ? r.json() : null))
    .then((settings) => {
      if (!settings?.external) return;
      document.querySelectorAll("[data-oauth-provider]").forEach((btn) => {
        const p = btn.dataset.oauthProvider;
        if (p && settings.external[p] === false) btn.hidden = true;
      });
    })
    .catch(() => {});
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) {
      resetProductForm();
      document.body.classList.remove("employee-session");
      currentRole = null;
      currentUserId = null;
      displayLogin();
      return;
    }
    if (event === "SIGNED_IN" && session.user?.id !== currentUserId) {
      authorizeSession(session, false);
    }
  });
  try {
    liveSyncChannel = supabaseClient
      .channel("cctvcomshop-live")
      .on("broadcast", { event: "sync" }, ({ payload }) => {
        if (!currentRole) return;
        if (payload?.scope === "orders" || payload?.scope === "all") {
          if (currentRole === "admin") loadOrders();
        }
        if (payload?.scope === "catalog" || payload?.scope === "all") {
          loadProducts();
        }
      })
      .on("broadcast", { event: "new_product" }, ({ payload }) => {
        if (!currentRole) return;
        loadProducts();
        showNewProductBanner(payload);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "payment_orders" }, () => {
        if (currentRole === "admin") loadOrders();
      })
      .subscribe();
  } catch {}
  document.getElementById("newProductBannerViewBtn")?.addEventListener("click", () => {
    const b = document.getElementById("newProductBanner");
    if (b) b.hidden = true;
    setActiveView("products");
  });
  document.getElementById("newProductBannerCloseBtn")?.addEventListener("click", () => {
    const b = document.getElementById("newProductBanner");
    if (b) b.hidden = true;
  });
  const enableNotifBtn = document.getElementById("enableNotifBtn");
  if (enableNotifBtn && "Notification" in window && Notification.permission === "granted") {
    enableNotifBtn.classList.add("is-enabled");
    enableNotifBtn.textContent = "🔔 Avisos activos";
  }
  enableNotifBtn?.addEventListener("click", async () => {
    if (!("Notification" in window)) {
      setMessage(dashboardMessage, "Tu navegador no soporta notificaciones.", "error");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      enableNotifBtn.classList.add("is-enabled");
      enableNotifBtn.textContent = "🔔 Avisos activos";
      setMessage(dashboardMessage, "Notificaciones activadas para productos nuevos.", "success");
    }
  });

  supabaseClient.auth.getSession()
    .then(({ data, error }) => {
      if (error) {
        setMessage(loginMessage, `No se pudo comprobar la sesión: ${error.message}`, "error");
        return;
      }
      return authorizeSession(data.session);
    })
    .catch((error) => setMessage(loginMessage, `Error de conexión con Supabase: ${error.message}`, "error"));
})();
