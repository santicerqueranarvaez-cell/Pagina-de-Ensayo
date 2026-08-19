/* ============================================================
   MÓDULO DE PROCESAMIENTO Y ENVÍO DE PEDIDOS POR CORREO
   ============================================================ */

/**
 * Genera el asunto del correo formateado
 */
function buildOrderEmailSubject(customerInfo) {
  const nombre = customerInfo.nombre ? customerInfo.nombre : 'Cliente';
  const fecha = new Date().toLocaleDateString('es-CO');
  return `Reserva de Servicio / Pedido - ${CONFIG.STORE_NAME} - ${nombre} (${fecha})`;
}

/**
 * Genera el cuerpo del mensaje formateado para enviar a Lipiaconamor@gmail.com
 */
function buildOrderEmailBody(items, customerInfo) {
  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const fecha = new Date().toLocaleString('es-CO');

  let body = `=================================================\n`;
  body += `      SOLICITUD DE RESERVA / PEDIDO EN LÍNEA      \n`;
  body += `             ${CONFIG.STORE_NAME}               \n`;
  body += `=================================================\n\n`;

  body += `DATOS DEL CLIENTE:\n`;
  body += `-------------------------------------------------\n`;
  body += `• Nombre: ${customerInfo.nombre || 'No especificado'}\n`;
  body += `• Teléfono: ${customerInfo.telefono || 'No especificado'}\n`;
  body += `• Correo electrónico: ${customerInfo.email || 'No especificado'}\n`;
  body += `• Fecha de solicitud: ${fecha}\n\n`;

  body += `UBICACIÓN DEL SERVICIO / ENTREGA:\n`;
  body += `-------------------------------------------------\n`;
  body += `• Dirección: ${customerInfo.direccion || 'No especificada'}\n`;
  body += `• Barrio / Referencia: ${customerInfo.referencia || 'Sin referencias'}\n\n`;

  body += `SERVICIOS Y PRODUCTOS SOLICITADOS:\n`;
  body += `-------------------------------------------------\n`;
  items.forEach((item, index) => {
    const subtotal = item.precio * item.cantidad;
    body += `${index + 1}. ${item.nombre}\n`;
    body += `   Cantidad: ${item.cantidad} x ${formatCurrency(item.precio)} = ${formatCurrency(subtotal)}\n`;
  });

  body += `-------------------------------------------------\n`;
  body += `TOTAL A PAGAR: ${formatCurrency(total)}\n\n`;

  if (customerInfo.notas) {
    body += `OBSERVACIONES ADICIONALES:\n`;
    body += `${customerInfo.notas}\n\n`;
  }

  body += `=================================================\n`;
  body += `Enviado desde el sitio web de ${CONFIG.STORE_NAME}\n`;
  body += `Propietaria: ${CONFIG.PROPRIETOR}\n`;
  body += `Dirección base: ${CONFIG.ADDRESS}\n`;
  body += `Teléfonos: ${CONFIG.PHONES.join(' / ')}\n`;
  body += `=================================================\n`;

  return body;
}

let lastOrderContext = null;

/**
 * Procesa la confirmación del pedido y lo envía al correo Lipiaconamor@gmail.com
 */
function checkoutViaEmail(items, customerInfo) {
  if (!items || items.length === 0) {
    alert('Tu carrito está vacío. Agrega productos o servicios antes de confirmar.');
    return;
  }

  if (!customerInfo.nombre || !customerInfo.telefono) {
    alert('Por favor completa al menos tu Nombre y Teléfono de contacto para realizar la reserva.');
    return;
  }

  lastOrderContext = { items: [...items], customerInfo: { ...customerInfo } };

  const subject = buildOrderEmailSubject(customerInfo);
  const bodyText = buildOrderEmailBody(items, customerInfo);
  const mailtoUrl = `mailto:${CONFIG.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  // Mostrar modal interactivo de confirmación con vista previa
  showEmailConfirmationModal(customerInfo, items, mailtoUrl, bodyText);
}

function onEmailSentSuccess() {
  if (lastOrderContext && typeof salesManager !== 'undefined') {
    salesManager.recordSale(lastOrderContext.items, lastOrderContext.customerInfo);
  }

  setTimeout(() => {
    cartManager.clearCart();
    closeEmailModal();
    alert('¡Gracias por tu reserva en Limpieza con Amor! Tu pedido ha sido preparado y registrado en las estadísticas. Te contactaremos en breve.');
  }, 1000);
}

/**
 * Muestra un modal elegante de confirmación con el detalle del correo
 */
function showEmailConfirmationModal(customerInfo, items, mailtoUrl, bodyText) {
  let modalOverlay = document.getElementById('emailOrderModal');
  if (modalOverlay) modalOverlay.remove();

  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  modalOverlay = document.createElement('div');
  modalOverlay.id = 'emailOrderModal';
  modalOverlay.className = 'modal-overlay active';
  modalOverlay.innerHTML = `
    <div class="modal-card" style="max-width: 600px; width: 92%;">
      <div class="modal-header" style="background: var(--primary-700); color: white; padding: 1.25rem; border-radius: var(--radius-md) var(--radius-md) 0 0; display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; font-size: 1.2rem; display: flex; align-items: center; gap: 0.5rem;">
          <i class="fas fa-envelope-circle-check"></i> Confirmar Pedido por Correo
        </h3>
        <button onclick="closeEmailModal()" style="background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer;">&times;</button>
      </div>

      <div class="modal-body" style="padding: 1.5rem; max-height: 75vh; overflow-y: auto;">
        <div class="alert alert-info" style="background: var(--primary-50); border-left: 4px solid var(--primary-600); padding: 1rem; margin-bottom: 1.25rem; border-radius: 4px; font-size: 0.9rem; color: var(--primary-900);">
          <i class="fas fa-info-circle" style="color: var(--primary-600); font-size: 1.1rem; margin-right: 0.4rem;"></i>
          Tu pedido está listo para enviarse al correo oficial: <strong>${CONFIG.CONTACT_EMAIL}</strong>.
        </div>

        <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.25rem;">
          <h4 style="color: var(--primary-800); margin-bottom: 0.75rem; font-size: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
            <i class="fas fa-user-check" style="color: var(--primary-600);"></i> Resumen de Datos
          </h4>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Cliente:</strong> ${customerInfo.nombre}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Teléfono:</strong> ${customerInfo.telefono}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Correo:</strong> ${customerInfo.email || 'No proporcionado'}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Ubicación del Servicio:</strong> ${customerInfo.direccion || 'Vereda Bajo Solarte / Por acordar'} ${customerInfo.referencia ? `(${customerInfo.referencia})` : ''}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Total a pagar:</strong> <span style="color: var(--primary-700); font-weight: 800; font-size: 1.1rem;">${formatCurrency(total)}</span></p>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="font-weight: 700; font-size: 0.85rem; color: var(--text-dark); display: block; margin-bottom: 0.4rem;">
            Vista previa del mensaje a enviar:
          </label>
          <textarea id="emailBodyTextarea" readonly style="width: 100%; height: 160px; font-family: monospace; font-size: 0.8rem; padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: #f1f5f9; resize: vertical;">${bodyText}</textarea>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <a href="${mailtoUrl}" target="_blank" class="btn btn-primary btn-full" style="padding: 0.9rem; font-size: 1.05rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem; text-decoration: none;" onclick="onEmailSentSuccess()">
            <i class="fas fa-paper-plane"></i> Abrir Aplicación de Correo (${CONFIG.CONTACT_EMAIL})
          </a>

          <button onclick="copyOrderTextToClipboard('${encodeURIComponent(bodyText)}')" class="btn btn-outline btn-full" style="padding: 0.75rem;">
            <i class="fas fa-copy"></i> Copiar Texto del Pedido al Portapapeles
          </button>
        </div>

        <div style="margin-top: 1.25rem; font-size: 0.78rem; color: var(--text-muted); text-align: center; line-height: 1.4;">
          <i class="fas fa-shield-halved" style="color: var(--primary-600);"></i>
          Prototipo de reserva formativo para <strong>Limpieza con Amor</strong>.<br>
          Atención rápida a través de <strong>${CONFIG.CONTACT_EMAIL}</strong> y teléfonos <strong>${CONFIG.PHONES.join(' - ')}</strong>.
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalOverlay);
  document.body.style.overflow = 'hidden';
}

function closeEmailModal() {
  const modal = document.getElementById('emailOrderModal');
  if (modal) {
    modal.remove();
    document.body.style.overflow = '';
  }
}

function copyOrderTextToClipboard(encodedText) {
  const text = decodeURIComponent(encodedText);
  navigator.clipboard.writeText(text).then(() => {
    alert('¡Texto del pedido copiado con éxito! Puedes pegarlo directamente en tu correo.');
  }).catch(err => {
    console.error('Error al copiar:', err);
    const textarea = document.getElementById('emailBodyTextarea');
    if (textarea) {
      textarea.select();
      document.execCommand('copy');
      alert('¡Texto seleccionado y copiado!');
    }
  });
}

}
