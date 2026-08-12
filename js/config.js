/* ============================================================
   CONFIGURACIÓN GENERAL DE AQUACLEAN
   ============================================================ */

const CONFIG = {
  // Número de WhatsApp del administrador (Con código de país, ej. 57 para Colombia)
  // EDITAR AQUÍ EL NÚMERO DEL ADMINISTRADOR
  ADMIN_WHATSAPP_NUMBER: '573001234567',

  // Datos de la tienda
  STORE_NAME: 'AquaClean Productos de Limpieza',
  CURRENCY_SYMBOL: '$',
  CURRENCY_CODE: 'COP',

  // Rutas de API Backend (Netlify Functions)
  API_BASE_URL: '/.netlify/functions',

  // Clave de almacenamiento local para el carrito
  CART_STORAGE_KEY: 'aquaclean_cart_items_v1',
  AUTH_TOKEN_KEY: 'aquaclean_admin_token_v1',
  AUTH_USER_KEY: 'aquaclean_admin_user_v1'
};

/**
 * Formatea un número como moneda local (ej. $ 28.500)
 * @param {number} amount 
 * @returns {string}
 */
function formatCurrency(amount) {
  const numericAmount = parseFloat(amount) || 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: CONFIG.CURRENCY_CODE,
    maximumFractionDigits: 0
  }).format(numericAmount);
}
