(() => {
  const fileInput = document.getElementById("fileInput");
  const dropZone = document.getElementById("dropZone");
  const uploadPanel = document.getElementById("uploadPanel");
  const fileList = document.getElementById("fileList");
  const dropTitle = document.getElementById("dropTitle");
  const dropText = document.getElementById("dropText");
  const shareButton = document.getElementById("shareButton");
  const toast = document.getElementById("toast");
  const linkOption = document.getElementById("linkOption");
  const emailOption = document.getElementById("emailOption");

  if (fileInput && dropZone && uploadPanel && fileList && dropTitle && dropText && shareButton && toast && linkOption && emailOption) {
    function formatBytes(bytes) {
      if (!bytes) return "0 KB";
      const units = ["B", "KB", "MB", "GB"];
      const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
      return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
    }

    function showFiles(files) {
      if (!files.length) return;

      fileList.replaceChildren();
      Array.from(files).slice(0, 5).forEach((file) => {
        const item = document.createElement("div");
        item.className = "file-item";
        const extension = (file.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase();
        const icon = document.createElement("span");
        icon.className = "file-item-icon";
        icon.textContent = extension;
        const name = document.createElement("span");
        name.className = "file-item-name";
        name.textContent = file.name;
        const size = document.createElement("span");
        size.className = "file-item-size";
        size.textContent = formatBytes(file.size);
        item.append(icon, name, size);
        fileList.appendChild(item);
      });

      fileList.hidden = false;
      dropTitle.textContent = files.length === 1 ? files[0].name : `${files.length} archivos seleccionados`;
      dropText.textContent = "Haz clic para cambiar los archivos";
    }

    fileInput.addEventListener("change", (event) => showFiles(event.target.files));

    ["dragenter", "dragover"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.add("dragging");
        uploadPanel.classList.add("dragging");
      });
    });

    ["dragleave", "drop"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.remove("dragging");
        uploadPanel.classList.remove("dragging");
      });
    });

    dropZone.addEventListener("drop", (event) => showFiles(event.dataTransfer.files));

    function selectOption(selected, other) {
      selected.classList.add("active");
      other.classList.remove("active");
    }

    linkOption.addEventListener("click", () => selectOption(linkOption, emailOption));
    emailOption.addEventListener("click", () => selectOption(emailOption, linkOption));
    shareButton.addEventListener("click", () => {
      const files = fileInput.files;
      if (!files.length) {
        fileInput.click();
        return;
      }

      shareButton.querySelector("span").textContent = "Creando enlace...";
      shareButton.disabled = true;
      window.setTimeout(() => {
        shareButton.querySelector("span").textContent = "Enlace listo para compartir";
        shareButton.disabled = false;
        toast.classList.add("show");
        window.setTimeout(() => toast.classList.remove("show"), 2800);
      }, 700);
    });
  }

  const config = window.CCTVSHOP_SUPABASE_CONFIG;
  const accountForm = document.getElementById("accountForm");
  if (!accountForm) return;

  const accountMessage = document.getElementById("shopMessage");
  const authModalMessage = document.getElementById("authModalMessage");
  const accountStatus = document.getElementById("accountStatus");
  const registrationFields = document.getElementById("accountRegistrationFields");
  const nameInput = document.getElementById("accountName");
  const phoneInput = document.getElementById("accountPhone");
  const cedulaInput = document.getElementById("accountCedula");
  const addressInput = document.getElementById("accountAddress");
  const cedulaFileInput = document.getElementById("accountCedulaFile");
  const cedulaPreview = document.getElementById("accountCedulaPreview");
  const selfieFileInput = document.getElementById("accountSelfieFile");
  const selfieGuideBtn = document.getElementById("accountSelfieGuideBtn");
  const selfiePreview = document.getElementById("accountSelfiePreview");
  const forgotPasswordBtn = document.getElementById("authForgotPasswordBtn");
  const emailInput = document.getElementById("accountEmail");
  const passwordInput = document.getElementById("accountPassword");
  const submitButton = document.getElementById("accountSubmitButton");
  const signUpButton = document.getElementById("signUpButton");
  const authTabLogin = document.getElementById("authTabLogin");
  const authTabRegister = document.getElementById("authTabRegister");
  const authModalEl = document.getElementById("authModal");
  const oauthButtons = document.querySelectorAll("[data-oauth-provider]");
  const kycForm = document.getElementById("accountKycForm");
  const kycEditToggleBtn = document.getElementById("kycEditToggleBtn");
  const kycName = document.getElementById("kycName");
  const kycPhone = document.getElementById("kycPhone");
  const kycCedula = document.getElementById("kycCedula");
  const kycAddress = document.getElementById("kycAddress");
  const kycCedulaFile = document.getElementById("kycCedulaFile");
  const kycCedulaPreview = document.getElementById("kycCedulaPreview");
  const kycCedulaStatus = document.getElementById("kycCedulaStatus");
  const kycSelfieFile = document.getElementById("kycSelfieFile");
  const kycSelfieGuideBtn = document.getElementById("kycSelfieGuideBtn");
  const kycSelfiePreview = document.getElementById("kycSelfiePreview");
  const kycSelfieStatus = document.getElementById("kycSelfieStatus");
  const kycSaveBtn = document.getElementById("kycSaveBtn");
  let supabaseClient;
  let isRegistration = false;
  let handledUserId = null;
  let activeUser = null;
  let capturedSelfieFile = null;
  let capturedKycSelfieFile = null;

  function setAuthMessage(text, kind = "") {
    if (accountMessage) {
      accountMessage.textContent = text;
      accountMessage.className = `shop-message${kind ? ` ${kind}` : ""}`;
    }
    if (authModalMessage) {
      authModalMessage.textContent = text;
      authModalMessage.className = `auth-modal-message${kind ? ` ${kind}` : ""}`;
      authModalMessage.hidden = !text;
    }
  }

  function bindPreview(inputEl, imgEl, onSelect, statusEl) {
    inputEl?.addEventListener("change", () => {
      const f = inputEl.files?.[0] || null;
      if (typeof onSelect === "function") onSelect(f);
      if (f && imgEl) {
        const reader = new FileReader();
        reader.onload = () => {
          const src = String(reader.result || "");
          if (window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview) {
            window.CCTVSHOP_SELFIE_GUIDE.setKycCardPreview(imgEl, src, statusEl);
          } else {
            imgEl.src = src;
            imgEl.hidden = false;
          }
        };
        reader.readAsDataURL(f);
      } else if (imgEl) {
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(imgEl, "", statusEl);
      }
    });
  }
  bindPreview(cedulaFileInput, cedulaPreview);
  bindPreview(selfieFileInput, selfiePreview, (f) => { if (f) capturedSelfieFile = f; });
  bindPreview(kycCedulaFile, kycCedulaPreview, null, kycCedulaStatus);
  bindPreview(kycSelfieFile, kycSelfiePreview, (f) => { if (f) capturedKycSelfieFile = f; }, kycSelfieStatus);

  kycSelfieGuideBtn?.addEventListener("click", () => {
    window.CCTVSHOP_SELFIE_GUIDE?.openSelfieGuide({
      onCapture: (file, dataUrl) => {
        capturedKycSelfieFile = file;
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(kycSelfiePreview, dataUrl, kycSelfieStatus);
        setAuthMessage("Selfie capturada. Pulsa «Guardar registro y verificación».", "success");
      }
    });
  });

  kycEditToggleBtn?.addEventListener("click", () => {
    if (!kycForm) return;
    kycForm.hidden = !kycForm.hidden;
    authModalEl?.classList.toggle("is-expanded", !kycForm.hidden);
  });

  selfieGuideBtn?.addEventListener("click", () => {
    window.CCTVSHOP_SELFIE_GUIDE?.openSelfieGuide({
      onCapture: (file, dataUrl) => {
        capturedSelfieFile = file;
        window.CCTVSHOP_SELFIE_GUIDE?.setKycCardPreview?.(selfiePreview, dataUrl);
        setAuthMessage("Selfie verificada y lista para tu registro.", "success");
      }
    });
  });

  function setRegistrationMode(enabled) {
    isRegistration = enabled;
    registrationFields.hidden = !enabled;
    authTabLogin?.classList.toggle("is-active", !enabled);
    authTabRegister?.classList.toggle("is-active", enabled);
    authModalEl?.classList.toggle("is-expanded", enabled);
    nameInput.required = enabled;
    phoneInput.required = enabled;
    if (cedulaInput) cedulaInput.required = enabled;
    if (addressInput) addressInput.required = enabled;
    submitButton.textContent = enabled ? "Crear cuenta verificada" : "Iniciar sesión";
    signUpButton.textContent = enabled ? "Ya tengo cuenta" : "Crear cuenta";
    passwordInput.autocomplete = enabled ? "new-password" : "current-password";
  }

  authTabLogin?.addEventListener("click", () => { setRegistrationMode(false); setAuthMessage(""); });
  authTabRegister?.addEventListener("click", () => { setRegistrationMode(true); setAuthMessage(""); });

  async function getUserRole(user) {
    const { data: admin, error: adminError } = await supabaseClient
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (adminError) throw new Error(`No se pudo verificar el rol de administrador: ${adminError.message}`);
    if (admin) return { role: "admin", profile: null };

    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .select("role, full_name, phone, address, cedula, rif, cedula_photo_path, selfie_path")
      .eq("user_id", user.id)
      .maybeSingle();
    if (profileError) throw new Error(`No se pudo cargar el perfil: ${profileError.message}`);
    if (!profile) {
      const metadata = user.user_metadata || {};
      const fallbackProfile = {
        user_id: user.id,
        full_name: (metadata.full_name || metadata.name || user.email || "Usuario").trim(),
        phone: (metadata.phone || "").trim() || null,
        cedula: (metadata.cedula || "").trim() || null,
        address: (metadata.address || "").trim() || null,
        role: "cliente"
      };
      const { data: created, error: createErr } = await supabaseClient
        .from("profiles")
        .upsert(fallbackProfile, { onConflict: "user_id" })
        .select("role, full_name, phone, address, cedula, rif, cedula_photo_path, selfie_path")
        .single();
      if (createErr) throw new Error(`No se pudo crear el perfil vinculado a esta cuenta: ${createErr.message}`);
      return { role: created.role || "cliente", profile: created };
    }
    return { role: profile.role || "cliente", profile };
  }

  async function syncProfile(user, profile) {
    const metadata = user.user_metadata || {};
    const fullName = profile.full_name || metadata.full_name || metadata.name || "";
    const phone = profile.phone || metadata.phone || "";
    const update = {};
    if (fullName && fullName !== profile.full_name) update.full_name = fullName;
    if (phone && phone !== profile.phone) update.phone = phone;
    if (!Object.keys(update).length) return profile;

    const { data, error } = await supabaseClient.from("profiles")
      .update(update)
      .eq("user_id", user.id)
      .select("role, full_name, phone, address, cedula, rif, cedula_photo_path, selfie_path")
      .single();
    if (error) throw new Error(`No se pudieron guardar los datos del perfil: ${error.message}`);
    return data;
  }

  function populateKycForm(user, role, profile) {
    if (!kycForm) return false;
    const isStaff = role === "admin" || role === "employee";
    if (isStaff) {
      kycForm.hidden = true;
      if (kycEditToggleBtn) kycEditToggleBtn.hidden = true;
      window.CCTVSHOP_NEEDS_KYC = false;
      return false;
    }
    const p = profile || {};
    if (kycName) kycName.value = p.full_name || user.user_metadata?.full_name || user.user_metadata?.name || "";
    if (kycPhone) kycPhone.value = p.phone || "";
    if (kycCedula) kycCedula.value = p.cedula || "";
    if (kycAddress) kycAddress.value = p.address || "";
    if (kycCedulaStatus) kycCedulaStatus.hidden = !p.cedula_photo_path;
    if (kycSelfieStatus) kycSelfieStatus.hidden = !p.selfie_path;

    const needsKyc = !p.phone || !p.cedula || !p.address || !p.cedula_photo_path || !p.selfie_path;
    window.CCTVSHOP_NEEDS_KYC = needsKyc;
    kycForm.hidden = !needsKyc;
    authModalEl?.classList.toggle("is-expanded", needsKyc);
    if (kycEditToggleBtn) kycEditToggleBtn.hidden = needsKyc;
    window.CCTVSHOP_SELFIE_GUIDE?.hydrateSavedKycPreviews?.(supabaseClient, p, {
      cedulaImg: kycCedulaPreview,
      cedulaStatus: kycCedulaStatus,
      selfieImg: kycSelfiePreview,
      selfieStatus: kycSelfieStatus
    });
    return needsKyc;
  }

  async function handleSignedInUser(user) {
    if (!user || handledUserId === user.id) return;
    handledUserId = user.id;
    activeUser = user;
    try {
      let { role, profile } = await getUserRole(user);
      if (profile) profile = await syncProfile(user, profile);
      const needsKyc = populateKycForm(user, role, profile);
      const justReturnedFromOAuth = window.CCTVSHOP_SELFIE_GUIDE?.consumeJustCompletedOAuth() || false;
      window.CCTVSHOP_CURRENT_ROLE = role;
      window.dispatchEvent(new CustomEvent("cctvshop:role", { detail: { role, userId: user.id, needsKyc, justReturnedFromOAuth } }));
      const roleNames = { admin: "Administrador", employee: "Empleado", vendedor: "Vendedor", cliente: "Cliente", customer: "Cliente", user: "Cliente" };
      accountStatus.textContent = `Sesión activa: ${user.email || "cuenta de usuario"} · Rol: ${roleNames[role] || role}.`;
      const adminLink = document.getElementById("authGoAdminLink");
      if (adminLink) adminLink.hidden = !(role === "admin" || role === "employee");
      if (!["admin", "employee", "vendedor", "cliente", "customer", "user"].includes(role)) {
        throw new Error("El rol de esta cuenta no está permitido.");
      }
      const checkout = document.getElementById("checkoutForm");
      if (checkout) {
        if (role === "employee") checkout.hidden = true;
        if (profile) {
          document.getElementById("buyerName").value = profile.full_name || "";
          document.getElementById("buyerPhone").value = profile.phone || "";
          document.getElementById("buyerAddress").value = profile.address || "";
          document.getElementById("buyerCedula").value = profile.cedula || "";
          document.getElementById("buyerRif").value = profile.rif || "";
        }
      }
      setAuthMessage(
        role === "admin" || role === "employee"
          ? "Sesión activa. Puedes navegar la tienda libremente o abrir el Panel Administrativo desde «Mi cuenta»."
          : "Sesión iniciada. Puedes continuar con tu compra.",
        "success"
      );
    } catch (error) {
      handledUserId = null;
      setAuthMessage(error.message, "error");
    }
  }

  function disableAuthControls(message) {
    accountForm.querySelectorAll("button, input").forEach((control) => { control.disabled = true; });
    oauthButtons.forEach((button) => { button.disabled = true; });
    setAuthMessage(message, "error");
  }

  if (!config || !/^https:\/\/[\w.-]+\.supabase\.co$/.test(config.url) || !config.anonKey) {
    disableAuthControls("Configura la URL y la clave pública de Supabase para habilitar el acceso.");
    return;
  }
  if (!window.supabase?.createClient) {
    disableAuthControls("No se pudo cargar el cliente de Supabase. Comprueba tu conexión e inténtalo de nuevo.");
    return;
  }

  supabaseClient = window.supabase.createClient(config.url, config.anonKey);
  window.CCTVSHOP_SUPABASE_CLIENT = supabaseClient;
  window.CCTVSHOP_SELFIE_GUIDE?.bindRecoveryWatcher(supabaseClient);

  kycForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!activeUser) return;
    if (kycSaveBtn) kycSaveBtn.disabled = true;
    setAuthMessage("Guardando datos y fotos de verificación…");
    try {
      const guide = window.CCTVSHOP_SELFIE_GUIDE;
      const cFile = kycCedulaFile?.files?.[0] || null;
      const sFile = capturedKycSelfieFile || kycSelfieFile?.files?.[0] || null;
      const [cedulaPath, selfiePath] = await Promise.all([
        guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, activeUser.id, cFile, "cedula") : null,
        guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, activeUser.id, sFile, "selfie") : null
      ]);
      const payload = {
        user_id: activeUser.id,
        full_name: kycName.value.trim(),
        phone: kycPhone.value.trim(),
        cedula: kycCedula.value.trim(),
        address: kycAddress.value.trim()
      };
      if (cedulaPath) payload.cedula_photo_path = cedulaPath;
      if (selfiePath) payload.selfie_path = selfiePath;
      const { data: updated, error } = await supabaseClient
        .from("profiles")
        .upsert(payload, { onConflict: "user_id" })
        .select("role, full_name, phone, address, cedula, rif, cedula_photo_path, selfie_path")
        .single();
      if (error) throw error;
      populateKycForm(activeUser, updated.role || "cliente", updated);
      const bName = document.getElementById("buyerName");
      const bPhone = document.getElementById("buyerPhone");
      const bCed = document.getElementById("buyerCedula");
      const bAddr = document.getElementById("buyerAddress");
      if (bName) bName.value = updated.full_name || "";
      if (bPhone) bPhone.value = updated.phone || "";
      if (bCed) bCed.value = updated.cedula || "";
      if (bAddr) bAddr.value = updated.address || "";
      setAuthMessage("¡Datos y verificación guardados correctamente!", "success");
    } catch (err) {
      setAuthMessage(`No se pudo guardar la verificación: ${err.message}`, "error");
    } finally {
      if (kycSaveBtn) kycSaveBtn.disabled = false;
    }
  });

  fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.anonKey } })
    .then((r) => (r.ok ? r.json() : null))
    .then((settings) => {
      if (!settings?.external) return;
      oauthButtons.forEach((btn) => {
        const p = btn.dataset.oauthProvider;
        if (p && settings.external[p] === false) btn.hidden = true;
      });
    })
    .catch(() => {});

  accountForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    setAuthMessage(isRegistration ? "Creando cuenta…" : "Iniciando sesión…");
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    try {
      if (isRegistration) {
        const fullName = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const cedula = cedulaInput?.value.trim() || "";
        const address = addressInput?.value.trim() || "";
        const cedulaFile = cedulaFileInput?.files?.[0] || null;
        const selfieFile = capturedSelfieFile || selfieFileInput?.files?.[0] || null;
        const bridgeUrl = window.CCTVSHOP_SELFIE_GUIDE?.prepareAuthBridgeRedirect() || `${window.location.origin}${window.location.pathname}`;
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: bridgeUrl,
            data: { full_name: fullName, phone, cedula, address }
          }
        });
        if (error) throw error;
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setAuthMessage("Este correo ya está registrado. Inicia sesión con tu contraseña o usa Google.", "error");
        } else if (data.session && data.user) {
          const guide = window.CCTVSHOP_SELFIE_GUIDE;
          const [cedulaPath, selfiePath] = await Promise.all([
            guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, data.user.id, cedulaFile, "cedula") : null,
            guide?.uploadCustomerDoc ? guide.uploadCustomerDoc(supabaseClient, data.user.id, selfieFile, "selfie") : null
          ]);
          const profPayload = {
            user_id: data.user.id,
            full_name: fullName,
            phone,
            cedula: cedula || null,
            address: address || null,
            role: "cliente"
          };
          if (cedulaPath) profPayload.cedula_photo_path = cedulaPath;
          if (selfiePath) profPayload.selfie_path = selfiePath;
          await supabaseClient.from("profiles").upsert(profPayload, { onConflict: "user_id" });
          await handleSignedInUser(data.user);
        } else {
          setAuthMessage("Cuenta creada. Revisa tu correo para confirmarla e iniciar sesión.", "success");
        }
      } else {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
          if (/invalid login credentials/i.test(error.message || "")) {
            throw new Error("Correo o contraseña incorrectos. Si creaste esta cuenta con Google, entra con Google o pulsa «¿Olvidaste o aún no tienes contraseña?».");
          }
          throw error;
        }
        if (data.user) await handleSignedInUser(data.user);
      }
    } catch (error) {
      setAuthMessage(`No se pudo ${isRegistration ? "crear la cuenta" : "iniciar sesión"}: ${error.message}`, "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  signUpButton.addEventListener("click", () => {
    setRegistrationMode(!isRegistration);
    setAuthMessage("");
  });

  forgotPasswordBtn?.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    if (!email) {
      setAuthMessage("Escribe tu correo electrónico arriba para enviarte el enlace.", "error");
      emailInput.focus();
      return;
    }
    forgotPasswordBtn.disabled = true;
    const bridgeUrl = window.CCTVSHOP_SELFIE_GUIDE?.prepareAuthBridgeRedirect() || `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: bridgeUrl
    });
    forgotPasswordBtn.disabled = false;
    if (error) {
      setAuthMessage(`No se pudo enviar el enlace: ${error.message}`, "error");
      return;
    }
    setAuthMessage("Te enviamos un enlace a tu correo para crear o restablecer tu contraseña.", "success");
  });

  oauthButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      const provider = button.dataset.oauthProvider;
      const bridgeUrl = window.CCTVSHOP_SELFIE_GUIDE?.prepareAuthBridgeRedirect() || `${window.location.origin}${window.location.pathname}`;
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider,
        options: { redirectTo: bridgeUrl }
      });
      if (error) {
        button.disabled = false;
        setAuthMessage(`No se pudo iniciar sesión con ${provider}: ${error.message}`, "error");
      }
    });
  });

  document.getElementById("signOutButton").addEventListener("click", async () => {
    const signOutButton = document.getElementById("signOutButton");
    signOutButton.disabled = true;
    const { error } = await supabaseClient.auth.signOut();
    signOutButton.disabled = false;
    if (error) {
      setAuthMessage(`No se pudo cerrar sesión: ${error.message}`, "error");
      return;
    }
    activeUser = null;
    if (kycForm) kycForm.hidden = true;
    if (kycEditToggleBtn) kycEditToggleBtn.hidden = true;
    accountForm.hidden = false;
    accountStatus.textContent = "Inicia sesión o crea una cuenta para continuar con la compra.";
    setAuthMessage("Sesión cerrada.", "success");
  });

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      handledUserId = null;
      activeUser = null;
      window.CCTVSHOP_CURRENT_ROLE = null;
      window.CCTVSHOP_NEEDS_KYC = false;
      if (kycForm) kycForm.hidden = true;
      if (kycEditToggleBtn) kycEditToggleBtn.hidden = true;
      const adminLink = document.getElementById("authGoAdminLink");
      if (adminLink) adminLink.hidden = true;
      window.dispatchEvent(new CustomEvent("cctvshop:role", { detail: { role: null } }));
      accountStatus.textContent = "Inicia sesión o crea una cuenta para continuar con la compra.";
      return;
    }
    if (session?.user) {
      window.setTimeout(() => handleSignedInUser(session.user), 0);
    }
  });

  supabaseClient.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      if (data.session?.user) return handleSignedInUser(data.session.user);
      return null;
    })
    .catch((error) => setAuthMessage(`No se pudo comprobar la sesión: ${error.message}`, "error"));
})();
