(() => {
  if (window.CCTVSHOP_SELFIE_GUIDE) return;

  function injectStyles() {
    if (document.getElementById("selfieGuideStyles")) return;
    const style = document.createElement("style");
    style.id = "selfieGuideStyles";
    style.textContent = `
      .selfie-guide-backdrop {
        position: fixed; inset: 0; z-index: 9998;
        background: rgba(8, 10, 14, 0.86);
        backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        padding: 16px;
      }
      .selfie-guide-backdrop[hidden] { display: none; }
      .selfie-guide-modal {
        width: 100%; max-width: 400px;
        background: #14171f; color: #f5f7fa;
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 20px; padding: 20px;
        box-shadow: 0 24px 60px rgba(0,0,0,0.6);
        text-align: center;
        font-family: inherit;
      }
      .selfie-guide-eyebrow {
        margin: 0 0 4px; font-size: 11px; font-weight: 700;
        letter-spacing: 0.1em; text-transform: uppercase; color: #ef4444;
      }
      .selfie-guide-title { margin: 0 0 12px; font-size: 18px; font-weight: 700; }
      .selfie-stage {
        position: relative; width: 240px; height: 290px;
        margin: 0 auto 14px; border-radius: 50%;
        overflow: hidden; background: #0a0c10;
        border: 4px solid #ef4444;
        box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.18);
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .selfie-stage.is-done {
        border-color: #22c55e;
        box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.24);
      }
      .selfie-stage video {
        width: 100%; height: 100%; object-fit: cover;
        transform: scaleX(-1);
      }
      .selfie-arrow {
        position: absolute; top: 50%; transform: translateY(-50%);
        font-size: 28px; font-weight: 800; color: #fff;
        background: rgba(220, 38, 38, 0.85);
        width: 40px; height: 40px; border-radius: 999px;
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transition: opacity 0.2s ease;
        pointer-events: none;
      }
      .selfie-arrow.left { left: 10px; }
      .selfie-arrow.right { right: 10px; }
      .selfie-arrow.is-on { opacity: 1; }
      .selfie-instruction {
        min-height: 44px; display: flex; align-items: center; justify-content: center;
        font-size: 15px; font-weight: 700; color: #fff;
        background: rgba(255,255,255,0.06); border-radius: 12px;
        padding: 8px 12px; margin-bottom: 12px;
      }
      .selfie-steps {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
        margin-bottom: 14px; font-size: 11px; color: #9ca3af;
      }
      .selfie-step {
        padding: 6px 4px; border-radius: 8px;
        background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
      }
      .selfie-step.is-active {
        color: #fff; border-color: #ef4444; background: rgba(239, 68, 68, 0.18);
      }
      .selfie-step.is-ok {
        color: #86efac; border-color: #22c55e; background: rgba(34, 197, 94, 0.14);
      }
      .selfie-actions { display: flex; gap: 8px; justify-content: center; }
      .selfie-btn {
        flex: 1; min-height: 40px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16);
        background: rgba(255,255,255,0.07); color: #fff; font-weight: 600; font-size: 13px;
        cursor: pointer; padding: 0 12px;
      }
      .selfie-btn-primary {
        background: #dc2626; border-color: #dc2626;
      }
      .kyc-box {
        display: grid; gap: 8px; padding: 10px 12px; border-radius: 12px;
        border: 1px dashed rgba(239, 68, 68, 0.38);
        background: rgba(239, 68, 68, 0.05);
      }
      .kyc-row-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .kyc-guide-btn {
        min-height: 36px; padding: 0 12px; border-radius: 9px;
        border: 1px solid rgba(239, 68, 68, 0.5);
        background: rgba(220, 38, 38, 0.14); color: inherit;
        font-size: 12px; font-weight: 600; cursor: pointer;
      }
      .kyc-preview {
        width: 72px; height: 72px; object-fit: cover;
        border-radius: 10px; border: 1px solid rgba(255,255,255,0.2);
      }
      .auth-forgot-btn {
        background: none; border: 0; padding: 4px 0;
        color: #ef4444; font-size: 12px; font-weight: 600;
        cursor: pointer; text-align: left; text-decoration: underline;
      }
    `;
    document.head.appendChild(style);
  }

  let modalEl = null;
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
        <p class="selfie-guide-eyebrow">VERIFICACIÓN FACIAL</p>
        <h3 id="selfieGuideTitle" class="selfie-guide-title">Guía de selfie en vivo</h3>
        <div id="selfieStage" class="selfie-stage">
          <video id="selfieVideo" autoplay playsinline muted></video>
          <span id="selfieArrowLeft" class="selfie-arrow left" aria-hidden="true">←</span>
          <span id="selfieArrowRight" class="selfie-arrow right" aria-hidden="true">→</span>
        </div>
        <div id="selfieInstruction" class="selfie-instruction">Iniciando cámara frontal…</div>
        <div class="selfie-steps">
          <div id="selfieStep1" class="selfie-step">1. Quieto</div>
          <div id="selfieStep2" class="selfie-step">2. Derecha</div>
          <div id="selfieStep3" class="selfie-step">3. Izquierda</div>
        </div>
        <div class="selfie-actions">
          <button id="selfieCancelBtn" class="selfie-btn" type="button">Cancelar</button>
          <button id="selfieSnapNowBtn" class="selfie-btn selfie-btn-primary" type="button">Capturar ahora</button>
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
      const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" });
        close();
        if (typeof onCapture === "function") onCapture(file, dataUrl);
      }, "image/jpeg", 0.88);
    }

    cancelBtn.onclick = close;
    snapBtn.onclick = captureFrame;
    resetUi();
    backdrop.hidden = false;
    instr.textContent = "Permite el acceso a tu cámara frontal…";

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
      instr.textContent = "No se pudo abrir la cámara. Verifica los permisos o sube una foto.";
      return;
    }

    s1.classList.add("is-active");
    instr.textContent = "1. Mira al frente — Quieto…";

    timers.push(window.setTimeout(() => {
      s1.classList.remove("is-active");
      s1.classList.add("is-ok");
      s2.classList.add("is-active");
      arrR.classList.add("is-on");
      instr.textContent = "2. Gira suavemente a la DERECHA →";
    }, 1700));

    timers.push(window.setTimeout(() => {
      s2.classList.remove("is-active");
      s2.classList.add("is-ok");
      arrR.classList.remove("is-on");
      s3.classList.add("is-active");
      arrL.classList.add("is-on");
      instr.textContent = "3. Gira suavemente a la IZQUIERDA ←";
    }, 3400));

    timers.push(window.setTimeout(() => {
      s3.classList.remove("is-active");
      s3.classList.add("is-ok");
      arrL.classList.remove("is-on");
      stage.classList.add("is-done");
      instr.textContent = "¡Perfecto! Mira al frente — Capturando…";
    }, 5100));

    timers.push(window.setTimeout(() => {
      captureFrame();
    }, 6100));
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

  window.CCTVSHOP_SELFIE_GUIDE = {
    openSelfieGuide,
    uploadCustomerDoc
  };
})();
