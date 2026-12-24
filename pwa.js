(() => {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // Automatic Light/Dark theme engine (Auto by local hour: 06:00-18:59 light, 19:00-05:59 dark)
  const THEME_KEY = "cctvshop_theme_mode_v1";
  const themeToggle = document.getElementById("themeToggle");
  const themeToggleIcon = document.getElementById("themeToggleIcon");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_ICONS = {
    auto: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>'
  };
  const THEME_LABELS = {
    auto: "Tema automático (día blanco / noche negro)",
    light: "Tema blanco (claro)",
    dark: "Tema negro (oscuro)"
  };

  function getSavedThemeMode() {
    try {
      const m = localStorage.getItem(THEME_KEY);
      return m === "light" || m === "dark" || m === "auto" ? m : "auto";
    } catch {
      return "auto";
    }
  }

  function resolveTheme(mode) {
    if (mode === "light" || mode === "dark") return mode;
    const hour = new Date().getHours();
    return hour >= 6 && hour < 19 ? "light" : "dark";
  }

  function applyTheme(mode) {
    const resolved = resolveTheme(mode);
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themeMode = mode;
    if (themeMeta) themeMeta.setAttribute("content", resolved === "light" ? "#ffffff" : "#06070a");
    if (themeToggleIcon) themeToggleIcon.innerHTML = THEME_ICONS[mode];
    if (themeToggle) {
      themeToggle.title = `${THEME_LABELS[mode]} — clic para cambiar`;
      themeToggle.setAttribute("aria-label", themeToggle.title);
    }
  }

  let currentThemeMode = getSavedThemeMode();
  applyTheme(currentThemeMode);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const order = ["auto", "light", "dark"];
      const next = order[(order.indexOf(currentThemeMode) + 1) % order.length];
      currentThemeMode = next;
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next);
    });
  }

  // Re-evaluate automatically every minute while in auto mode
  window.setInterval(() => {
    if (currentThemeMode === "auto") applyTheme("auto");
  }, 60000);

  // Universal Android & iPhone App Download / Install Controller
  const installButton = document.getElementById("installAppButton");
  const downloadAndroidApkLink = document.getElementById("downloadAndroidApkLink");
  const downloadIosBtn = document.getElementById("downloadIosBtn");
  const matrixIosSafariNotice = document.getElementById("matrixIosSafariNotice");
  const matrixOpenInSafariLink = document.getElementById("matrixOpenInSafariLink");
  const shareAppLinkBtn = document.getElementById("shareAppLinkBtn");
  const installModal = document.getElementById("installModal");
  const installBackdrop = document.getElementById("installBackdrop");
  const installModalClose = document.getElementById("installModalClose");
  const matrixTabAndroid = document.getElementById("matrixTabAndroid");
  const matrixTabIos = document.getElementById("matrixTabIos");
  const matrixPaneAndroid = document.getElementById("matrixPaneAndroid");
  const matrixPaneIos = document.getElementById("matrixPaneIos");
  const matrixDirectInstallBtn = document.getElementById("matrixDirectInstallBtn");
  const matrixCopyAppBtn = document.getElementById("matrixCopyAppBtn");

  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIosDevice = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isIosNonSafari = isIosDevice && /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|WhatsApp|Line/i.test(navigator.userAgent);
  let deferredPrompt = null;

  if (isStandalone && installButton) installButton.hidden = true;
  if (isIosDevice) {
    if (!isStandalone && installButton) installButton.hidden = false;
    if (downloadIosBtn && downloadAndroidApkLink) {
      downloadIosBtn.classList.remove("button-hairline");
      downloadIosBtn.classList.add("button-primary");
      downloadAndroidApkLink.classList.remove("button-primary");
      downloadAndroidApkLink.classList.add("button-hairline");
    }
    if (isIosNonSafari) {
      if (matrixIosSafariNotice) matrixIosSafariNotice.hidden = false;
      if (matrixOpenInSafariLink) {
        const target = new URL("app.html?install=ios", window.location.href).href;
        matrixOpenInSafariLink.href = target.replace(/^https:\/\//i, "x-safari-https://");
      }
    }
  }

  function setMatrixInstallTab(ios) {
    matrixTabAndroid?.classList.toggle("is-active", !ios);
    matrixTabIos?.classList.toggle("is-active", ios);
    if (matrixPaneAndroid) matrixPaneAndroid.hidden = ios;
    if (matrixPaneIos) matrixPaneIos.hidden = !ios;
  }

  function closeInstallModal() {
    if (installModal) installModal.hidden = true;
    if (installBackdrop) installBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  async function openInstallExperience(preferIos = isIosDevice) {
    if (!preferIos && deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        deferredPrompt = null;
        return;
      }
    }
    setMatrixInstallTab(preferIos);
    if (installModal && installBackdrop) {
      installModal.hidden = false;
      installBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
    }
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (installButton && !isStandalone) installButton.hidden = false;
    if (matrixDirectInstallBtn) matrixDirectInstallBtn.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (installButton) installButton.hidden = true;
    if (matrixDirectInstallBtn) matrixDirectInstallBtn.hidden = true;
    closeInstallModal();
  });

  installButton?.addEventListener("click", () => openInstallExperience(isIosDevice));
  downloadIosBtn?.addEventListener("click", (event) => {
    if (isIosNonSafari) {
      event.preventDefault();
    }
    openInstallExperience(true);
  });
  installModalClose?.addEventListener("click", closeInstallModal);
  installBackdrop?.addEventListener("click", closeInstallModal);
  matrixTabAndroid?.addEventListener("click", () => setMatrixInstallTab(false));
  matrixTabIos?.addEventListener("click", () => setMatrixInstallTab(true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && installModal && !installModal.hidden) closeInstallModal();
  });

  matrixDirectInstallBtn?.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    matrixDirectInstallBtn.hidden = true;
    closeInstallModal();
  });

  async function shareOrCopyAppLink(btn) {
    const appUrl = new URL("app.html", window.location.href).href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "CCTVComShop App",
          text: "Instala la App oficial de CCTVComShop para Android y iPhone:",
          url: appUrl
        });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(appUrl);
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = "¡Enlace copiado!";
        window.setTimeout(() => { btn.textContent = prev; }, 2200);
      }
    } catch {}
  }
  shareAppLinkBtn?.addEventListener("click", () => shareOrCopyAppLink(shareAppLinkBtn));
  matrixCopyAppBtn?.addEventListener("click", () => shareOrCopyAppLink(matrixCopyAppBtn));

  // Auth modal controls
  const authModal = document.getElementById("authModal");
  const authBackdrop = document.getElementById("authBackdrop");
  const authClose = document.getElementById("authModalClose");
  const openLoginButton = document.getElementById("openLoginButton");
  const openLoginLabel = document.getElementById("openLoginLabel");
  const loginStateDot = document.getElementById("loginStateDot");
  const openLoginInline = document.getElementById("openLoginInline");
  const openAccountFromCheckout = document.getElementById("openAccountFromCheckout");
  const footerLoginLink = document.getElementById("footerLoginLink");
  const authBackHomeBtn = document.getElementById("authBackHomeBtn");
  const authModalMessage = document.getElementById("authModalMessage");
  const shopMessage = document.getElementById("shopMessage");
  const accountEmail = document.getElementById("accountEmail");

  function openAuthModal() {
    if (!authModal || !authBackdrop) return;
    authModal.hidden = false;
    authBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    if (accountEmail && !accountEmail.closest("form")?.hidden) {
      window.setTimeout(() => accountEmail.focus(), 40);
    }
  }

  function closeAuthModal() {
    if (!authModal || !authBackdrop) return;
    authModal.hidden = true;
    authBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  [openLoginButton, openLoginInline, openAccountFromCheckout, footerLoginLink].forEach((btn) => {
    if (btn) btn.addEventListener("click", openAuthModal);
  });
  if (authClose) authClose.addEventListener("click", closeAuthModal);
  if (authBackdrop) authBackdrop.addEventListener("click", closeAuthModal);
  if (authBackHomeBtn) authBackHomeBtn.addEventListener("click", closeAuthModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && authModal && !authModal.hidden) closeAuthModal();
  });

  // Mirror status/error feedback inside the modal when open
  if (shopMessage && authModalMessage) {
    const syncMessage = () => {
      const text = shopMessage.textContent?.trim() || "";
      if (!text || authModal?.hidden) {
        authModalMessage.hidden = true;
        return;
      }
      authModalMessage.textContent = text;
      authModalMessage.className = "auth-modal-message";
      if (shopMessage.classList.contains("error")) authModalMessage.classList.add("error");
      if (shopMessage.classList.contains("success")) authModalMessage.classList.add("success");
      authModalMessage.hidden = false;
    };
    const observer = new MutationObserver(syncMessage);
    observer.observe(shopMessage, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  // Update header login state and open/close modal appropriately on sign-in
  window.addEventListener("cctvshop:role", (event) => {
    const role = event.detail?.role;
    const needsKyc = Boolean(event.detail?.needsKyc);
    const justReturned = Boolean(event.detail?.justReturnedFromOAuth);
    const signedIn = Boolean(role);
    if (openLoginButton) openLoginButton.classList.toggle("is-signed-in", signedIn);
    if (openLoginLabel) openLoginLabel.textContent = signedIn ? "Mi cuenta" : "Ingresar";
    if (loginStateDot) loginStateDot.hidden = !signedIn;
    if (openLoginInline) openLoginInline.hidden = signedIn;
    if (footerLoginLink) footerLoginLink.textContent = signedIn ? "Mi cuenta" : "Ingresar";
    if (signedIn && (needsKyc || (justReturned && (role === "admin" || role === "employee")))) {
      openAuthModal();
    } else if (signedIn && authModal && !authModal.hidden) {
      window.setTimeout(closeAuthModal, 320);
    }
  });

  // Social media links (rendered only when real HTTPS URLs are configured in supabase-config.js)
  const SOCIAL_META = {
    instagram: {
      label: "Instagram",
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
    },
    tiktok: {
      label: "TikTok",
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4v11.5a3.5 3.5 0 1 1-3-3.46"/><path d="M14 4c1 2.6 2.8 4 5.5 4.2"/></svg>'
    },
    facebook: {
      label: "Facebook",
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v5h4v-5h3l1-4h-4V8a1 1 0 0 1 1-1Z"/></svg>'
    },
    youtube: {
      label: "YouTube",
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3.5"/><path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" stroke="none"/></svg>'
    },
    telegram: {
      label: "Telegram",
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m21 4-3 16-6.5-4.5L8 19v-5L21 4Z"/><path d="m21 4-13 10"/></svg>'
    }
  };

  function isSafeHttpsUrl(value) {
    try {
      const parsed = new URL(String(value || "").trim());
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function renderSocialLinks() {
    const config = window.CCTVSHOP_SOCIAL_LINKS || {};
    const entries = Object.entries(SOCIAL_META)
      .filter(([key]) => isSafeHttpsUrl(config[key]))
      .map(([key, meta]) => ({ url: String(config[key]).trim(), ...meta }));

    ["socialLinksClosing", "socialLinksFooter"].forEach((id) => {
      const container = document.getElementById(id);
      if (!container) return;
      container.replaceChildren();
      if (!entries.length) {
        container.hidden = true;
        return;
      }
      entries.forEach(({ url, label, svg }) => {
        const anchor = document.createElement("a");
        anchor.className = "social-link";
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.setAttribute("aria-label", label);
        anchor.title = label;
        anchor.innerHTML = svg;
        container.append(anchor);
      });
      container.hidden = false;
    });
  }
  renderSocialLinks();

  // Store assistant widget (live catalog helper + optional server-side AI endpoint)
  const assistantToggle = document.getElementById("assistantToggle");
  const assistantPanel = document.getElementById("assistantPanel");
  const assistantClose = document.getElementById("assistantClose");
  const assistantMessages = document.getElementById("assistantMessages");
  const assistantForm = document.getElementById("assistantForm");
  const assistantInput = document.getElementById("assistantInput");
  const assistantModeLabel = document.getElementById("assistantModeLabel");
  const aiEndpoint = isSafeHttpsUrl(window.CCTVSHOP_ASSISTANT_ENDPOINT)
    ? String(window.CCTVSHOP_ASSISTANT_ENDPOINT).trim()
    : "";
  const whatsappPhone = String(window.CCTVSHOP_WHATSAPP_PHONE || "").replace(/\D/g, "");
  const whatsappHref = /^\d{8,15}$/.test(whatsappPhone)
    ? `https://wa.me/${whatsappPhone}`
    : "https://wa.me/message/BCNJFQWW57TFE1";
  let assistantSeeded = false;

  if (assistantModeLabel && aiEndpoint) {
    assistantModeLabel.textContent = "Asistente con IA";
  }

  function appendAssistantMessage(text, role = "bot", link = null) {
    if (!assistantMessages) return;
    const bubble = document.createElement("div");
    bubble.className = `assistant-msg ${role === "user" ? "is-user" : "is-bot"}`;
    bubble.textContent = text;
    if (link?.href && link?.label) {
      bubble.append("\n");
      const a = document.createElement("a");
      a.href = link.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = link.label;
      bubble.append(a);
    }
    assistantMessages.append(bubble);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  }

  function formatUsd(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value || 0));
  }

  function getLocalReply(query) {
    const q = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const catalog = Array.isArray(window.CCTVSHOP_CATALOG_CACHE) ? window.CCTVSHOP_CATALOG_CACHE : [];

    if (/comision|vender|trabajar|afili|revent|ganar/.test(q)) {
      return {
        text: "Regístrate desde el botón «Ingresar» (opción Crear cuenta). Podrás ofrecer los productos del catálogo al mismo precio público y ganar comisión por cada venta confirmada. Escríbenos para activar condiciones por producto.",
        link: { href: whatsappHref, label: "Consultar comisiones por WhatsApp ↗" }
      };
    }
    if (/whatsapp|contacto|asesor|hablar|telefono|numero/.test(q)) {
      return {
        text: "Atendemos directamente por WhatsApp para confirmar stock, tasas del día y envíos.",
        link: { href: whatsappHref, label: "Abrir WhatsApp ↗" }
      };
    }
    if (/comprar|pagar|pago|movil|transfer|envio|pedido|orden/.test(q)) {
      return {
        text: "Tienes dos formas rápidas:\n1) En cada producto elige la cantidad y pulsa «Comprar por WhatsApp».\n2) Inicia sesión desde «Ingresar», agrega productos al pedido y envía tu comprobante de pago móvil para validación."
      };
    }
    if (/producto|catalogo|disponible|stock|precio|cuanto/.test(q) && q.split(/\s+/).length <= 4 && catalog.length) {
      const preview = catalog.slice(0, 4).map((p) => `• ${p.name} — ${formatUsd(p.price)} (${p.stock} disp.)`).join("\n");
      const extra = catalog.length > 4 ? `\n…y ${catalog.length - 4} más en el catálogo.` : "";
      return { text: `Productos disponibles ahora:\n${preview}${extra}` };
    }

    const terms = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    if (terms.length && catalog.length) {
      const matches = catalog.filter((p) => {
        const hay = `${p.name || ""} ${p.description || ""}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return terms.some((term) => hay.includes(term));
      }).slice(0, 3);
      if (matches.length) {
        const lines = matches.map((p) => `• ${p.name} — ${formatUsd(p.price)} (${p.stock} disp.)`).join("\n");
        return {
          text: `Encontré estas opciones en el catálogo:\n${lines}`,
          link: { href: whatsappHref, label: "Confirmar por WhatsApp ↗" }
        };
      }
    }

    return {
      text: "Puedo ayudarte a buscar productos del catálogo, explicarte cómo comprar o cómo ganar comisión vendiendo. Si tienes una consulta específica, nuestro equipo responde directo por WhatsApp.",
      link: { href: whatsappHref, label: "Escribir por WhatsApp ↗" }
    };
  }

  async function handleAssistantQuery(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;
    appendAssistantMessage(text, "user");

    if (aiEndpoint) {
      const catalog = Array.isArray(window.CCTVSHOP_CATALOG_CACHE)
        ? window.CCTVSHOP_CATALOG_CACHE.slice(0, 40).map((p) => ({ name: p.name, price: p.price, stock: p.stock }))
        : [];
      try {
        const res = await fetch(aiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, products: catalog })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data?.reply) {
          appendAssistantMessage(String(data.reply), "bot");
          return;
        }
      } catch {
        // Falls back cleanly to local catalog helper when AI endpoint is unavailable.
      }
    }

    const reply = getLocalReply(text);
    appendAssistantMessage(reply.text, "bot", reply.link);
  }

  function setAssistantOpen(open) {
    if (!assistantPanel || !assistantToggle) return;
    assistantPanel.hidden = !open;
    assistantToggle.setAttribute("aria-expanded", String(open));
    if (open && !assistantSeeded) {
      assistantSeeded = true;
      appendAssistantMessage("Hola. Soy el asistente de CCTVComShop. Pregúntame por productos, cómo comprar o cómo ganar comisión vendiendo.");
    }
    if (open && assistantInput) window.setTimeout(() => assistantInput.focus(), 40);
  }

  if (assistantToggle) {
    assistantToggle.addEventListener("click", () => setAssistantOpen(Boolean(assistantPanel?.hidden)));
  }
  if (assistantClose) assistantClose.addEventListener("click", () => setAssistantOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && assistantPanel && !assistantPanel.hidden) setAssistantOpen(false);
  });
  document.querySelectorAll("[data-assistant-prompt]").forEach((chip) => {
    chip.addEventListener("click", () => handleAssistantQuery(chip.dataset.assistantPrompt));
  });
  if (assistantForm && assistantInput) {
    assistantForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const val = assistantInput.value;
      assistantInput.value = "";
      handleAssistantQuery(val);
    });
  }
})();
