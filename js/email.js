/* ============================================================
   MÓDULO DE PROCESAMIENTO, FACTURACIÓN Y ENVÍO POR CORREO
   ============================================================ */

/**
 * Genera el asunto del correo formateado
 */
function buildOrderEmailSubject(customerInfo) {
  const nombre = customerInfo.nombre ? customerInfo.nombre : 'Cliente';
  const fecha = new Date().toLocaleDateString('es-CO');
  return `Factura y Reserva de Pedido - ${CONFIG.STORE_NAME} - ${nombre} (${fecha})`;
}

/**
 * Genera el cuerpo del mensaje en texto plano para enviar por correo
 */
function buildOrderEmailBody(items, customerInfo) {
  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const fecha = new Date().toLocaleString('es-CO');

  let body = `=================================================\n`;
  body += `        FACTURA / DETALLE DE RESERVA EN LÍNEA      \n`;
  body += `             ${CONFIG.STORE_NAME}               \n`;
  body += `=================================================\n\n`;

  body += `DATOS DEL CLIENTE:\n`;
  body += `-------------------------------------------------\n`;
  body += `• Nombre: ${customerInfo.nombre || 'No especificado'}\n`;
  body += `• Teléfono: ${customerInfo.telefono || 'No especificado'}\n`;
  body += `• Correo del Cliente: ${customerInfo.email || 'No especificado'}\n`;
  body += `• Fecha de Emisión: ${fecha}\n\n`;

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
  body += `Correo oficial tienda: ${CONFIG.CONTACT_EMAIL}\n`;
  body += `=================================================\n`;

  return body;
}

let lastOrderContext = null;

/**
 * Procesa la confirmación del pedido y configura el envío al correo del cliente
 * (con copia CC a Lipiaconamor@gmail.com si el cliente proporcionó correo)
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

  // Si el cliente especificó su correo, se le envía primariamente a él con CC a la tienda oficial
  let mailtoUrl = '';
  if (customerInfo.email && customerInfo.email.trim() !== '') {
    mailtoUrl = `mailto:${customerInfo.email.trim()}?cc=${CONFIG.CONTACT_EMAIL}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  } else {
    mailtoUrl = `mailto:${CONFIG.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  }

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
 * Muestra un modal elegante de confirmación con el detalle de la factura y opciones de envío / descarga
 */
function showEmailConfirmationModal(customerInfo, items, mailtoUrl, bodyText) {
  let modalOverlay = document.getElementById('emailOrderModal');
  if (modalOverlay) modalOverlay.remove();

  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const targetEmailText = customerInfo.email && customerInfo.email.trim() !== ''
    ? `<strong>${customerInfo.email}</strong> (con copia a <strong>${CONFIG.CONTACT_EMAIL}</strong>)`
    : `<strong>${CONFIG.CONTACT_EMAIL}</strong>`;

  modalOverlay = document.createElement('div');
  modalOverlay.id = 'emailOrderModal';
  modalOverlay.className = 'modal-overlay active';
  modalOverlay.innerHTML = `
    <div class="modal-card" style="max-width: 650px; width: 94%;">
      <div class="modal-header" style="background: var(--primary-700); color: white; padding: 1.25rem; border-radius: var(--radius-md) var(--radius-md) 0 0; display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; font-size: 1.2rem; display: flex; align-items: center; gap: 0.5rem;">
          <i class="fas fa-file-invoice-dollar"></i> Factura y Confirmación de Reserva
        </h3>
        <button onclick="closeEmailModal()" style="background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer;">&times;</button>
      </div>

      <div class="modal-body" style="padding: 1.5rem; max-height: 78vh; overflow-y: auto;">
        <div class="alert alert-info" style="background: var(--primary-50); border-left: 4px solid var(--primary-600); padding: 1rem; margin-bottom: 1.25rem; border-radius: 6px; font-size: 0.9rem; color: var(--primary-900);">
          <i class="fas fa-envelope-open-text" style="color: var(--primary-600); font-size: 1.2rem; margin-right: 0.4rem;"></i>
          Envío de Factura programado hacia: ${targetEmailText}.
        </div>

        <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.25rem;">
          <h4 style="color: var(--primary-800); margin-bottom: 0.75rem; font-size: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center;">
            <span><i class="fas fa-user-check" style="color: var(--primary-600);"></i> Datos de la Factura</span>
            <span style="font-size: 0.8rem; background: var(--primary-100); color: var(--primary-800); padding: 0.2rem 0.6rem; border-radius: 12px; font-weight: 700;">Limpieza con Amor</span>
          </h4>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Cliente:</strong> ${customerInfo.nombre}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Teléfono:</strong> ${customerInfo.telefono}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Correo Cliente:</strong> ${customerInfo.email || 'No proporcionado'}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Ubicación:</strong> ${customerInfo.direccion || 'Vereda Bajo Solarte / Por acordar'} ${customerInfo.referencia ? `(${customerInfo.referencia})` : ''}</p>
          <p style="margin: 0.35rem 0; font-size: 0.9rem;"><strong>Total Pedido:</strong> <span style="color: var(--primary-700); font-weight: 800; font-size: 1.15rem;">${formatCurrency(total)}</span></p>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="font-weight: 700; font-size: 0.85rem; color: var(--text-dark); display: block; margin-bottom: 0.4rem;">
            Vista previa del contenido del correo:
          </label>
          <textarea id="emailBodyTextarea" readonly style="width: 100%; height: 140px; font-family: monospace; font-size: 0.8rem; padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: #f1f5f9; resize: vertical;">${bodyText}</textarea>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <!-- BOTÓN PRINCIPAL: DESCARGAR FACTURA EN PDF -->
          <button onclick="downloadInvoicePDF(lastOrderContext.items, lastOrderContext.customerInfo)" class="btn btn-secondary btn-full" style="padding: 0.95rem; font-size: 1.05rem; font-weight: 700; background: #0f766e; color: white; display: flex; align-items: center; justify-content: center; gap: 0.5rem; border: none; box-shadow: 0 4px 12px rgba(15,118,110,0.25);">
            <i class="fas fa-file-pdf" style="font-size: 1.2rem; color: #fecaca;"></i> Descargar Factura en PDF
          </button>

          <!-- BOTÓN ENVIAR POR CORREO -->
          <a href="${mailtoUrl}" target="_blank" class="btn btn-primary btn-full" style="padding: 0.9rem; font-size: 1rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem; text-decoration: none;" onclick="onEmailSentSuccess()">
            <i class="fas fa-paper-plane"></i> Enviar Factura a Correo (${customerInfo.email || CONFIG.CONTACT_EMAIL})
          </a>

          <!-- COPIAR AL PORTAPAPELES -->
          <button onclick="copyOrderTextToClipboard('${encodeURIComponent(bodyText)}')" class="btn btn-outline btn-full" style="padding: 0.75rem; font-size: 0.9rem;">
            <i class="fas fa-copy"></i> Copiar Texto del Pedido
          </button>
        </div>

        <div style="margin-top: 1.25rem; font-size: 0.78rem; color: var(--text-muted); text-align: center; line-height: 1.4;">
          <i class="fas fa-shield-halved" style="color: var(--primary-600);"></i>
          Atención al cliente: <strong>${CONFIG.CONTACT_EMAIL}</strong> | Teléfonos <strong>${CONFIG.PHONES.join(' - ')}</strong>.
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

/* ============================================================
   GENERACIÓN Y DESCARGA DE FACTURA EN FORMATO PDF
   ============================================================ */

/**
 * Genera el documento HTML formateado de la factura de venta para PDF
 */
function buildInvoiceHTML(items, customerInfo, invoiceNum, dateStr) {
  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  let itemsRows = '';
  items.forEach((item, index) => {
    const subtotal = item.precio * item.cantidad;
    itemsRows += `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px; text-align: center; color: #64748b;">${index + 1}</td>
        <td style="padding: 10px; font-weight: 600; color: #1e293b;">${item.nombre}</td>
        <td style="padding: 10px; text-align: center; color: #334155;">${item.cantidad}</td>
        <td style="padding: 10px; text-align: right; color: #334155;">${formatCurrency(item.precio)}</td>
        <td style="padding: 10px; text-align: right; font-weight: 700; color: #0284c7;">${formatCurrency(subtotal)}</td>
      </tr>
    `;
  });

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 30px; background: #ffffff; max-width: 800px; margin: 0 auto;">
      <!-- MEMBRETE DE LA EMPRESA -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; border-bottom: 3px solid #0284c7; padding-bottom: 15px;">
        <tr>
          <td style="vertical-align: top;">
            <h1 style="margin: 0; color: #0369a1; font-size: 24px; text-transform: uppercase; font-weight: 800;">
              ✨ ${CONFIG.STORE_NAME}
            </h1>
            <p style="margin: 4px 0 0 0; color: #64748b; font-size: 13px;">Servicios y Productos de Limpieza</p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 12px;">Propietaria: <strong>${CONFIG.PROPRIETOR}</strong></p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 12px;">Ubicación: ${CONFIG.ADDRESS}</p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 12px;">Teléfonos: ${CONFIG.PHONES.join(' / ')}</p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 12px;">Correo: ${CONFIG.CONTACT_EMAIL}</p>
          </td>
          <td style="vertical-align: top; text-align: right;">
            <div style="background: #f0f9ff; border: 1px solid #bae6fd; padding: 12px 18px; border-radius: 8px; display: inline-block; text-align: right;">
              <h2 style="margin: 0; color: #0369a1; font-size: 16px;">FACTURA DE RESERVA</h2>
              <p style="margin: 6px 0 0 0; font-size: 13px; font-weight: 700; color: #0f172a;">N°: ${invoiceNum}</p>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #475569;">Fecha: ${dateStr}</p>
              <p style="margin: 4px 0 0 0; font-size: 11px; color: #16a34a; font-weight: 700;">ESTADO: REGISTRADO / PENDIENTE</p>
            </div>
          </td>
        </tr>
      </table>

      <!-- DATOS DEL CLIENTE -->
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 25px;">
        <h3 style="margin: 0 0 10px 0; color: #0369a1; font-size: 14px; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px;">
          INFORMACIÓN DEL CLIENTE Y SERVICIO
        </h3>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr>
            <td style="padding: 4px 0; font-weight: 700; width: 140px; color: #475569;">Nombre Completo:</td>
            <td style="padding: 4px 0; color: #0f172a;">${customerInfo.nombre || 'Cliente'}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; font-weight: 700; color: #475569;">Teléfono de Contacto:</td>
            <td style="padding: 4px 0; color: #0f172a;">${customerInfo.telefono || 'No especificado'}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; font-weight: 700; color: #475569;">Correo Electrónico:</td>
            <td style="padding: 4px 0; color: #0f172a;">${customerInfo.email || 'No especificado'}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; font-weight: 700; color: #475569;">Dirección Servicio:</td>
            <td style="padding: 4px 0; color: #0f172a;">${customerInfo.direccion || 'Vereda Bajo Solarte / Por acordar'}</td>
          </tr>
          ${customerInfo.referencia ? `
          <tr>
            <td style="padding: 4px 0; font-weight: 700; color: #475569;">Punto Referencia:</td>
            <td style="padding: 4px 0; color: #0f172a;">${customerInfo.referencia}</td>
          </tr>
          ` : ''}
          ${customerInfo.notas ? `
          <tr>
            <td style="padding: 4px 0; font-weight: 700; color: #475569;">Observaciones:</td>
            <td style="padding: 4px 0; color: #0f172a;">${customerInfo.notas}</td>
          </tr>
          ` : ''}
        </table>
      </div>

      <!-- DETALLE DE PRODUCTOS / SERVICIOS -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px;">
        <thead>
          <tr style="background: #0284c7; color: #ffffff;">
            <th style="padding: 10px; text-align: center; border-radius: 6px 0 0 0;">#</th>
            <th style="padding: 10px; text-align: left;">Descripción del Producto / Servicio</th>
            <th style="padding: 10px; text-align: center;">Cant.</th>
            <th style="padding: 10px; text-align: right;">Precio Unit.</th>
            <th style="padding: 10px; text-align: right; border-radius: 0 6px 0 0;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <!-- TOTALES -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
        <tr>
          <td style="width: 55%; vertical-align: top; padding-right: 20px;">
            <div style="font-size: 12px; color: #64748b; background: #fafafa; padding: 12px; border-radius: 6px; border: 1px solid #f1f5f9;">
              <strong style="color: #334155;">Términos y Atención:</strong><br>
              • Este comprobante certifica la solicitud de productos/servicios en <strong>Limpieza con Amor</strong>.<br>
              • Dudas o cambios de fecha contactar al <strong>${CONFIG.PHONES[0]}</strong> o al correo <strong>${CONFIG.CONTACT_EMAIL}</strong>.
            </div>
          </td>
          <td style="width: 45%; vertical-align: top;">
            <div style="background: #f0f9ff; border: 1px solid #bae6fd; padding: 15px; border-radius: 8px; text-align: right;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; color: #475569;">
                <span>Subtotal Pedido:</span>
                <span style="font-weight: 600;">${formatCurrency(total)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; color: #475569;">
                <span>Coordinación Servicio:</span>
                <span style="font-weight: 600; color: #16a34a;">Incluido</span>
              </div>
              <div style="border-top: 2px solid #0284c7; padding-top: 8px; display: flex; justify-content: space-between; font-size: 16px; font-weight: 800; color: #0369a1;">
                <span>TOTAL A PAGAR:</span>
                <span>${formatCurrency(total)}</span>
              </div>
            </div>
          </td>
        </tr>
      </table>

      <!-- PIE DE PÁGINA FACTURA -->
      <div style="text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px; font-size: 12px; color: #94a3b8;">
        <p style="margin: 0;">¡Gracias por preferir a <strong>Limpieza con Amor</strong>! Calidad y esmero a su servicio.</p>
      </div>
    </div>
  `;
}

/**
 * Descarga la factura en formato PDF utilizando html2pdf.js o imprime la vista
 */
function downloadInvoicePDF(items, customerInfo) {
  if (!items || items.length === 0) {
    alert('No hay productos en la reserva para generar la factura.');
    return;
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString('es-CO');
  const invoiceNum = `FAC-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}-${Math.floor(1000 + Math.random()*9000)}`;

  const invoiceHTML = buildInvoiceHTML(items, customerInfo, invoiceNum, dateStr);

  // Crear contenedor temporal invisible
  const container = document.createElement('div');
  container.id = 'tempInvoicePDFContainer';
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '800px';
  container.innerHTML = invoiceHTML;
  document.body.appendChild(container);

  const filename = `Factura_LimpiezaConAmor_${(customerInfo.nombre || 'Cliente').replace(/[^a-zA-Z0-9]/g, '_')}_${invoiceNum}.pdf`;

  // Comprobar si html2pdf está disponible
  if (typeof html2pdf !== 'undefined') {
    const opt = {
      margin: [8, 8, 8, 8],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(container).save().then(() => {
      if (document.body.contains(container)) {
        container.remove();
      }
    }).catch(err => {
      console.error('Error al generar PDF con html2pdf:', err);
      if (document.body.contains(container)) container.remove();
      fallbackPrintInvoice(invoiceHTML);
    });
  } else {
    // Si la librería CDN no ha cargado, usamos el plan de contingencia por impresión del navegador
    if (document.body.contains(container)) container.remove();
    fallbackPrintInvoice(invoiceHTML);
  }
}

/**
 * Método alternativo de impresión / guardado PDF del navegador
 */
function fallbackPrintInvoice(htmlContent) {
  const printWindow = window.open('', '_blank', 'width=850,height=900');
  if (printWindow) {
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Factura Limpieza con Amor</title>
        <style>
          body { margin: 0; padding: 20px; font-family: sans-serif; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        ${htmlContent}
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  } else {
    alert('Por favor habilita las ventanas emergentes (popups) para imprimir o descargar la factura.');
  }
}
