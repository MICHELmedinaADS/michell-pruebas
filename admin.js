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
  const productsTable = document.getElementById("productsTable");
  const emptyState = document.getElementById("emptyState");
  const productCount = document.getElementById("productCount");
  const inventoryTotalUsd = document.getElementById("inventoryTotalUsd");
  const inventoryMarginUsd = document.getElementById("inventoryMarginUsd");
  const refreshButton = document.getElementById("refreshButton");
  const refreshRateButton = document.getElementById("refreshRateButton");
  const rateStatus = document.getElementById("rateStatus");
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
  const imageBucket = "product-images";
  const maxImageBytes = 5 * 1024 * 1024;
  const bcvRateUrl = "https://ve.dolarapi.com/v1/dolares/oficial";
  const bcvOfficialUrl = "https://www.bcv.org.ve/";
  const categoryLabels = {
    resale: "Productos para reventa",
    professional_services: "Servicios profesionales",
    security: "Seguridad CCTV",
    ecommerce_mentoring: "Mentoría de e-commerce",
    other: "Otra"
  };

  let supabaseClient;
  let editingProductId = null;
  let products = [];
  let objectUrl = null;
  let bcvRate = null;
  let bcvUpdatedAt = null;
  let bcvRefreshTimer = null;
  let bcvLastRefreshDate = null;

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
    if (bcvRate) {
      bs.textContent = formatBs(usdValue * bcvRate);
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
    if (bcvRate) {
      bs.textContent = formatBs(usdValue * bcvRate);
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

  function resetProductForm() {
    revokeObjectUrl();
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

  function getCategoryName(product) {
    return product.category === "other"
      ? product.category_other || "Otra"
      : categoryLabels[product.category] || "Sin categoría";
  }

  function renderProducts() {
    productsTable.replaceChildren();
    emptyState.hidden = products.length > 0;
    productCount.textContent = String(products.length);
    const inventoryCost = products.reduce((total, product) => total + Number(product.cost) * product.stock, 0);
    const inventoryMargin = products.reduce((total, product) => total + (Number(product.price) - Number(product.cost)) * product.stock, 0);
    setDualAmount(inventoryTotalUsd, inventoryCost);
    setDualAmount(inventoryMarginUsd, inventoryMargin);

    for (const product of products) {
      const row = document.createElement("tr");
      const detailsCell = document.createElement("td");
      detailsCell.className = "product-cell";
      if (product.image_url) {
        const image = document.createElement("img");
        image.className = "product-thumbnail";
        image.src = product.image_url;
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => image.classList.add("image-unavailable");
        detailsCell.append(image);
      } else {
        const placeholder = document.createElement("span");
        placeholder.className = "product-thumbnail image-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        placeholder.textContent = "—";
        detailsCell.append(placeholder);
      }
      const text = document.createElement("span");
      text.className = "product-cell-text";
      const name = document.createElement("span");
      name.className = "product-name";
      name.textContent = product.name;
      text.append(name);
      if (product.description) {
        const description = document.createElement("span");
        description.className = "product-description";
        description.textContent = product.description;
        text.append(description);
      }
      detailsCell.append(text);

      const categoryCell = document.createElement("td");
      categoryCell.textContent = getCategoryName(product);
      const costCell = document.createElement("td");
      setDualCell(costCell, Number(product.cost));
      const priceCell = document.createElement("td");
      setDualCell(priceCell, Number(product.price));
      const stockCell = document.createElement("td");
      stockCell.textContent = String(product.stock);
      const totalCell = document.createElement("td");
      setDualCell(totalCell, Number(product.cost) * product.stock);
      const marginCell = document.createElement("td");
      setDualCell(marginCell, (Number(product.price) - Number(product.cost)) * product.stock);
      const actionsCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Editar";
      editButton.addEventListener("click", () => beginEdit(product));
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-button";
      deleteButton.textContent = "Eliminar";
      deleteButton.addEventListener("click", () => deleteProduct(product));
      actions.append(editButton, deleteButton);
      actionsCell.append(actions);
      row.append(detailsCell, categoryCell, costCell, priceCell, stockCell, totalCell, marginCell, actionsCell);
      productsTable.append(row);
    }
  }

  async function refreshBcvRate() {
    refreshRateButton.disabled = true;
    rateStatus.classList.remove("error");
    rateStatus.textContent = "Consultando tasa BCV…";
    try {
      const response = await fetch(bcvRateUrl, { headers: { Accept: "application/json" }, cache: "no-store" });
      if (!response.ok) throw new Error(`el servicio respondió ${response.status}`);
      const data = await response.json();
      const source = `${data.fuente || ""} ${data.nombre || ""}`.trim();
      if (source && !/bcv|oficial/i.test(source)) throw new Error("la fuente no confirmó que sea la tasa oficial BCV");
      const rate = Number(data.venta ?? data.promedio);
      if (!Number.isFinite(rate) || rate <= 0) throw new Error("la tasa recibida no es válida");
      const dateValue = data.fechaActualizacion || data.fecha || null;
      const parsedDate = dateValue ? new Date(dateValue) : new Date();
      if (Number.isNaN(parsedDate.getTime())) throw new Error("la fecha de actualización recibida no es válida");
      bcvRate = rate;
      bcvUpdatedAt = parsedDate;
      bcvLastRefreshDate = getCaracasDateKey();
      const formattedDate = new Intl.DateTimeFormat("es-VE", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Caracas"
      }).format(bcvUpdatedAt);
      rateStatus.textContent = `Tasa BCV reportada: 1 USD = ${formatBs(bcvRate)} · Actualizada ${formattedDate}`;
      renderProducts();
    } catch (error) {
      rateStatus.classList.add("error");
      if (bcvRate) {
        rateStatus.textContent = `No se pudo actualizar la tasa BCV; se conserva el último dato (${formatBs(bcvRate)}). ${error.message}`;
      } else {
        appendBcvUnavailableLink(rateStatus, "No se pudo consultar la tasa BCV. Conversión a Bs desactivada");
      }
    } finally {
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
    revokeObjectUrl();
    editingProductId = product.id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productDescription").value = product.description || "";
    categorySelect.value = product.category || "other";
    otherCategoryField.hidden = categorySelect.value !== "other";
    otherCategoryInput.required = categorySelect.value === "other";
    otherCategoryInput.value = product.category_other || "";
    currencyMode.value = "USD";
    document.getElementById("productCost").value = String(product.cost);
    document.getElementById("productPrice").value = String(product.price);
    document.getElementById("productStock").value = String(product.stock);
    imageInput.value = "";
    removeImageInput.checked = false;
    removeImageLabel.hidden = !product.image_url;
    syncImagePreview();
    formTitle.textContent = "Editar producto";
    saveProductButton.textContent = "Guardar cambios";
    cancelEditButton.hidden = false;
    setMessage(dashboardMessage, "");
    document.getElementById("productName").focus();
  }

  async function loadProducts() {
    refreshButton.disabled = true;
    setMessage(dashboardMessage, "Cargando productos…");
    const { data, error } = await supabaseClient.from("products")
      .select("id, name, description, cost, price, stock, category, category_other, image_url, image_path")
      .order("created_at", { ascending: false });
    refreshButton.disabled = false;
    if (error) {
      setMessage(dashboardMessage, `No se pudieron cargar los productos: ${error.message}`, "error");
      return;
    }
    products = data;
    renderProducts();
    setMessage(dashboardMessage, "");
  }

  async function authorizeSession(session) {
    if (!session) {
      displayLogin();
      return;
    }
    const { data, error } = await supabaseClient.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle();
    if (error) {
      await supabaseClient.auth.signOut();
      displayLogin();
      setMessage(loginMessage, `No se pudo verificar el acceso de administrador: ${error.message}`, "error");
      return;
    }
    if (!data) {
      await supabaseClient.auth.signOut();
      displayLogin();
      setMessage(loginMessage, "Esta cuenta no tiene permisos de administración.", "error");
      return;
    }
    displayDashboard();
    setMessage(loginMessage, "");
    await Promise.all([loadProducts(), refreshBcvRate()]);
    scheduleDailyBcvRefresh();
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginButton.disabled = true;
    setMessage(loginMessage, "Verificando acceso…");
    const formData = new FormData(loginForm);
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password"))
    });
    loginButton.disabled = false;
    if (error) {
      setMessage(loginMessage, `No se pudo iniciar sesión: ${error.message}`, "error");
      return;
    }
    await authorizeSession(data.session);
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
    displayLogin();
    setMessage(loginMessage, "Sesión cerrada.", "success");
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
    if (!bcvRate && currencyMode.value === "VES") {
      currencyMode.value = "USD";
      setMessage(dashboardMessage, "No se puede ingresar en Bs hasta obtener la tasa BCV. Actualiza la tasa e inténtalo de nuevo.", "error");
      return;
    }
    const rate = bcvRate;
    if (currencyMode.value === "VES" && rate) {
      if (costInput.value !== "") costInput.value = String(roundCurrency(Number(costInput.value) * rate));
      if (priceInput.value !== "") priceInput.value = String(roundCurrency(Number(priceInput.value) * rate));
    } else if (currencyMode.value === "USD" && rate) {
      if (costInput.value !== "") costInput.value = String(roundCurrency(Number(costInput.value) / rate));
      if (priceInput.value !== "") priceInput.value = String(roundCurrency(Number(priceInput.value) / rate));
    }
    setMessage(dashboardMessage, "");
  });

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
    const category = String(formData.get("category"));
    const categoryOther = String(formData.get("category_other")).trim();
    const selectedImage = imageInput.files[0];
    if (currency === "VES" && !bcvRate) {
      saveProductButton.disabled = false;
      setMessage(dashboardMessage, "No se puede guardar en Bs sin una tasa BCV disponible. Actualiza la tasa e inténtalo de nuevo.", "error");
      return;
    }
    const cost = roundCurrency(currency === "VES" ? enteredCost / bcvRate : enteredCost);
    const price = roundCurrency(currency === "VES" ? enteredPrice / bcvRate : enteredPrice);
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
    let cleanupWarning = "";
    try {
      if (selectedImage) uploadedImage = await uploadProductImage(selectedImage);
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
      const request = editingProductId
        ? supabaseClient.from("products").update(product).eq("id", editingProductId)
        : supabaseClient.from("products").insert(product);
      const { error } = await request;
      if (error) {
        if (uploadedImage) {
          const cleanupError = await removeStoredImage(uploadedImage.path);
          if (cleanupError) throw new Error(`No se pudo guardar el producto: ${error.message}. Además, la imagen temporal no se pudo limpiar: ${cleanupError.message}`);
        }
        throw new Error(`No se pudo guardar el producto: ${error.message}`);
      }

      const oldImagePath = existingProduct?.image_path;
      if (oldImagePath && (uploadedImage || removeImageInput.checked)) {
        const cleanupError = await removeStoredImage(oldImagePath);
        if (cleanupError) cleanupWarning = ` El producto se guardó, pero no se pudo eliminar la imagen anterior: ${cleanupError.message}`;
      }
      resetProductForm();
      await loadProducts();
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
    setMessage(dashboardMessage, successMessage, cleanupError ? "error" : "success");
  }

  if (!config || !/^https:\/\/[\w.-]+\.supabase\.co$/.test(config.url) || !config.anonKey || config.anonKey === "YOUR_SUPABASE_ANON_KEY") {
    loginButton.disabled = true;
    setMessage(loginMessage, "Configura la URL del proyecto y la clave anon/public en supabase-config.js para habilitar el acceso.", "error");
    return;
  }
  if (!window.supabase?.createClient) {
    loginButton.disabled = true;
    setMessage(loginMessage, "No se pudo cargar el cliente de Supabase. Comprueba tu conexión e inténtalo de nuevo.", "error");
    return;
  }

  supabaseClient = window.supabase.createClient(config.url, config.anonKey);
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
