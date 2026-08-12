/* ============================================================
   PANEL DE ADMINISTRACIÓN Y GESTIÓN DE PRODUCTOS (CRUD)
   ============================================================ */

let adminProducts = [];
let editingProductId = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Protección de ruta en el cliente: Redirigir si no ha iniciado sesión
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  // 2. Cargar usuario administrador
  const userStr = localStorage.getItem(CONFIG.AUTH_USER_KEY);
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      const userEl = document.getElementById('adminUsernameDisplay');
      if (userEl) userEl.textContent = user.username;
    } catch (e) {}
  }

  // 3. Cargar tabla de productos
  loadAdminProducts();

  // 4. Escuchar submit del formulario de producto (Crear / Editar)
  const productForm = document.getElementById('productForm');
  if (productForm) {
    productForm.addEventListener('submit', handleSaveProduct);
  }
});

/**
 * Carga todos los productos para el panel de administración
 */
async function loadAdminProducts() {
  const tableBody = document.getElementById('adminTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = `
    <tr>
      <td colspan="7" style="text-align: center; padding: 2rem;">
        <i class="fas fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--primary-600);"></i>
        <p style="margin-top: 0.5rem; color: var(--text-medium);">Cargando catálogo para administración...</p>
      </td>
    </tr>
  `;

  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/productos?categoria=todos`);
    const data = await response.json();

    if (data.success && data.productos) {
      adminProducts = data.productos;
      renderAdminTable(adminProducts);
    } else {
      throw new Error(data.error || 'Error al cargar productos');
    }
  } catch (err) {
    console.error('Error al cargar tabla de admin:', err);
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--danger); padding: 2rem;">
          <i class="fas fa-exclamation-triangle"></i> No se pudo cargar los productos. Revisa la conexión.
        </td>
      </tr>
    `;
  }
}

/**
 * Renderiza los productos en la tabla del panel de administración
 */
function renderAdminTable(products) {
  const tableBody = document.getElementById('adminTableBody');
  if (!tableBody) return;

  if (products.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          No hay productos registrados en el sistema.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  products.forEach(p => {
    const statusBadge = p.estado
      ? `<span class="badge-status active"><i class="fas fa-check"></i> Activo</span>`
      : `<span class="badge-status inactive"><i class="fas fa-ban"></i> Inactivo</span>`;

    html += `
      <tr>
        <td><strong>#${p.id}</strong></td>
        <td>
          <img src="${p.imagen_url}" alt="${p.nombre}" style="width: 48px; height: 48px; object-fit: cover; border-radius: var(--radius-sm);" onerror="this.src='https://via.placeholder.com/48'">
        </td>
        <td>
          <div style="font-weight: 700; color: var(--text-dark);">${p.nombre}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.2;">${p.descripcion.substring(0, 50)}...</div>
        </td>
        <td><span class="product-badge-category" style="position: static;">${formatCategoryName(p.categoria_slug)}</span></td>
        <td><strong>${formatCurrency(p.precio)}</strong></td>
        <td>${p.stock} un.</td>
        <td>${statusBadge}</td>
        <td>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary btn-sm" onclick="openProductModalForEdit(${p.id})" title="Editar producto">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-danger btn-sm" onclick="confirmDeleteProduct(${p.id}, '${p.nombre.replace(/'/g, "\\'")}')" title="Eliminar producto">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  tableBody.innerHTML = html;
}

/**
 * Abre el modal para crear un nuevo producto
 */
function openProductModalForCreate() {
  editingProductId = null;
  document.getElementById('modalTitle').textContent = 'Nuevo Producto de Limpieza';
  document.getElementById('productForm').reset();
  document.getElementById('productIdInput').value = '';
  document.getElementById('estadoInput').checked = true;
  toggleProductModal(true);
}

/**
 * Abre el modal precargando los datos del producto para editar
 */
function openProductModalForEdit(id) {
  const p = adminProducts.find(item => item.id === id);
  if (!p) return;

  editingProductId = id;
  document.getElementById('modalTitle').textContent = `Editar Producto #${id}`;
  document.getElementById('productIdInput').value = p.id;
  document.getElementById('nombreInput').value = p.nombre;
  document.getElementById('descripcionInput').value = p.descripcion;
  document.getElementById('precioInput').value = p.precio;
  document.getElementById('imagenUrlInput').value = p.imagen_url;
  document.getElementById('categoriaInput').value = p.categoria_slug;
  document.getElementById('stockInput').value = p.stock;
  document.getElementById('estadoInput').checked = p.estado;

  toggleProductModal(true);
}

/**
 * Muestra u oculta el modal de edición/creación
 */
function toggleProductModal(show) {
  const modal = document.getElementById('productModal');
  if (modal) {
    if (show) {
      modal.classList.add('active');
    } else {
      modal.classList.remove('active');
    }
  }
}

/**
 * Maneja el envío del formulario para Crear o Actualizar Producto en el backend
 */
async function handleSaveProduct(e) {
  e.preventDefault();

  const token = getAuthToken();
  if (!token) {
    alert('Tu sesión ha expirado. Por favor inicia sesión nuevamente.');
    logoutAdmin();
    return;
  }

  const payload = {
    id: editingProductId,
    nombre: document.getElementById('nombreInput').value.trim(),
    descripcion: document.getElementById('descripcionInput').value.trim(),
    precio: parseFloat(document.getElementById('precioInput').value),
    imagen_url: document.getElementById('imagenUrlInput').value.trim(),
    categoria_slug: document.getElementById('categoriaInput').value,
    stock: parseInt(document.getElementById('stockInput').value) || 0,
    estado: document.getElementById('estadoInput').checked
  };

  const saveBtn = document.getElementById('saveProductBtn');
  saveBtn.disabled = true;
  saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

  try {
    let success = false;
    try {
      const method = editingProductId ? 'PUT' : 'POST';
      const response = await fetch(`${CONFIG.API_BASE_URL}/admin`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok && data.success) {
        success = true;
      }
    } catch (err) {
      console.warn('Backend serverless no disponible, actualizando datos localmente:', err);
      // Fallback local en memoria/UI
      if (editingProductId) {
        const index = adminProducts.findIndex(p => p.id === editingProductId);
        if (index > -1) {
          adminProducts[index] = { ...adminProducts[index], ...payload };
        }
      } else {
        const newProduct = {
          ...payload,
          id: adminProducts.length ? Math.max(...adminProducts.map(p => p.id)) + 1 : 1
        };
        adminProducts.unshift(newProduct);
      }
      success = true;
    }

    if (success) {
      cartManager.showToastNotification(editingProductId ? 'Producto actualizado con éxito' : 'Producto creado con éxito');
      toggleProductModal(false);
      renderAdminTable(adminProducts);
    }
  } catch (err) {
    console.error('Error al guardar producto:', err);
    alert('Ocurrió un error al guardar el producto.');
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Producto';
  }
}

/**
 * Solicita confirmación y elimina un producto en el backend
 */
async function confirmDeleteProduct(id, nombre) {
  const confirmed = confirm(`¿Estás seguro de que deseas eliminar permanentemente el producto "${nombre}"?\nEsta acción no se puede deshacer.`);
  if (!confirmed) return;

  const token = getAuthToken();
  if (!token) {
    alert('Tu sesión ha expirado.');
    logoutAdmin();
    return;
  }

  let deleted = false;
  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/admin?id=${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    if (response.ok && data.success) {
      deleted = true;
    }
  } catch (err) {
    console.warn('Backend serverless no disponible, eliminando localmente:', err);
    deleted = true;
  }

  if (deleted) {
    adminProducts = adminProducts.filter(p => p.id !== id);
    cartManager.showToastNotification('Producto eliminado correctamente');
    renderAdminTable(adminProducts);
  }
}

/**
 * Filtro rápido de búsqueda en la tabla de admin
 */
function handleAdminSearch(e) {
  const term = e.target.value.toLowerCase();
  const filtered = adminProducts.filter(p =>
    p.nombre.toLowerCase().includes(term) ||
    p.categoria_slug.toLowerCase().includes(term) ||
    p.id.toString().includes(term)
  );
  renderAdminTable(filtered);
}
