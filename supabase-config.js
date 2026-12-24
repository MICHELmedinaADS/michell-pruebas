// Configuración pública del cliente. Usa solo la URL del proyecto y la clave anon/publishable.
// Nunca pongas aquí una clave service_role ni una contraseña.
window.CCTVSHOP_SUPABASE_CONFIG = {
  url: "https://qffjwuacmnbsihcbftaj.supabase.co",
  anonKey: "sb_publishable_oB08Hb9hJV2VyLABpYs-tA_OcoSOhYF"
};

// Completa estos datos públicos del receptor antes de habilitar los pagos móviles.
window.CCTVSHOP_PAYMENT_DETAILS = {
  bank: "",
  phone: "",
  identity: "",
  recipient: ""
};

// Número público de WhatsApp en formato internacional, solo dígitos, para enlaces de compra.
window.CCTVSHOP_WHATSAPP_PHONE = "584127069314";

// Enlaces públicos de redes sociales (deja vacío "" cualquier red que aún no quieras mostrar).
window.CCTVSHOP_SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/cctvcomchop/",
  tiktok: "https://www.tiktok.com/@cctvcomchop?lang=en",
  facebook: "",
  youtube: "",
  telegram: ""
};

// Endpoint opcional de Supabase Edge Function para IA real (Gemini). Nunca pongas API keys aquí.
window.CCTVSHOP_ASSISTANT_ENDPOINT = "";

// Endpoint opcional de Edge Function para comparación automática de precios (Mercado Libre OAuth / Gemini Grounding).
window.CCTVSHOP_PRICE_COMPARE_ENDPOINT = "";
