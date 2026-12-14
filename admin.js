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
  const inventoryTotal = document.getElementById("inventoryTotal");
  const refreshButton = document.getElementById("refreshButton");

  let supabaseClient;
  let editingProductId = null;
  let products = [];

  function setMessage(element, message, kind = "") {
    element.textContent = message;
    element.className = `message${kind ? ` ${kind}` : ""}`;
  }

  function formatAmount(value) {
    return new Intl.NumberFormat("es", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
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

  function resetProductForm() {
    editingProductId = null;
    productForm.reset();
    document.getElementById("productStock").value = "0";
    formTitle.textContent = "Agregar producto";
    saveProductButton.textContent = "Guardar producto";
    cancelEditButton.hidden = true;
  }

  function renderProducts() {
    productsTable.replaceChildren();
    emptyState.hidden = products.length > 0;
    productCount.textContent = String(products.length);
    inventoryTotal.textContent = formatAmount(products.reduce((total, product) => total + Number(product.price) * product.stock, 0));

    for (const product of products) {
      const row = document.createElement("tr");
      const detailsCell = document.createElement("td");
      const name = document.createElement("span");
      name.className = "product-name";
      name.textContent = product.name;
      detailsCell.append(name);
      if (product.description) {
        const description = document.createElement("span");
        description.className = "product-description";
        description.textContent = product.description;
        detailsCell.append(description);
      }

      const priceCell = document.createElement("td");
      priceCell.textContent = formatAmount(Number(product.price));
      const stockCell = document.createElement("td");
      stockCell.textContent = String(product.stock);
      const totalCell = document.createElement("td");
      totalCell.textContent = formatAmount(Number(product.price) * product.stock);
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
      row.append(detailsCell, priceCell, stockCell, totalCell, actionsCell);
      productsTable.append(row);
    }
  }

  function beginEdit(product) {
    editingProductId = product.id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productDescription").value = product.description || "";
    document.getElementById("productPrice").value = String(product.price);
    document.getElementById("productStock").value = String(product.stock);
    formTitle.textContent = "Editar producto";
    saveProductButton.textContent = "Guardar cambios";
    cancelEditButton.hidden = false;
    setMessage(dashboardMessage, "");
    document.getElementById("productName").focus();
  }

  async function loadProducts() {
    refreshButton.disabled = true;
    setMessage(dashboardMessage, "Cargando productos…");
    const { data, error } = await supabaseClient.from("products").select("id, name, description, price, stock").order("created_at", { ascending: false });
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
    await loadProducts();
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

  productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveProductButton.disabled = true;
    setMessage(dashboardMessage, editingProductId ? "Guardando cambios…" : "Guardando producto…");
    const formData = new FormData(productForm);
    const price = Number(formData.get("price"));
    const stock = Number(formData.get("stock"));
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      saveProductButton.disabled = false;
      setMessage(dashboardMessage, "Revisa el precio y la cantidad en inventario.", "error");
      return;
    }
    const product = {
      name: String(formData.get("name")).trim(),
      description: String(formData.get("description")).trim() || null,
      price,
      stock
    };
    const request = editingProductId
      ? supabaseClient.from("products").update(product).eq("id", editingProductId)
      : supabaseClient.from("products").insert(product);
    const { error } = await request;
    saveProductButton.disabled = false;
    if (error) {
      setMessage(dashboardMessage, `No se pudo guardar el producto: ${error.message}`, "error");
      return;
    }
    resetProductForm();
    await loadProducts();
    setMessage(dashboardMessage, "Producto guardado.", "success");
  });

  cancelEditButton.addEventListener("click", resetProductForm);
  refreshButton.addEventListener("click", loadProducts);

  async function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar “${product.name}”? Esta acción no se puede deshacer.`)) return;
    setMessage(dashboardMessage, "Eliminando producto…");
    const { error } = await supabaseClient.from("products").delete().eq("id", product.id);
    if (error) {
      setMessage(dashboardMessage, `No se pudo eliminar el producto: ${error.message}`, "error");
      return;
    }
    if (editingProductId === product.id) resetProductForm();
    await loadProducts();
    setMessage(dashboardMessage, "Producto eliminado.", "success");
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
