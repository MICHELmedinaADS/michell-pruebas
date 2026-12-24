(() => {
  if (window.CCTVSHOP_SELFIE_GUIDE) return;

  const OAUTH_RETURN_KEY = "cctvshop_oauth_return_v1";
  const OAUTH_DONE_KEY = "cctvshop_oauth_done_v1";
  const INITIAL_URL_RAW = `${window.location.hash || ""}${window.location.search || ""}`;
  const HAD_AUTH_CALLBACK_IN_URL = /access_token=|refresh_token=|code=|error_description=/i.test(INITIAL_URL_RAW);
  const HAD_RECOVERY_IN_URL = /type=recovery/i.test(INITIAL_URL_RAW);

  function injectStyles() {
    if (document.getElementById("selfieGuideStyles")) return;
    const style = document.createElement("style");
    style.id = "selfieGuideStyles";
    style.textContent = `
      /* Senior Fintech / Biometric Registration & KYC Design System */
      .auth-modal.is-expanded {
        width: min(540px, calc(100% - 24px));
      }
      .auth-seg-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        padding: 4px;
        margin-bottom: 16px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .auth-seg-tab {
        min-height: 38px;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: #94a3b8;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: -0.01em;
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
      }
      .auth-seg-tab:hover { color: #f8fafc; }
      .auth-seg-tab.is-active {
        background: linear-gradient(135deg, #c81926 0%, #99111b 100%);
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(200, 25, 38, 0.35);
      }

      .reg-section-block {
        display: grid;
        gap: 10px;
        padding: 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.025);
        border: 1px solid rgba(255, 255, 255, 0.075);
        margin-bottom: 6px;
      }
      .reg-section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
      .reg-section-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: #f87171;
      }
      .reg-section-tag i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #ef4444;
        box-shadow: 0 0 8px rgba(239, 68, 68, 0.7);
      }
      .reg-section-sub {
        font-size: 11px;
        color: #94a3b8;
      }

      .auth-form label,
      #appAuthForm label,
      #appProfileForm label {
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.01em;
        color: #cbd5e1;
        margin-bottom: 2px;
      }
      .auth-form input:not([type="file"]),
      #appAuthForm input:not([type="file"]),
      #appProfileForm input:not([type="file"]),
      #appProfileForm textarea {
        min-height: 42px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.11);
        background: rgba(9, 12, 18, 0.65);
        color: #f8fafc;
        padding: 9px 13px;
        font-size: 13.5px;
        transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
      }
      .auth-form input:not([type="file"]):focus,
      #appAuthForm input:not([type="file"]):focus,
      #appProfileForm input:not([type="file"]):focus,
      #appProfileForm textarea:focus {
        outline: none;
        border-color: #ef4444;
        background: rgba(12, 16, 24, 0.92);
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.18);
      }

      /* Bespoke KYC Identity Media Cards (Zero raw file inputs) */
      .kyc-file-hidden {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        padding: 0 !important;
        margin: -1px !important;
        overflow: hidden !important;
        clip: rect(0, 0, 0, 0) !important;
        white-space: nowrap !important;
        border: 0 !important;
      }
      .kyc-cards-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 480px) {
        .kyc-cards-grid {
          grid-template-columns: 1fr;
        }
      }
      .kyc-media-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 11px;
        border-radius: 14px;
        background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%);
        border: 1px solid rgba(255, 255, 255, 0.1);
        transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
      }
      .kyc-media-card:hover {
        border-color: rgba(239, 68, 68, 0.42);
      }
      .kyc-media-card.is-ready {
        border-color: rgba(34, 197, 94, 0.45);
        background: linear-gradient(180deg, rgba(34,197,94,0.07) 0%, rgba(255,255,255,0.015) 100%);
      }
      .kyc-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .kyc-card-step {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #94a3b8;
      }
      .kyc-status-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(34, 197, 94, 0.16);
        color: #4ade80;
        border: 1px solid rgba(34, 197, 94, 0.3);
      }
      .kyc-pending-pill {
        font-size: 10px;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        color: #94a3b8;
      }
      .kyc-media-card.is-ready .kyc-pending-pill { display: none; }

      .kyc-viewport {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 10.5;
        border-radius: 11px;
        overflow: hidden;
        background: radial-gradient(circle at 50% 35%, rgba(220, 38, 38, 0.11), rgba(8, 10, 16, 0.85));
        border: 1px dashed rgba(255, 255, 255, 0.16);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 10px;
        cursor: pointer;
        box-sizing: border-box;
        transition: border-color 0.2s ease, background 0.2s ease;
      }
      .kyc-viewport:hover {
        border-color: rgba(239, 68, 68, 0.55);
        background: radial-gradient(circle at 50% 35%, rgba(220, 38, 38, 0.18), rgba(8, 10, 16, 0.9));
      }
      .kyc-media-card.is-ready .kyc-viewport {
        border-style: solid;
        border-color: rgba(34, 197, 94, 0.4);
        padding: 0;
      }
      /* Corner viewfinder brackets */
      .kyc-viewport::before,
      .kyc-viewport::after {
        content: "";
        position: absolute;
        width: 12px;
        height: 12px;
        border-color: rgba(248, 113, 113, 0.55);
        border-style: solid;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }
      .kyc-viewport::before {
        top: 7px; left: 7px;
        border-width: 1.5px 0 0 1.5px;
        border-top-left-radius: 4px;
      }
      .kyc-viewport::after {
        bottom: 7px; right: 7px;
        border-width: 0 1.5px 1.5px 0;
        border-bottom-right-radius: 4px;
      }
      .kyc-media-card.is-ready .kyc-viewport::before,
      .kyc-media-card.is-ready .kyc-viewport::after {
        opacity: 0;
      }

      .kyc-empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        pointer-events: none;
      }
      .kyc-media-card.is-ready .kyc-empty-state {
        display: none;
      }
      .kyc-icon-ring {
        width: 38px;
        height: 38px;
        border-radius: 11px;
        display: grid;
        place-items: center;
        background: rgba(220, 38, 38, 0.14);
        border: 1px solid rgba(239, 68, 68, 0.32);
        color: #f87171;
      }
      .kyc-empty-title {
        font-size: 12px;
        font-weight: 700;
        color: #f1f5f9;
        line-height: 1.25;
      }
      .kyc-empty-hint {
        font-size: 10.5px;
        color: #94a3b8;
        line-height: 1.3;
      }

      .kyc-preview {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        border: 0;
        border-radius: 0;
      }
      .kyc-preview[hidden] { display: none !important; }

      .kyc-preview-caption {
        position: absolute;
        inset: auto 0 0 0;
        padding: 5px 8px;
        background: linear-gradient(180deg, transparent, rgba(5, 8, 14, 0.88));
        color: #e2e8f0;
        font-size: 10.5px;
        font-weight: 600;
        display: none;
        align-items: center;
        justify-content: space-between;
      }
      .kyc-media-card.is-ready .kyc-preview-caption {
        display: flex;
      }

      .kyc-card-actions {
        display: grid;
        grid-template-columns: 1fr;
        gap: 6px;
      }
      .kyc-card-actions.is-dual {
        grid-template-columns: 1.25fr 0.9fr;
      }
      .kyc-action-btn {
        min-height: 34px;
        padding: 0 10px;
        border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.05);
        color: #e2e8f0;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        cursor: pointer;
        text-align: center;
        box-sizing: border-box;
        transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }
      .kyc-action-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(255, 255, 255, 0.22);
        color: #ffffff;
      }
      .kyc-action-btn.is-primary {
        background: rgba(200, 25, 38, 0.2);
        border-color: rgba(239, 68, 68, 0.48);
        color: #fecaca;
      }
      .kyc-action-btn.is-primary:hover {
        background: #c81926;
        border-color: #ef4444;
        color: #ffffff;
      }

      .kyc-alert-banner {
        padding: 11px 13px;
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(220, 38, 38, 0.14), rgba(220, 38, 38, 0.05));
        border: 1px solid rgba(239, 68, 68, 0.32);
        font-size: 12px;
        line-height: 1.45;
        color: #f1f5f9;
      }
      .auth-forgot-btn {
        background: none;
        border: 0;
        padding: 4px 0;
        color: #f87171;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
        text-decoration: none;
      }
      .auth-forgot-btn:hover { text-decoration: underline; }

      /* Light theme overrides for Senior KYC Cards */
      [data-theme="light"] .auth-seg-tabs {
        background: #f1f5f9;
        border-color: #e2e8f0;
      }
      [data-theme="light"] .auth-seg-tab { color: #475569; }
      [data-theme="light"] .auth-seg-tab.is-active { color: #ffffff; }
      [data-theme="light"] .reg-section-block {
        background: #f8fafc;
        border-color: #e2e8f0;
      }
      [data-theme="light"] .reg-section-head { border-bottom-color: #e2e8f0; }
      [data-theme="light"] .reg-section-tag { color: #b91c1c; }
      [data-theme="light"] .reg-section-sub { color: #64748b; }
      [data-theme="light"] .auth-form label,
      [data-theme="light"] #appAuthForm label,
      [data-theme="light"] #appProfileForm label { color: #334155; }
      [data-theme="light"] .auth-form input:not([type="file"]),
      [data-theme="light"] #appAuthForm input:not([type="file"]),
      [data-theme="light"] #appProfileForm input:not([type="file"]),
      [data-theme="light"] #appProfileForm textarea {
        background: #ffffff;
        border-color: #cbd5e1;
        color: #0f172a;
      }
      [data-theme="light"] .kyc-media-card {
        background: #ffffff;
        border-color: #cbd5e1;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      }
      [data-theme="light"] .kyc-media-card.is-ready {
        border-color: #22c55e;
        background: #f0fdf4;
      }
      [data-theme="light"] .kyc-card-step { color: #475569; }
      [data-theme="light"] .kyc-pending-pill { background: #f1f5f9; color: #64748b; }
      [data-theme="light"] .kyc-status-pill { background: #dcfce7; color: #15803d; border-color: #86efac; }
      [data-theme="light"] .kyc-viewport {
        background: radial-gradient(circle at 50% 35%, rgba(220, 38, 38, 0.06), #f8fafc);
        border-color: #cbd5e1;
      }
      [data-theme="light"] .kyc-empty-title { color: #0f172a; }
      [data-theme="light"] .kyc-empty-hint { color: #64748b; }
      [data-theme="light"] .kyc-action-btn {
        background: #f1f5f9;
        border-color: #cbd5e1;
        color: #1e293b;
      }
      [data-theme="light"] .kyc-action-btn:hover { background: #e2e8f0; color: #0f172a; }
      [data-theme="light"] .kyc-action-btn.is-primary {
        background: #fef2f2;
        border-color: #fca5a5;
        color: #b91c1c;
      }
      [data-theme="light"] .kyc-action-btn.is-primary:hover {
        background: #c81926;
        border-color: #c81926;
        color: #ffffff;
      }
      [data-theme="light"] .kyc-alert-banner {
        background: #fff1f2;
        border-color: #fecdd3;
        color: #881337;
      }
      [data-theme="light"] .auth-forgot-btn { color: #b91c1c; }

      /* Biometric Live Selfie Scanner Modal */
      .selfie-guide-backdrop {
        position: fixed; inset: 0; z-index: 9998;
        background: rgba(5, 7, 12, 0.88);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: center;
        padding: 16px;
      }
      .selfie-guide-backdrop[hidden] { display: none; }
      .selfie-guide-modal {
        width: 100%; max-width: 410px;
        background: linear-gradient(180deg, #131722 0%, #0b0e15 100%);
        color: #f8fafc;
        border: 1px solid rgba(255,255,255,0.13);
        border-top: 2px solid #ef4444;
        border-radius: 24px; padding: 22px 20px 20px;
        box-shadow: 0 32px 80px rgba(0,0,0,0.75);
        text-align: center;
        font-family: inherit;
      }
      .selfie-guide-eyebrow {
        margin: 0 0 4px; font-size: 10.5px; font-weight: 700;
        letter-spacing: 0.14em; text-transform: uppercase; color: #f87171;
      }
      .selfie-guide-title { margin: 0 0 4px; font-size: 19px; font-weight: 700; letter-spacing: -0.02em; }
      .selfie-guide-sub { margin: 0 0 14px; font-size: 12px; color: #94a3b8; }
      .selfie-stage {
        position: relative; width: 236px; height: 288px;
        margin: 0 auto 14px; border-radius: 50%;
        overflow: hidden; background: #07090e;
        border: 3px solid #ef4444;
        box-shadow: 0 0 0 7px rgba(239, 68, 68, 0.15), inset 0 0 24px rgba(0,0,0,0.6);
        transition: border-color 0.3s ease, box-shadow 0.3s ease;
      }
      .selfie-stage.is-done {
        border-color: #22c55e;
        box-shadow: 0 0 0 7px rgba(34, 197, 94, 0.22);
      }
      .selfie-stage video {
        width: 100%; height: 100%; object-fit: cover;
        transform: scaleX(-1);
      }
      .selfie-arrow {
        position: absolute; top: 50%; transform: translateY(-50%);
        font-size: 24px; font-weight: 800; color: #fff;
        background: rgba(220, 38, 38, 0.9);
        width: 40px; height: 40px; border-radius: 999px;
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transition: opacity 0.22s ease, transform 0.22s ease;
        pointer-events: none;
        box-shadow: 0 6px 18px rgba(0,0,0,0.45);
      }
      .selfie-arrow.left { left: 10px; }
      .selfie-arrow.right { right: 10px; }
      .selfie-arrow.is-on { opacity: 1; }
      .selfie-instruction {
        min-height: 44px; display: flex; align-items: center; justify-content: center;
        font-size: 14px; font-weight: 700; color: #fff;
        background: rgba(255,255,255,0.055);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 12px;
        padding: 8px 12px; margin-bottom: 12px;
      }
      .selfie-steps {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
        margin-bottom: 16px; font-size: 11px; font-weight: 600; color: #94a3b8;
      }
      .selfie-step {
        padding: 7px 4px; border-radius: 9px;
        background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.07);
        transition: all 0.2s ease;
      }
      .selfie-step.is-active {
        color: #fff; border-color: #ef4444; background: rgba(239, 68, 68, 0.2);
      }
      .selfie-step.is-ok {
        color: #86efac; border-color: rgba(34, 197, 94, 0.5); background: rgba(34, 197, 94, 0.14);
      }
      .selfie-actions { display: flex; gap: 8px; justify-content: center; }
      .selfie-btn {
        flex: 1; min-height: 42px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.14);
        background: rgba(255,255,255,0.06); color: #fff; font-weight: 600; font-size: 13px;
        cursor: pointer; padding: 0 12px;
      }
      .selfie-btn-primary {
        background: linear-gradient(135deg, #dc2626, #991b1b); border-color: #ef4444;
      }
      .pw-reset-input {
        width: 100%; min-height: 42px; border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.06); color: #fff;
        padding: 0 12px; font-size: 14px; margin-bottom: 10px;
        box-sizing: border-box;
      }
      .pw-reset-msg {
        font-size: 12.5px; margin: 0 0 10px; min-height: 18px; color: #fca5a5;
      }
      .pw-reset-msg.is-ok { color: #86efac; }
    `;
    document.head.appendChild(style);
  }

  function prepareAuthBridgeRedirect() {
    const currentClean = `${window.location.origin}${window.location.pathname}`;
    const isAdminPage = /\/admin\.html$/i.test(window.location.pathname);
    try {
      if (isAdminPage) {
        localStorage.removeItem(OAUTH_RETURN_KEY);
      } else {
        localStorage.setItem(OAUTH_RETURN_KEY, JSON.stringify({
          url: currentClean,
          ts: Date.now()
        }));
      }
    } catch {}
    return new URL("admin.html", window.location.href).href;
  }

  function clearAuthBridgeReturn() {
    try { localStorage.removeItem(OAUTH_RETURN_KEY); } catch {}
  }

  function maybeReturnFromAuthBridge(session) {
    if (!session?.user) return false;
    if (!HAD_AUTH_CALLBACK_IN_URL || HAD_RECOVERY_IN_URL) return false;
    try {
      const raw = localStorage.getItem(OAUTH_RETURN_KEY);
      if (!raw) return false;
      localStorage.removeItem(OAUTH_RETURN_KEY);
      const parsed = JSON.parse(raw);
      if (
        parsed?.url &&
        typeof parsed.ts === "number" &&
        Date.now() - parsed.ts < 15 * 60 * 1000 &&
        parsed.url.startsWith(window.location.origin) &&
        !/\/admin\.html(?:$|[?#])/i.test(parsed.url)
      ) {
        try { sessionStorage.setItem(OAUTH_DONE_KEY, "1"); } catch {}
        window.location.replace(parsed.url);
        return true;
      }
    } catch {}
    return false;
  }

  function consumeJustCompletedOAuth() {
    try {
      const v = sessionStorage.getItem(OAUTH_DONE_KEY);
      if (v) {
        sessionStorage.removeItem(OAUTH_DONE_KEY);
        return true;
      }
    } catch {}
    return false;
  }

  let modalEl = null;
  let pwModalEl = null;
  let stream = null;
  let timers = [];

  function clearTimers() {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
  }

  function stopCamera() {
    clearTimers();
    if (stream) {
      stream.getTracks().forEach((tr) => tr.stop());
      stream = null;
    }
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    injectStyles();
    const wrap = document.createElement("div");
    wrap.id = "selfieGuideBackdrop";
    wrap.className = "selfie-guide-backdrop";
    wrap.hidden = true;
    wrap.innerHTML = `
      <div class="selfie-guide-modal" role="dialog" aria-modal="true" aria-labelledby="selfieGuideTitle">
        <p class="selfie-guide-eyebrow">VERIFICACIÓN BIOMÉTRICA</p>
        <h3 id="selfieGuideTitle" class="selfie-guide-title">Escaneo facial guiado</h3>
        <p class="selfie-guide-sub">Centra tu rostro dentro del óvalo iluminado</p>
        <div id="selfieStage" class="selfie-stage">
          <video id="selfieVideo" autoplay playsinline muted></video>
          <span id="selfieArrowLeft" class="selfie-arrow left" aria-hidden="true">←</span>
          <span id="selfieArrowRight" class="selfie-arrow right" aria-hidden="true">→</span>
        </div>
        <div id="selfieInstruction" class="selfie-instruction">Iniciando cámara frontal…</div>
        <div class="selfie-steps">
          <div id="selfieStep1" class="selfie-step">01 · Quieto</div>
          <div id="selfieStep2" class="selfie-step">02 · Derecha</div>
          <div id="selfieStep3" class="selfie-step">03 · Izquierda</div>
        </div>
        <div class="selfie-actions">
          <button id="selfieCancelBtn" class="selfie-btn" type="button">Cancelar</button>
          <button id="selfieSnapNowBtn" class="selfie-btn selfie-btn-primary" type="button">Capturar foto</button>
        </div>
        <canvas id="selfieCanvas" hidden></canvas>
      </div>
    `;
    document.body.appendChild(wrap);
    modalEl = wrap;
    return wrap;
  }

  async function openSelfieGuide({ onCapture }) {
    const backdrop = ensureModal();
    const video = backdrop.querySelector("#selfieVideo");
    const canvas = backdrop.querySelector("#selfieCanvas");
    const stage = backdrop.querySelector("#selfieStage");
    const instr = backdrop.querySelector("#selfieInstruction");
    const arrL = backdrop.querySelector("#selfieArrowLeft");
    const arrR = backdrop.querySelector("#selfieArrowRight");
    const s1 = backdrop.querySelector("#selfieStep1");
    const s2 = backdrop.querySelector("#selfieStep2");
    const s3 = backdrop.querySelector("#selfieStep3");
    const cancelBtn = backdrop.querySelector("#selfieCancelBtn");
    const snapBtn = backdrop.querySelector("#selfieSnapNowBtn");

    function resetUi() {
      stage.classList.remove("is-done");
      arrL.classList.remove("is-on");
      arrR.classList.remove("is-on");
      s1.textContent = "01 · Quieto";
      s2.textContent = "02 · Derecha";
      s3.textContent = "03 · Izquierda";
      [s1, s2, s3].forEach((el) => { el.classList.remove("is-active", "is-ok"); });
    }

    function close() {
      stopCamera();
      backdrop.hidden = true;
    }

    function captureFrame() {
      if (!video.videoWidth || !video.videoHeight) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" });
        close();
        if (typeof onCapture === "function") onCapture(file, dataUrl);
      }, "image/jpeg", 0.9);
    }

    cancelBtn.onclick = close;
    snapBtn.onclick = captureFrame;
    resetUi();
    backdrop.hidden = false;
    instr.textContent = "Autoriza tu cámara frontal para comenzar…";

    if (!navigator.mediaDevices?.getUserMedia) {
      instr.textContent = "Tu navegador no permite cámara en vivo. Usa «Subir foto».";
      return;
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false
      });
      video.srcObject = stream;
      await video.play();
    } catch {
      instr.textContent = "No se pudo abrir la cámara. Verifica permisos o usa «Subir foto».";
      return;
    }

    s1.classList.add("is-active");
    instr.textContent = "Paso 1: Mira al frente — Mantente quieto";

    timers.push(window.setTimeout(() => {
      s1.classList.remove("is-active");
      s1.classList.add("is-ok");
      s1.textContent = "✓ Quieto";
      s2.classList.add("is-active");
      arrR.classList.add("is-on");
      instr.textContent = "Paso 2: Gira levemente a la DERECHA →";
    }, 1700));

    timers.push(window.setTimeout(() => {
      s2.classList.remove("is-active");
      s2.classList.add("is-ok");
      s2.textContent = "✓ Derecha";
      arrR.classList.remove("is-on");
      s3.classList.add("is-active");
      arrL.classList.add("is-on");
      instr.textContent = "Paso 3: Gira levemente a la IZQUIERDA ←";
    }, 3400));

    timers.push(window.setTimeout(() => {
      s3.classList.remove("is-active");
      s3.classList.add("is-ok");
      s3.textContent = "✓ Izquierda";
      arrL.classList.remove("is-on");
      stage.classList.add("is-done");
      instr.textContent = "¡Verificación completa! Capturando rostro…";
    }, 5100));

    timers.push(window.setTimeout(() => {
      captureFrame();
    }, 6100));
  }

  function setKycCardPreview(previewEl, src, statusEl) {
    if (!previewEl) return;
    const card = previewEl.closest(".kyc-media-card");
    if (src) {
      previewEl.src = src;
      previewEl.hidden = false;
      card?.classList.add("is-ready");
      if (statusEl) statusEl.hidden = false;
    } else {
      previewEl.removeAttribute("src");
      previewEl.hidden = true;
      card?.classList.remove("is-ready");
      if (statusEl) statusEl.hidden = true;
    }
  }

  async function hydrateSavedKycPreviews(supabaseClient, profile, { cedulaImg, cedulaStatus, selfieImg, selfieStatus }) {
    if (!supabaseClient || !profile) return;
    const paths = [profile.cedula_photo_path, profile.selfie_path].filter(Boolean);
    if (!paths.length) return;
    try {
      const { data } = await supabaseClient.storage.from("customer-documents").createSignedUrls(paths, 3600);
      if (!Array.isArray(data)) return;
      const urlMap = new Map(data.filter((d) => d?.path && d?.signedUrl).map((d) => [d.path, d.signedUrl]));
      if (profile.cedula_photo_path && urlMap.has(profile.cedula_photo_path)) {
        setKycCardPreview(cedulaImg, urlMap.get(profile.cedula_photo_path), cedulaStatus);
      }
      if (profile.selfie_path && urlMap.has(profile.selfie_path)) {
        setKycCardPreview(selfieImg, urlMap.get(profile.selfie_path), selfieStatus);
      }
    } catch {}
  }

  function openPasswordResetModal(supabaseClient) {
    if (!supabaseClient) return;
    injectStyles();
    if (!pwModalEl) {
      const wrap = document.createElement("div");
      wrap.id = "pwResetBackdrop";
      wrap.className = "selfie-guide-backdrop";
      wrap.hidden = true;
      wrap.innerHTML = `
        <div class="selfie-guide-modal" role="dialog" aria-modal="true" aria-labelledby="pwResetTitle">
          <p class="selfie-guide-eyebrow">SEGURIDAD DE CUENTA</p>
          <h3 id="pwResetTitle" class="selfie-guide-title">Crear o actualizar contraseña</h3>
          <input id="pwResetNew" class="pw-reset-input" type="password" minlength="8" placeholder="Nueva contraseña (mín. 8 caracteres)" />
          <input id="pwResetConfirm" class="pw-reset-input" type="password" minlength="8" placeholder="Confirmar contraseña" />
          <p id="pwResetMsg" class="pw-reset-msg" role="status"></p>
          <div class="selfie-actions">
            <button id="pwResetCloseBtn" class="selfie-btn" type="button">Cerrar</button>
            <button id="pwResetSaveBtn" class="selfie-btn selfie-btn-primary" type="button">Guardar contraseña</button>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);
      pwModalEl = wrap;
    }
    const p1 = pwModalEl.querySelector("#pwResetNew");
    const p2 = pwModalEl.querySelector("#pwResetConfirm");
    const msg = pwModalEl.querySelector("#pwResetMsg");
    const closeBtn = pwModalEl.querySelector("#pwResetCloseBtn");
    const saveBtn = pwModalEl.querySelector("#pwResetSaveBtn");

    p1.value = "";
    p2.value = "";
    msg.textContent = "";
    msg.className = "pw-reset-msg";
    pwModalEl.hidden = false;

    closeBtn.onclick = () => { pwModalEl.hidden = true; };
    saveBtn.onclick = async () => {
      const v1 = p1.value;
      const v2 = p2.value;
      if (v1.length < 8) {
        msg.textContent = "La contraseña debe tener al menos 8 caracteres.";
        return;
      }
      if (v1 !== v2) {
        msg.textContent = "Las contraseñas no coinciden.";
        return;
      }
      saveBtn.disabled = true;
      const { error } = await supabaseClient.auth.updateUser({ password: v1 });
      saveBtn.disabled = false;
      if (error) {
        msg.textContent = `No se pudo guardar: ${error.message}`;
        return;
      }
      msg.textContent = "¡Contraseña guardada! Ya puedes ingresar con tu correo y contraseña.";
      msg.className = "pw-reset-msg is-ok";
      window.setTimeout(() => {
        pwModalEl.hidden = true;
        try {
          const raw = localStorage.getItem(OAUTH_RETURN_KEY);
          if (raw) {
            localStorage.removeItem(OAUTH_RETURN_KEY);
            const parsed = JSON.parse(raw);
            if (parsed?.url && parsed.url.startsWith(window.location.origin)) {
              window.location.replace(parsed.url);
            }
          }
        } catch {}
      }, 1200);
    };
  }

  function bindRecoveryWatcher(supabaseClient) {
    if (!supabaseClient) return;
    if (HAD_RECOVERY_IN_URL) {
      window.setTimeout(() => openPasswordResetModal(supabaseClient), 350);
    }
    supabaseClient.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        openPasswordResetModal(supabaseClient);
      }
    });
  }

  async function uploadCustomerDoc(supabaseClient, userId, file, prefix) {
    if (!supabaseClient || !userId || !(file instanceof File) || !file.size) return null;
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${userId}/${prefix}-${Date.now()}.${ext}`;
    const { error } = await supabaseClient.storage
      .from("customer-documents")
      .upload(path, file, { upsert: true, contentType: file.type || "image/jpeg" });
    if (error) throw new Error(`No se pudo subir ${prefix}: ${error.message}`);
    return path;
  }

  document.addEventListener("click", (event) => {
    const vp = event.target.closest?.(".kyc-viewport[data-trigger-btn]");
    if (!vp) return;
    const targetId = vp.getAttribute("data-trigger-btn");
    if (targetId) document.getElementById(targetId)?.click();
  });

  injectStyles();

  window.CCTVSHOP_SELFIE_GUIDE = {
    openSelfieGuide,
    uploadCustomerDoc,
    setKycCardPreview,
    hydrateSavedKycPreviews,
    prepareAuthBridgeRedirect,
    clearAuthBridgeReturn,
    maybeReturnFromAuthBridge,
    consumeJustCompletedOAuth,
    bindRecoveryWatcher
  };
})();
