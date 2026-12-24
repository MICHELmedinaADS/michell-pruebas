(() => {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // PWA install button
  const installButton = document.getElementById("installAppButton");
  let deferredPrompt = null;
  if (installButton) {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event;
      installButton.hidden = false;
    });
    installButton.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      installButton.disabled = true;
      try {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } finally {
        deferredPrompt = null;
        installButton.disabled = false;
        installButton.hidden = true;
      }
    });
    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      installButton.hidden = true;
    });
  }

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

  // Update header login state and close modal on successful sign-in
  window.addEventListener("cctvshop:role", (event) => {
    const role = event.detail?.role;
    const signedIn = Boolean(role);
    if (openLoginButton) openLoginButton.classList.toggle("is-signed-in", signedIn);
    if (openLoginLabel) openLoginLabel.textContent = signedIn ? "Mi cuenta" : "Ingresar";
    if (loginStateDot) loginStateDot.hidden = !signedIn;
    if (openLoginInline) openLoginInline.hidden = signedIn;
    if (footerLoginLink) footerLoginLink.textContent = signedIn ? "Mi cuenta" : "Ingresar";
    if (signedIn && authModal && !authModal.hidden) {
      window.setTimeout(closeAuthModal, 320);
    }
  });
})();
