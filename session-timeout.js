(() => {
  const TIMEOUT_MS = 15 * 60 * 1000; // 15 minutos
  const CHECK_INTERVAL_MS = 10 * 1000;
  const THROTTLE_MS = 5 * 1000;
  const ACTIVITY_KEY = "cctvshop_last_activity_v1";
  const NOTICE_KEY = "cctvshop_timeout_notice_v1";

  function readTimestamp(key) {
    try {
      const n = Number(localStorage.getItem(key) || 0);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  }

  function writeTimestamp(key, value) {
    try {
      if (value) localStorage.setItem(key, String(value));
      else localStorage.removeItem(key);
    } catch {}
  }

  // Capture whether an existing session already exceeded 15 min before any new click overwrites it
  const initialLastActivity = readTimestamp(ACTIVITY_KEY);
  let expiredOnBoot = initialLastActivity > 0 && (Date.now() - initialLastActivity >= TIMEOUT_MS);
  let hasActiveSession = false;
  let signingOut = false;
  let lastRecordedAt = 0;

  function showTimeoutFeedback() {
    const msg = "Tu sesión se cerró automáticamente tras 15 minutos de inactividad.";
    const adminMsg = document.getElementById("loginMessage");
    if (adminMsg) {
      adminMsg.textContent = msg;
      adminMsg.className = "message error";
    }
    const shopMsg = document.getElementById("shopMessage");
    if (shopMsg) {
      shopMsg.textContent = msg;
      shopMsg.className = "shop-message error";
    }
    const accountStatus = document.getElementById("accountStatus");
    if (accountStatus) {
      accountStatus.textContent = msg;
    }
    const appToast = document.getElementById("appToast");
    if (appToast) {
      appToast.textContent = msg;
      appToast.className = "app-toast error";
      appToast.hidden = false;
      window.setTimeout(() => { appToast.hidden = true; }, 5000);
    }
  }

  function recordActivity(force = false) {
    if (!hasActiveSession || signingOut) return;
    const now = Date.now();
    if (!force && now - lastRecordedAt < THROTTLE_MS) return;
    lastRecordedAt = now;
    writeTimestamp(ACTIVITY_KEY, now);
  }

  async function triggerInactivitySignOut(client) {
    if (signingOut || !client) return;
    signingOut = true;
    hasActiveSession = false;
    expiredOnBoot = false;
    writeTimestamp(NOTICE_KEY, Date.now());
    writeTimestamp(ACTIVITY_KEY, 0);
    try {
      await client.auth.signOut();
    } catch {}
    signingOut = false;
    showTimeoutFeedback();
  }

  async function evaluateTimeout() {
    const client = window.CCTVSHOP_SUPABASE_CLIENT;
    if (!client || signingOut || !hasActiveSession) return;
    const last = readTimestamp(ACTIVITY_KEY);
    if (!last) {
      recordActivity(true);
      return;
    }
    if (Date.now() - last >= TIMEOUT_MS) {
      await triggerInactivitySignOut(client);
    }
  }

  function attachToClient(client) {
    client.auth.getSession().then(({ data }) => {
      const session = data?.session || null;
      if (session) {
        if (expiredOnBoot) {
          triggerInactivitySignOut(client);
          return;
        }
        hasActiveSession = true;
        if (!readTimestamp(ACTIVITY_KEY)) recordActivity(true);
      } else {
        hasActiveSession = false;
        expiredOnBoot = false;
        writeTimestamp(ACTIVITY_KEY, 0);
      }
    }).catch(() => {});

    client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN") {
        expiredOnBoot = false;
        hasActiveSession = true;
        writeTimestamp(NOTICE_KEY, 0);
        recordActivity(true);
        return;
      }
      if (event === "SIGNED_OUT" || !session) {
        hasActiveSession = false;
        expiredOnBoot = false;
        writeTimestamp(ACTIVITY_KEY, 0);
        const noticeTs = readTimestamp(NOTICE_KEY);
        if (noticeTs && Date.now() - noticeTs < 15000) {
          showTimeoutFeedback();
        }
        return;
      }
      hasActiveSession = true;
    });
  }

  ["pointerdown", "keydown", "touchstart", "scroll", "click", "mousemove"].forEach((ev) => {
    window.addEventListener(ev, () => recordActivity(false), { passive: true });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === NOTICE_KEY && event.newValue) {
      hasActiveSession = false;
      showTimeoutFeedback();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) evaluateTimeout();
  });
  window.addEventListener("focus", evaluateTimeout);

  // Wait for page script to initialize window.CCTVSHOP_SUPABASE_CLIENT
  let attempts = 0;
  const bootTimer = window.setInterval(() => {
    attempts += 1;
    const client = window.CCTVSHOP_SUPABASE_CLIENT;
    if (client) {
      window.clearInterval(bootTimer);
      attachToClient(client);
      window.setInterval(evaluateTimeout, CHECK_INTERVAL_MS);
    } else if (attempts > 80) {
      window.clearInterval(bootTimer);
    }
  }, 100);
})();
