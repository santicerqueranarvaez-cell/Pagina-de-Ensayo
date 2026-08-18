/* ============================================================
   LÓGICA DEL CATÁLOGO DE PRODUCTOS (FETCH, BÚSQUEDA Y FILTROS)
   ============================================================ */

let productosCache = [];
let currentCategory = 'todos';
let currentSearch = '';

/**
 * Carga los productos desde la API de Netlify Functions / PostgreSQL
 */
async function loadProductos(categoria = 'todos', search = '') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  // Mostrar estado de carga
  grid.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem;">
      <i class="fas fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--primary-600); margin-bottom: 1rem;"></i>
      <p style="color: var(--text-medium); font-weight: 600;">Cargando productos de limpieza...</p>
    </div>
  `;

  try {
    let url = `${CONFIG.API_BASE_URL}/productos?categoria=${encodeURIComponent(categoria)}`;
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (data.success && data.productos) {
      productosCache = data.productos;
      renderProductosGrid(productosCache);
    } else {
      throw new Error(data.error || 'No se pudieron obtener los productos');
    }
  } catch (error) {
    console.error('Error al cargar productos:', error);
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem;">
        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: var(--warning); margin-bottom: 1rem;"></i>
        <h4 style="font-family: 'Outfit', sans-serif;">Error al conectar con la tienda</h4>
        <p style="color: var(--text-muted); font-size: 0.9rem; max-width: 400px; margin: 0.5rem auto 1.5rem;">Intenta recargar la página o verifica tu conexión a internet.</p>
        <button class="btn btn-secondary btn-sm" onclick="loadProductos()">Reintentar</button>
      </div>
    `;
  }
}

/**
 * Renderiza la lista de productos en la grilla de la página
 * @param {Array} lista 
 */
function renderProductosGrid(lista) {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('productsCount');

  if (!grid) return;

  if (countEl) {
    countEl.textContent = `${lista.length} producto${lista.length !== 1 ? 's' : ''} disponible${lista.length !== 1 ? 's' : ''}`;
  }

  if (lista.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: white; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <i class="fas fa-search" style="font-size: 3rem; color: var(--primary-200); margin-bottom: 1rem;"></i>
        <h3 style="font-family: 'Outfit', sans-serif; margin-bottom: 0.5rem;">No encontramos productos</h3>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Prueba buscando con otro término o seleccionando otra categoría.</p>
        <button class="btn btn-primary btn-sm" onclick="resetFilters()">Limpiar Filtros</button>
      </div>
    `;
    return;
  }

  let html = '';
  lista.forEach(p => {
    // Escape simple para strings
    const jsonProduct = JSON.stringify(p).replace(/"/g, '&quot;');
    const stockBadge = p.stock > 0
      ? `<span class="product-stock"><i class="fas fa-check-circle"></i> Disponible (${p.stock})</span>`
      : `<span class="product-stock" style="color: var(--danger);"><i class="fas fa-times-circle"></i> Agotado</span>`;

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
              ${stockBadge}
            </div>
            <button class="btn btn-primary btn-sm" onclick='cartManager.addToCart(${jsonProduct})' ${p.stock <= 0 ? 'disabled' : ''}>
              <i class="fas fa-cart-plus"></i> Añadir
            </button>
          </div>
        </div>
      </div>
    `;
  });

  grid.innerHTML = html;
}

/**
 * Convierte el slug de categoría a un nombre legible
 */
function formatCategoryName(slug) {
  const map = {
    'detergentes': 'Detergente',
    'desinfectantes': 'Desinfectante',
    'jabones': 'Jabón',
    'cocina': 'Cocina',
    'bano': 'Baño',
    'pisos': 'Pisos',
    'accesorios': 'Accesorio'
  };
  return map[slug] || slug;
}

/**
 * Filtra por categoría al hacer clic en un pill de filtro
 */
function filterByCategory(slug, buttonElement) {
  currentCategory = slug;

  // Actualizar clase activa en los botones de filtro
  document.querySelectorAll('.filter-pill, .category-card').forEach(btn => {
    btn.classList.remove('active');
  });

  if (buttonElement) {
    buttonElement.classList.add('active');
  }

  loadProductos(currentCategory, currentSearch);
}

/**
 * Manejador del campo de búsqueda en vivo con debounce
 */
let searchTimeout;
function handleSearchInput(event) {
  clearTimeout(searchTimeout);
  currentSearch = event.target.value.trim();

  searchTimeout = setTimeout(() => {
    loadProductos(currentCategory, currentSearch);
  }, 300);
}

/**
 * Resetea los filtros de búsqueda y categoría
 */
function resetFilters() {
  currentCategory = 'todos';
  currentSearch = '';

  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';

  document.querySelectorAll('.filter-pill').forEach(pill => {
    if (pill.dataset.category === 'todos') {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });

  loadProductos('todos', '');
}
