/* ============================================================
   INICIALIZACIÓN DE INTERFAZ GENERAL Y NAVEGACIÓN
   ============================================================ */

let currentSlideIndex = 0;
let slideIntervalTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar escuchadores del carrito y visibilidad del Dashboard según rol admin
  cartManager.updateCartBadges();
  updateNavbarRoleVisibility();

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

  // 4. Inicializar Carrusel de 10 segundos si existe en la página
  if (document.getElementById('heroSliderTrack')) {
    initHeroSlider();
  }

  // 5. Si está en la página principal, cargar catálogo inicial o destacados
  if (document.getElementById('featuredProductsGrid')) {
    loadFeaturedProducts();
  }

  // 6. Si está en la página de catálogo, cargar productos y activar escuchadores de búsqueda
  if (document.getElementById('productsGrid')) {
    loadProductos('todos', '');

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', handleSearchInput);
    }
  }

  // 7. Si está en la página dedicada del carrito (carrito.html)
  if (document.getElementById('cartPageItemsList')) {
    renderCartPageDetails();
    cartManager.subscribe(renderCartPageDetails);
  }
});

/* ============================================================
   LÓGICA DEL CARRUSEL / SLIDER DE INICIO (CAMBIO CADA 10s)
   ============================================================ */
function initHeroSlider() {
  const track = document.getElementById('heroSliderTrack');
  const slides = document.querySelectorAll('.hero-slider-track .slide');
  const btnPrev = document.getElementById('sliderBtnPrev');
  const btnNext = document.getElementById('sliderBtnNext');
  const dotsContainer = document.getElementById('sliderDotsContainer');

  if (!track || slides.length === 0) return;

  // Crear dots dinámicamente si el contenedor existe
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `slider-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Ir a la diapositiva ${idx + 1}`);
      dot.addEventListener('click', () => {
        goToSlide(idx);
        resetSlideTimer();
      });
      dotsContainer.appendChild(dot);
    });
  }

  // Escuchadores de botones de flechas ← y →
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      prevSlide();
      resetSlideTimer();
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      nextSlide();
      resetSlideTimer();
    });
  }

  // Iniciar temporizador automático de 10 segundos (10000ms)
  startSlideTimer();
}

function updateSliderPosition() {
  const track = document.getElementById('heroSliderTrack');
  const slides = document.querySelectorAll('.hero-slider-track .slide');
  const dots = document.querySelectorAll('.slider-dot');

  if (!track || slides.length === 0) return;

  // Desplazamiento horizontal hacia la izquierda
  track.style.transform = `translateX(-${currentSlideIndex * 100}%)`;

  slides.forEach((slide, idx) => {
    if (idx === currentSlideIndex) {
      slide.classList.add('active');
    } else {
      slide.classList.remove('active');
    }
  });

  dots.forEach((dot, idx) => {
    if (idx === currentSlideIndex) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

function nextSlide() {
  const slides = document.querySelectorAll('.hero-slider-track .slide');
  if (slides.length === 0) return;
  currentSlideIndex = (currentSlideIndex + 1) % slides.length;
  updateSliderPosition();
}

function prevSlide() {
  const slides = document.querySelectorAll('.hero-slider-track .slide');
  if (slides.length === 0) return;
  currentSlideIndex = (currentSlideIndex - 1 + slides.length) % slides.length;
  updateSliderPosition();
}

function goToSlide(index) {
  currentSlideIndex = index;
  updateSliderPosition();
}

function startSlideTimer() {
  stopSlideTimer();
  // Cambio automático cada 10 segundos
  slideIntervalTimer = setInterval(() => {
    nextSlide();
  }, 10000);
}

function stopSlideTimer() {
  if (slideIntervalTimer) {
    clearInterval(slideIntervalTimer);
    slideIntervalTimer = null;
  }
}

function resetSlideTimer() {
  stopSlideTimer();
  startSlideTimer();
}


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
              <img src="${p.imagen_url}" alt="${p.nombre}" class="product-image" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300?text=Limpieza+con+Amor'">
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
 * Procesa la compra desde carrito.html capturando los datos del cliente y la ubicación del servicio para enviarlo por correo
 */
function submitOrderViaEmail() {
  const items = cartManager.getItems();
  if (items.length === 0) {
    alert('Tu carrito está vacío. Agrega productos o servicios antes de confirmar.');
    return;
  }

  const nombre = document.getElementById('clienteNombre') ? document.getElementById('clienteNombre').value.trim() : '';
  const telefono = document.getElementById('clienteTelefono') ? document.getElementById('clienteTelefono').value.trim() : '';
  const email = document.getElementById('clienteEmail') ? document.getElementById('clienteEmail').value.trim() : '';
  const direccion = document.getElementById('clienteDireccion') ? document.getElementById('clienteDireccion').value.trim() : '';
  const referencia = document.getElementById('clienteReferencia') ? document.getElementById('clienteReferencia').value.trim() : '';
  const notas = document.getElementById('clienteNotas') ? document.getElementById('clienteNotas').value.trim() : '';

  if (!nombre) {
    alert('Por favor ingresa tu Nombre y Apellido.');
    document.getElementById('clienteNombre')?.focus();
    return;
  }

  if (!telefono) {
    alert('Por favor ingresa un Teléfono de contacto.');
    document.getElementById('clienteTelefono')?.focus();
    return;
  }

  const customerInfo = { nombre, telefono, email, direccion, referencia, notas };

  checkoutViaEmail(items, customerInfo);
}

/**
 * Captura los datos del formulario de carrito.html y descarga la factura en PDF
 */
function downloadCartInvoicePDF() {
  const items = cartManager.getItems();
  if (items.length === 0) {
    alert('Tu carrito está vacío. Agrega productos o servicios antes de generar la factura.');
    return;
  }

  const nombre = document.getElementById('clienteNombre') ? document.getElementById('clienteNombre').value.trim() : '';
  const telefono = document.getElementById('clienteTelefono') ? document.getElementById('clienteTelefono').value.trim() : '';
  const email = document.getElementById('clienteEmail') ? document.getElementById('clienteEmail').value.trim() : '';
  const direccion = document.getElementById('clienteDireccion') ? document.getElementById('clienteDireccion').value.trim() : '';
  const referencia = document.getElementById('clienteReferencia') ? document.getElementById('clienteReferencia').value.trim() : '';
  const notas = document.getElementById('clienteNotas') ? document.getElementById('clienteNotas').value.trim() : '';

  if (!nombre) {
    alert('Por favor ingresa tu Nombre y Apellido para incluirlo en la factura.');
    document.getElementById('clienteNombre')?.focus();
    return;
  }

  const customerInfo = { nombre, telefono, email, direccion, referencia, notas };

  if (typeof downloadInvoicePDF === 'function') {
    downloadInvoicePDF(items, customerInfo);
  } else {
    alert('La función de descarga PDF se está cargando. Por favor reintenta en un momento.');
  }
}

/**
 * Muestra u oculta la pestaña de Dashboard en el menú principal según el rol de sesión del administrador
 */
function updateNavbarRoleVisibility() {
  const navDashboardLink = document.getElementById('navDashboardLink');
  if (navDashboardLink) {
    if (typeof isLoggedIn === 'function' && isLoggedIn()) {
      navDashboardLink.style.display = 'block';
    } else {
      navDashboardLink.style.display = 'none';
    }
  }
}

