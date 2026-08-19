/* ============================================================
   INTEGRACIÓN Y GENERADOR DE MENSAJES DE WHATSAPP
   ============================================================ */

/**
 * Genera el mensaje estructurado de pedido para enviar por WhatsApp
 * @param {Array} items - Lista de productos en el carrito
 * @param {Object} customerInfo - Información opcional del cliente (Nombre, Dirección, Notas)
 * @returns {string} Texto formateado
 */
function buildWhatsAppMessage(items, customerInfo = {}) {
  if (!items || items.length === 0) {
    return '';
  }

  let totalOrder = 0;
  let message = `*Hola, quiero realizar el siguiente pedido:*\n\n`;

  items.forEach((item, index) => {
    const itemSubtotal = item.precio * item.cantidad;
    totalOrder += itemSubtotal;

    message += `*${item.nombre}*\n`;
    message += `Cantidad: ${item.cantidad}\n`;
    message += `Precio: ${formatCurrency(itemSubtotal)}\n\n`;
  });

  message += `*Total: ${formatCurrency(totalOrder)}*\n\n`;

  if (customerInfo.nombre) {
    message += `*Datos de Entrega:*\n`;
    message += `Nombre: ${customerInfo.nombre}\n`;
    if (customerInfo.direccion) message += `Dirección: ${customerInfo.direccion}\n`;
    if (customerInfo.telefono) message += `Teléfono: ${customerInfo.telefono}\n`;
    if (customerInfo.notas) message += `Notas: ${customerInfo.notas}\n`;
    message += `\n`;
  }

  message += `Quisiera confirmar la compra. Gracias.`;

  return message;
}

/**
 * Redirige al cliente a WhatsApp con el mensaje codificado en URL
 * @param {Array} items 
 * @param {Object} customerInfo 
 */
function checkoutViaWhatsApp(items, customerInfo = {}) {
  if (!items || items.length === 0) {
    alert('Tu carrito está vacío. Añade productos antes de finalizar la compra.');
    return;
  }

  if (typeof salesManager !== 'undefined') {
    salesManager.recordSale(items, customerInfo);
  }

  const rawMessage = buildWhatsAppMessage(items, customerInfo);
  const encodedMessage = encodeURIComponent(rawMessage);
  const adminPhoneNumber = (CONFIG.ADMIN_WHATSAPP_NUMBER || CONFIG.PHONES[0]).replace(/[^0-9]/g, '');

  const whatsappUrl = `https://wa.me/${adminPhoneNumber}?text=${encodedMessage}`;

  // Abrir WhatsApp en una nueva pestaña
  window.open(whatsappUrl, '_blank');
}
