/* ============================================================
   CONFIGURACIÓN GENERAL DE LIMPIEZA CON AMOR
   ============================================================ */

const CONFIG = {
  // Datos del emprendimiento
  STORE_NAME: 'Limpieza con Amor',
  PROPRIETOR: 'Maria Isabel Ortiz Barrera',
  ADDRESS: 'Vereda Bajo Solarte',
  PHONES: ['3132395564', '3143828076'],
  CONTACT_EMAIL: 'Lipiaconamor@gmail.com',

  CURRENCY_SYMBOL: '$',
  CURRENCY_CODE: 'COP',

  // Rutas de API Backend (Netlify Functions)
  API_BASE_URL: '/.netlify/functions',

  // Clave de almacenamiento local para el carrito
  CART_STORAGE_KEY: 'limpieza_con_amor_cart_v1',
  AUTH_TOKEN_KEY: 'limpieza_con_amor_admin_token_v1',
  AUTH_USER_KEY: 'limpieza_con_amor_admin_user_v1'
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

