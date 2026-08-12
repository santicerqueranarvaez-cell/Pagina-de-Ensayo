/* ============================================================
   GESTIÓN DEL CARRITO DE COMPRAS (LOCALSTORAGE & UI)
   ============================================================ */

class CarritoManager {
  constructor() {
    this.cart = this.loadCartFromStorage();
    this.listeners = [];
  }

  // Cargar desde localStorage
  loadCartFromStorage() {
    try {
      const stored = localStorage.getItem(CONFIG.CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error al cargar carrito desde localStorage:', e);
      return [];
    }
  }

  // Guardar en localStorage
  saveCartToStorage() {
    try {
      localStorage.setItem(CONFIG.CART_STORAGE_KEY, JSON.stringify(this.cart));
      this.notifyListeners();
    } catch (e) {
      console.error('Error al guardar carrito en localStorage:', e);
    }
  }

  // Suscribir escuchadores para actualizar la interfaz automáticamente
  subscribe(listener) {
    this.listeners.push(listener);
  }

  notifyListeners() {
    this.listeners.forEach(fn => fn(this.cart));
    this.updateCartBadges();
    this.renderCartDrawer();
  }

  // Añadir producto al carrito
  addToCart(product, quantity = 1) {
    const existingIndex = this.cart.findIndex(item => item.id === product.id);

    if (existingIndex > -1) {
      this.cart[existingIndex].cantidad += quantity;
    } else {
      this.cart.push({
        id: product.id,
        nombre: product.nombre,
        precio: parseFloat(product.precio),
        imagen_url: product.imagen_url,
        categoria_slug: product.categoria_slug,
        cantidad: quantity
      });
    }

    this.saveCartToStorage();
    this.showToastNotification(`¡"${product.nombre}" añadido al carrito!`);
  }

  // Incrementar cantidad
  increaseQuantity(productId) {
    const item = this.cart.find(i => i.id === productId);
    if (item) {
      item.cantidad += 1;
      this.saveCartToStorage();
    }
  }

  // Disminuir cantidad
  decreaseQuantity(productId) {
    const item = this.cart.find(i => i.id === productId);
    if (item) {
      item.cantidad -= 1;
      if (item.cantidad <= 0) {
        this.removeFromCart(productId);
      } else {
        this.saveCartToStorage();
      }
    }
  }

  // Eliminar producto del carrito
  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCartToStorage();
    this.showToastNotification('Producto eliminado del carrito');
  }

  // Vaciar carrito
  clearCart() {
    this.cart = [];
    this.saveCartToStorage();
  }

  // Obtener items del carrito
  getItems() {
    return this.cart;
  }

  // Obtener total de productos (suma de cantidades)
  getTotalItemsCount() {
    return this.cart.reduce((total, item) => total + item.cantidad, 0);
  }

  // Obtener valor total de la compra
  getTotalAmount() {
    return this.cart.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  }

  // Actualizar badges en todos los contadores de la página
  updateCartBadges() {
    const badges = document.querySelectorAll('.cart-badge');
    const totalCount = this.getTotalItemsCount();

    badges.forEach(badge => {
      badge.textContent = totalCount;
      badge.style.display = totalCount > 0 ? 'inline-block' : 'inline-block';
    });
  }

  // Mostrar notificación flotante tipo Toast
  showToastNotification(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Renderizar el Drawer lateral del carrito
  renderCartDrawer() {
    const body = document.getElementById('cartDrawerBody');
    const totalEl = document.getElementById('cartDrawerTotal');

    if (!body) return;

    if (this.cart.length === 0) {
      body.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <i class="fas fa-shopping-basket" style="font-size: 3.5rem; color: var(--primary-200); margin-bottom: 1rem;"></i>
          <h4 style="font-family: 'Outfit', sans-serif; margin-bottom: 0.5rem; color: var(--text-dark);">Tu carrito está vacío</h4>
          <p style="font-size: 0.9rem; margin-bottom: 1.5rem;">Descubre nuestros productos de limpieza de alta calidad y añádelos aquí.</p>
          <a href="productos.html" class="btn btn-primary btn-sm" onclick="toggleCartDrawer(false)">Ver Catálogo</a>
        </div>
      `;
      if (totalEl) totalEl.textContent = formatCurrency(0);
      return;
    }

    let html = '';
    this.cart.forEach(item => {
      html += `
        <div class="cart-item">
          <img src="${item.imagen_url}" alt="${item.nombre}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/70?text=Producto'">
          <div class="cart-item-details">
            <div class="cart-item-title">${item.nombre}</div>
            <div class="cart-item-price">${formatCurrency(item.precio * item.cantidad)}</div>
            <div class="cart-item-controls">
              <button class="btn-qty" onclick="cartManager.decreaseQuantity(${item.id})">-</button>
              <span class="cart-item-qty">${item.cantidad}</span>
              <button class="btn-qty" onclick="cartManager.increaseQuantity(${item.id})">+</button>
            </div>
          </div>
          <button class="btn-remove-item" onclick="cartManager.removeFromCart(${item.id})" title="Eliminar del carrito">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      `;
    });

    body.innerHTML = html;
    if (totalEl) totalEl.textContent = formatCurrency(this.getTotalAmount());
  }
}

// Instancia global del carrito
const cartManager = new CarritoManager();
