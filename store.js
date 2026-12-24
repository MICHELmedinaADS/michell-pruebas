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
  const maxProofBytes = 5 * 1024 * 1024;
  const maxDocumentBytes = 10 * 1024 * 1024;
  const proofTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const documentTypes = new Set([...proofTypes, "application/pdf"]);
  let supabaseClient;
  let products = [];
  let cart = new Map();
  let currentUser = null;
  let profile = null;

  function setMessage(text, kind = "") {
    message.textContent = text;
    message.className = `shop-message${kind ? ` ${kind}` : ""}`;
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value));
  }

  function getWhatsappUrl(product, quantity) {
    // La tienda usa products_catalog, una vista pública que excluye costos y márgenes.
    const phone = String(window.CCTVSHOP_WHATSAPP_PHONE || "").replace(/\D/g, "");
    if (!/^\d{8,15}$/.test(phone) || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return null;
    const total = Math.round(Number(product.price) * quantity * 100) / 100;
    const text = [
      "Hola, quiero comprar por CCTVComShop:",
      `Producto: ${product.name}`,
      `Cantidad: ${quantity}`,
      `Precio unitario: ${formatPrice(product.price)}`,
      `Total: ${formatPrice(total)}`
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
      description.textContent = `${product.name} · ${quantity} × ${formatPrice(product.price)}`;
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
    document.getElementById("cartTotal").textContent = formatPrice(total);
    checkoutForm.hidden = !currentUser || window.CCTVSHOP_CURRENT_ROLE === "employee";
  }

  function renderProducts() {
    productContainer.replaceChildren();
    if (!products.length) {
      productContainer.textContent = "No hay productos disponibles en este momento.";
      return;
    }

    for (const product of products) {
      const card = document.createElement("article");
      card.className = "shop-product";
      if (product.image_url) {
        const image = document.createElement("img");
        image.src = product.image_url;
        image.alt = "";
        image.loading = "lazy";
        card.append(image);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "shop-product-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        const logoImg = document.createElement("img");
        logoImg.src = "assets/cctvcomshop-logo.png";
        logoImg.alt = "";
        logoImg.loading = "lazy";
        placeholder.append(logoImg);
        card.append(placeholder);
      }
      const title = document.createElement("h3");
      title.textContent = product.name;
      const description = document.createElement("p");
      description.textContent = product.description || "";
      const price = document.createElement("strong");
      price.textContent = formatPrice(product.price);
      const stock = document.createElement("small");
      stock.textContent = product.stock > 0 ? `${product.stock} disponible(s)` : "Agotado";
      const quantityLabel = document.createElement("label");
      quantityLabel.className = "shop-product-quantity";
      quantityLabel.textContent = "Cantidad para WhatsApp";
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.min = "1";
      quantityInput.max = String(product.stock);
      quantityInput.step = "1";
      quantityInput.value = "1";
      quantityInput.inputMode = "numeric";
      quantityInput.setAttribute("aria-label", `Cantidad de ${product.name} para comprar por WhatsApp`);
      quantityLabel.append(quantityInput);
      const actions = document.createElement("div");
      actions.className = "shop-product-actions";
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
        const url = getWhatsappUrl(product, quantity);
        whatsappButton.href = url || "#";
        whatsappButton.setAttribute("aria-disabled", String(!url));
        if (url) whatsappButton.removeAttribute("title");
        else whatsappButton.title = "Configura un número de WhatsApp válido o una cantidad disponible.";
      };
      quantityInput.addEventListener("input", updateWhatsappLink);
      whatsappButton.addEventListener("click", (event) => {
        if (whatsappButton.getAttribute("aria-disabled") === "true") event.preventDefault();
      });
      updateWhatsappLink();
      actions.append(whatsappButton, button);
      card.append(title, description, price, stock, quantityLabel, actions);
      productContainer.append(card);
    }
    renderCart();
  }

  async function loadProducts() {
    const { data, error } = await supabaseClient.from("products_catalog")
      .select("id, name, description, price, stock, category, image_url")
      .gt("stock", 0)
      .order("name");
    if (error) throw new Error(`No se pudo cargar el catálogo: ${error.message}`);
    products = data || [];
    window.CCTVSHOP_CATALOG_CACHE = products;
    for (const productId of cart.keys()) {
      if (!products.some((product) => product.id === productId)) cart.delete(productId);
    }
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
