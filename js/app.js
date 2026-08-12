/* ============================================================
   INICIALIZACIÓN DE INTERFAZ GENERAL Y NAVEGACIÓN
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar escuchadores del carrito
  cartManager.updateCartBadges();

  // 2. Menú de navegación móvil (Hamburger)
  const hamburger = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = hamburger.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });
  }

  // 3. Botón de abrir drawer del carrito
  const cartToggleButtons = document.querySelectorAll('.btn-cart-toggle');
  cartToggleButtons.forEach(btn => {
    btn.addEventListener('click', () => toggleCartDrawer(true));
  });

  // 4. Si está en la página principal, cargar catálogo inicial o destacados
  if (document.getElementById('featuredProductsGrid')) {
    loadFeaturedProducts();
  }

  // 5. Si está en la página de catálogo, cargar productos y activar escuchadores de búsqueda
  if (document.getElementById('productsGrid')) {
    loadProductos('todos', '');

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', handleSearchInput);
    }
  }

  // 6. Si está en la página dedicada del carrito (carrito.html)
  if (document.getElementById('cartPageItemsList')) {
    renderCartPageDetails();
    cartManager.subscribe(renderCartPageDetails);
  }
});

/**
 * Muestra u oculta el drawer lateral del carrito
 */
function toggleCartDrawer(show) {
  const overlay = document.getElementById('cartDrawerOverlay');
  const drawer = document.getElementById('cartDrawer');

  if (!overlay || !drawer) return;

  if (show) {
    cartManager.renderCartDrawer();
    overlay.classList.add('active');
    drawer.classList.add('active');
    document.body.style.overflow = 'hidden';
  } else {
    overlay.classList.remove('active');
    drawer.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/**
 * Carga una selección de productos destacados para la página principal
 */
async function loadFeaturedProducts() {
  const grid = document.getElementById('featuredProductsGrid');
  if (!grid) return;

  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/productos?categoria=todos`);
    const data = await response.json();

    if (data.success && data.productos) {
      // Tomar los primeros 4 productos como destacados
      const featured = data.productos.slice(0, 4);
      let html = '';

      featured.forEach(p => {
        const jsonProduct = JSON.stringify(p).replace(/"/g, '&quot;');
        html += `
          <div class="product-card">
            <span class="product-badge-category">${formatCategoryName(p.categoria_slug)}</span>
            <div class="product-image-container">
              <img src="${p.imagen_url}" alt="${p.nombre}" class="product-image" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300?text=AquaClean'">
            </div>
            <div class="product-info">
              <h3 class="product-title">${p.nombre}</h3>
              <p class="product-description">${p.descripcion}</p>
              <div class="product-footer">
                <div>
                  <div class="product-price">${formatCurrency(p.precio)}</div>
                </div>
                <button class="btn btn-primary btn-sm" onclick='cartManager.addToCart(${jsonProduct})'>
                  <i class="fas fa-cart-plus"></i> Añadir
                </button>
              </div>
            </div>
          </div>
        `;
      });

      grid.innerHTML = html;
    }
  } catch (err) {
    console.error('Error al cargar destacados:', err);
  }
}

/**
 * Renderiza la vista completa en carrito.html
 */
function renderCartPageDetails() {
  const listEl = document.getElementById('cartPageItemsList');
  const subtotalEl = document.getElementById('cartPageSubtotal');
  const totalEl = document.getElementById('cartPageTotal');

  if (!listEl) return;

  const items = cartManager.getItems();

  if (items.length === 0) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
        <i class="fas fa-shopping-cart" style="font-size: 3.5rem; color: var(--primary-200); margin-bottom: 1rem;"></i>
        <h3 style="font-family: 'Outfit', sans-serif; margin-bottom: 0.5rem;">Tu carrito está actualmente vacío</h3>
        <p style="margin-bottom: 1.5rem;">Explora nuestra amplia variedad de productos de limpieza para tu hogar u oficina.</p>
        <a href="productos.html" class="btn btn-primary">Ir al Catálogo</a>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = formatCurrency(0);
    if (totalEl) totalEl.textContent = formatCurrency(0);
    return;
  }

  let html = '';
  items.forEach(item => {
    html += `
      <div class="cart-item" style="padding: 1.25rem; margin-bottom: 1rem;">
        <img src="${item.imagen_url}" alt="${item.nombre}" class="cart-item-img" style="width: 80px; height: 80px;" onerror="this.src='https://via.placeholder.com/80'">
        <div class="cart-item-details">
          <h4 style="font-family: 'Outfit', sans-serif; font-size: 1.1rem; margin-bottom: 0.25rem;">${item.nombre}</h4>
          <div class="cart-item-price" style="font-size: 1.1rem; color: var(--primary-700);">${formatCurrency(item.precio * item.cantidad)}</div>
          <div style="font-size: 0.85rem; color: var(--text-muted);">Precio unitario: ${formatCurrency(item.precio)}</div>
          <div class="cart-item-controls" style="margin-top: 0.75rem;">
            <button class="btn-qty" onclick="cartManager.decreaseQuantity(${item.id})">-</button>
            <span class="cart-item-qty" style="font-size: 1rem; padding: 0 0.5rem;">${item.cantidad}</span>
            <button class="btn-qty" onclick="cartManager.increaseQuantity(${item.id})">+</button>
          </div>
        </div>
        <button class="btn-remove-item" onclick="cartManager.removeFromCart(${item.id})" title="Quitar item">
          <i class="fas fa-trash-alt" style="font-size: 1.2rem;"></i>
        </button>
      </div>
    `;
  });

  listEl.innerHTML = html;

  const total = cartManager.getTotalAmount();
  if (subtotalEl) subtotalEl.textContent = formatCurrency(total);
  if (totalEl) totalEl.textContent = formatCurrency(total);
}

/**
 * Procesa la compra desde carrito.html capturando los datos del cliente
 */
function submitOrderViaWhatsApp() {
  const items = cartManager.getItems();
  if (items.length === 0) {
    alert('Tu carrito está vacío. Agrega productos antes de confirmar.');
    return;
  }

  const nombre = document.getElementById('clienteNombre') ? document.getElementById('clienteNombre').value.trim() : '';
  const direccion = document.getElementById('clienteDireccion') ? document.getElementById('clienteDireccion').value.trim() : '';
  const telefono = document.getElementById('clienteTelefono') ? document.getElementById('clienteTelefono').value.trim() : '';
  const notas = document.getElementById('clienteNotas') ? document.getElementById('clienteNotas').value.trim() : '';

  const customerInfo = { nombre, direccion, telefono, notas };

  checkoutViaWhatsApp(items, customerInfo);
}
