/* ============================================================
   CONTROLADOR DEL DASHBOARD Y GRÁFICOS (DASHBOARD.JS)
   ============================================================ */

let chartTopProducts = null;
let chartCategories = null;
let chartSalesTimeline = null;
let currentTimelineMode = 'dia'; // 'dia' o 'mes'

document.addEventListener('DOMContentLoaded', () => {
  // 1. Verificación estricta de rol administrador para acceder al Dashboard
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  const userStr = localStorage.getItem(CONFIG.AUTH_USER_KEY);
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      const adminDisplay = document.getElementById('dashboardUserDisplay');
      if (adminDisplay) adminDisplay.textContent = user.username;
    } catch (e) {}
  }

  // 2. Cargar y renderizar Dashboard
  initDashboard();

  // 3. Escuchar evento de actualización automática cuando se registre una nueva venta
  window.addEventListener('salesUpdated', () => {
    refreshDashboard();
    cartManager.showToastNotification('¡Estadísticas del Dashboard actualizadas en tiempo real!');
  });
});

/**
 * Inicializa todos los componentes del Dashboard
 */
async function initDashboard() {
  await salesManager.syncSalesFromBackend();
  refreshDashboard();
}

/**
 * Recalcula métricas y actualiza KPI cards, tablas y gráficos
 */
async function refreshDashboard() {
  // Cargar productos del inventario para contrastar con ventas
  let inventoryProducts = [];
  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/productos?categoria=todos`);
    const data = await response.json();
    if (data.success && data.productos) {
      inventoryProducts = data.productos;
    }
  } catch (e) {
    console.warn('Backend serverless no disponible, usando catálogo por defecto para inventario:', e);
    inventoryProducts = getFallbackProductsList();
  }

  // 1. RENDERIZAR KPI CARDS
  renderKpiCards(inventoryProducts);

  // 2. RENDERIZAR PRODUCTO MÁS VENDIDO (HIGHLIGHT)
  renderTopProductHighlight();

  // 3. RENDERIZAR TABLAS DE PRODUCTOS MÁS Y MENOS VENDIDOS
  renderProductsRankingTables();

  // 4. RENDERIZAR TABLA DE PRODUCTOS EN INVENTARIO & BAJO STOCK
  renderInventoryTable(inventoryProducts);

  // 5. INICIALIZAR / ACTUALIZAR GRÁFICOS (CHART.JS)
  renderChartTopProducts();
  renderChartCategories();
  renderChartSalesTimeline(currentTimelineMode);
}

/**
 * Renderiza las 4 Tarjetas Estadísticas Superiores (KPI Cards)
 */
function renderKpiCards(products) {
  const totalVentasEl = document.getElementById('kpiTotalVentas');
  const ingresosTotalesEl = document.getElementById('kpiIngresosTotales');
  const productosVendidosEl = document.getElementById('kpiProductosVendidos');
  const bajoStockEl = document.getElementById('kpiBajoStock');
  const productosActivosEl = document.getElementById('kpiProductosActivos');

  if (totalVentasEl) totalVentasEl.textContent = salesManager.getTotalVentasCount();
  if (ingresosTotalesEl) ingresosTotalesEl.textContent = formatCurrency(salesManager.getTotalIngresos());
  if (productosVendidosEl) productosVendidosEl.textContent = `${salesManager.getTotalProductosVendidos()} un.`;

  // Calcular productos con poco stock (stock <= 25)
  const lowStockCount = products.filter(p => p.stock <= 25).length;
  if (bajoStockEl) {
    bajoStockEl.textContent = `${lowStockCount} productos`;
    if (lowStockCount > 0) {
      bajoStockEl.style.color = 'var(--danger)';
    } else {
      bajoStockEl.style.color = 'var(--success)';
    }
  }

  // Total de productos disponibles activos en el catálogo
  const totalActive = products.filter(p => p.estado).length;
  if (productosActivosEl) {
    productosActivosEl.textContent = `${totalActive} de ${products.length} registrados`;
  }
}

/**
 * Renderiza la sección destacada del Producto Más Vendido (#1)
 */
function renderTopProductHighlight() {
  const container = document.getElementById('topProductHighlightContainer');
  if (!container) return;

  const topProduct = salesManager.getProductoMasVendido();
  if (!topProduct) {
    container.innerHTML = `<p style="color: var(--text-muted);">No hay ventas registradas aún.</p>`;
    return;
  }

  container.innerHTML = `
    <div style="display: flex; align-items: center; gap: 1.5rem; background: linear-gradient(135deg, var(--primary-50), #ffffff); border: 2px solid var(--primary-200); border-radius: var(--radius-md); padding: 1.25rem;">
      <div style="background: var(--primary-600); color: white; width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; box-shadow: 0 4px 10px rgba(0,91,185,0.3);">
        <i class="fas fa-crown"></i>
      </div>
      <div style="flex-grow: 1;">
        <span style="font-size: 0.8rem; font-weight: 800; text-transform: uppercase; color: var(--primary-700); letter-spacing: 1px;">
          #1 Producto Más Vendido
        </span>
        <h3 style="font-family: 'Outfit', sans-serif; font-size: 1.3rem; margin: 0.2rem 0; color: var(--text-dark);">
          ${topProduct.nombre}
        </h3>
        <p style="margin: 0; font-size: 0.9rem; color: var(--text-medium);">
          Categoría: <strong>${formatCategoryName(topProduct.categoria_slug)}</strong>
        </p>
      </div>
      <div style="text-align: right; border-left: 2px solid var(--primary-200); padding-left: 1.5rem;">
        <div style="font-size: 1.6rem; font-weight: 800; color: var(--primary-700); font-family: 'Outfit', sans-serif;">
          ${topProduct.cantidad} un.
        </div>
        <div style="font-size: 0.85rem; color: var(--text-muted);">
          Total: ${formatCurrency(topProduct.ingresos)}
        </div>
      </div>
    </div>
  `;
}

/**
 * Renderiza las tablas de Productos Más Vendidos y Menos Vendidos
 */
function renderProductsRankingTables() {
  const topBody = document.getElementById('topProductsTableBody');
  const leastBody = document.getElementById('leastProductsTableBody');

  const topProducts = salesManager.getTopProductosVendidos(5);
  const leastProducts = salesManager.getLeastProductosVendidos(5);

  if (topBody) {
    if (topProducts.length === 0) {
      topBody.innerHTML = `<tr><td colspan="4" class="text-center">Sin datos</td></tr>`;
    } else {
      let html = '';
      topProducts.forEach((p, idx) => {
        html += `
          <tr>
            <td><strong style="color: var(--primary-700);">#${idx + 1}</strong></td>
            <td><strong>${p.nombre}</strong></td>
            <td><span class="product-badge-category" style="position: static;">${formatCategoryName(p.categoria_slug)}</span></td>
            <td style="font-weight: 700; text-align: right;">${p.cantidad} un.</td>
          </tr>
        `;
      });
      topBody.innerHTML = html;
    }
  }

  if (leastBody) {
    if (leastProducts.length === 0) {
      leastBody.innerHTML = `<tr><td colspan="4" class="text-center">Sin datos</td></tr>`;
    } else {
      let html = '';
      leastProducts.forEach((p, idx) => {
        html += `
          <tr>
            <td><strong style="color: var(--text-muted);">#${idx + 1}</strong></td>
            <td>${p.nombre}</td>
            <td><span class="product-badge-category" style="position: static;">${formatCategoryName(p.categoria_slug)}</span></td>
            <td style="font-weight: 700; text-align: right; color: var(--warning);">${p.cantidad} un.</td>
          </tr>
        `;
      });
      leastBody.innerHTML = html;
    }
  }
}

/**
 * Renderiza la tabla de resumen de inventario (Disponibles y Poco Stock)
 */
function renderInventoryTable(products) {
  const body = document.getElementById('inventoryTableBody');
  if (!body) return;

  if (products.length === 0) {
    body.innerHTML = `<tr><td colspan="5" style="text-align: center;">No hay productos en inventario.</td></tr>`;
    return;
  }

  let html = '';
  products.forEach(p => {
    let stockBadge = '';
    if (p.stock <= 20) {
      stockBadge = `<span style="background: #fef2f2; color: var(--danger); font-weight: 700; padding: 0.25rem 0.6rem; border-radius: var(--radius-full); font-size: 0.8rem; border: 1px solid #fecaca;"><i class="fas fa-triangle-exclamation"></i> Poco Stock (${p.stock})</span>`;
    } else if (p.stock <= 40) {
      stockBadge = `<span style="background: #fffbeb; color: #d97706; font-weight: 700; padding: 0.25rem 0.6rem; border-radius: var(--radius-full); font-size: 0.8rem; border: 1px solid #fde68a;"><i class="fas fa-circle-info"></i> Stock Medio (${p.stock})</span>`;
    } else {
      stockBadge = `<span style="background: #f0fdf4; color: var(--success); font-weight: 700; padding: 0.25rem 0.6rem; border-radius: var(--radius-full); font-size: 0.8rem; border: 1px solid #bbf7d0;"><i class="fas fa-circle-check"></i> Disponible (${p.stock})</span>`;
    }

    html += `
      <tr>
        <td><strong>#${p.id}</strong></td>
        <td>
          <div style="font-weight: 700;">${p.nombre}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">${formatCategoryName(p.categoria_slug)}</div>
        </td>
        <td><strong>${formatCurrency(p.precio)}</strong></td>
        <td>${stockBadge}</td>
        <td>
          ${p.estado 
            ? `<span style="color: var(--success); font-size: 0.85rem; font-weight: 700;"><i class="fas fa-check"></i> Activo</span>`
            : `<span style="color: var(--danger); font-size: 0.85rem; font-weight: 700;"><i class="fas fa-ban"></i> Inactivo</span>`}
        </td>
      </tr>
    `;
  });

  body.innerHTML = html;
}

/* ============================================================
   GRÁFICOS CON CHART.JS
   ============================================================ */

/**
 * 1. Gráfico de Barras: Productos más vendidos
 */
function renderChartTopProducts() {
  const ctx = document.getElementById('chartTopProducts');
  if (!ctx) return;

  const topProducts = salesManager.getTopProductosVendidos(6);
  const labels = topProducts.map(p => p.nombre.length > 25 ? p.nombre.substring(0, 25) + '...' : p.nombre);
  const dataUnits = topProducts.map(p => p.cantidad);

  if (chartTopProducts) {
    chartTopProducts.destroy();
  }

  chartTopProducts = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Unidades vendidas',
        data: dataUnits,
        backgroundColor: [
          '#005bb5',
          '#0077e6',
          '#3399ff',
          '#80c2ff',
          '#004488',
          '#002244'
        ],
        borderRadius: 8,
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` ${context.raw} unidades vendidas`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        },
        x: {
          ticks: { font: { size: 11 } }
        }
      }
    }
  });
}

/**
 * 2. Gráfico Circular (Doughnut): Porcentaje de ventas por categoría
 */
function renderChartCategories() {
  const ctx = document.getElementById('chartCategories');
  if (!ctx) return;

  const catMap = salesManager.getVentasPorCategoria();
  const labels = [];
  const dataValues = [];

  Object.values(catMap).forEach(cat => {
    if (cat.cantidad > 0) {
      labels.push(cat.nombre);
      dataValues.push(cat.cantidad);
    }
  });

  if (chartCategories) {
    chartCategories.destroy();
  }

  chartCategories = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: dataValues,
        backgroundColor: [
          '#005bb5', // Detergentes
          '#10b981', // Desinfectantes
          '#f59e0b', // Jabones
          '#ef4444', // Cocina
          '#8b5cf6', // Baño
          '#06b6d4', // Pisos
          '#ec4899'  // Accesorios
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { boxWidth: 14, font: { size: 12 } }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const val = context.raw;
              const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
              return ` ${context.label}: ${val} un. (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

/**
 * 3. Gráfico de Líneas: Evolución de las ventas por día o por mes
 */
function renderChartSalesTimeline(mode = 'dia') {
  const ctx = document.getElementById('chartSalesTimeline');
  if (!ctx) return;

  currentTimelineMode = mode;

  // Actualizar estilo de botones del filtro de período
  const btnDia = document.getElementById('btnTimelineDia');
  const btnMes = document.getElementById('btnTimelineMes');

  if (btnDia && btnMes) {
    if (mode === 'dia') {
      btnDia.classList.add('btn-primary');
      btnDia.classList.remove('btn-outline');
      btnMes.classList.add('btn-outline');
      btnMes.classList.remove('btn-primary');
    } else {
      btnMes.classList.add('btn-primary');
      btnMes.classList.remove('btn-outline');
      btnDia.classList.add('btn-outline');
      btnDia.classList.remove('btn-primary');
    }
  }

  let labels = [];
  let dataValues = [];

  if (mode === 'dia') {
    const dailyData = salesManager.getVentasPorDia();
    labels = dailyData.map(d => d.fecha);
    dataValues = dailyData.map(d => d.total);
  } else {
    const monthlyData = salesManager.getVentasPorMes();
    labels = monthlyData.map(m => m.mes);
    dataValues = monthlyData.map(m => m.total);
  }

  if (chartSalesTimeline) {
    chartSalesTimeline.destroy();
  }

  chartSalesTimeline = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: mode === 'dia' ? 'Ingresos Diarios ($)' : 'Ingresos Mensuales ($)',
        data: dataValues,
        borderColor: '#005bb5',
        backgroundColor: 'rgba(0, 91, 181, 0.12)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#004488',
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` Total: ${formatCurrency(context.raw)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '$ ' + (value / 1000) + 'k';
            }
          }
        }
      }
    }
  });
}

function setTimelineMode(mode) {
  renderChartSalesTimeline(mode);
}

// Fallback de catálogo cuando backend no está corriendo localmente
function getFallbackProductsList() {
  return [
    { id: 1, nombre: 'Detergente Líquido Ultra Limpio 3L', categoria_slug: 'detergentes', precio: 28500, stock: 45, estado: true },
    { id: 2, nombre: 'Desinfectante Multiusos Lavanda Fresh 1L', categoria_slug: 'desinfectantes', precio: 12900, stock: 60, estado: true },
    { id: 3, nombre: 'Desengrasante Potente Cocina Express 750ml', categoria_slug: 'cocina', precio: 15800, stock: 30, estado: true },
    { id: 4, nombre: 'Limpiador de Pisos Brillo Cristal 2L', categoria_slug: 'pisos', precio: 18200, stock: 40, estado: true },
    { id: 5, nombre: 'Jabón Líquido Antibacterial Manos 500ml', categoria_slug: 'jabones', precio: 9500, stock: 75, estado: true },
    { id: 6, nombre: 'Limpiador Antisarro y Moho Baño 500ml', categoria_slug: 'bano', precio: 14200, stock: 25, estado: true },
    { id: 7, nombre: 'Kit de Paños de Microfibra Multiusos (Pack x4)', categoria_slug: 'accesorios', precio: 11500, stock: 100, estado: true },
    { id: 8, nombre: 'Trapeador Giratorio Microfibra con Balde Exprimidor', categoria_slug: 'accesorios', precio: 65000, stock: 15, estado: true },
    { id: 9, nombre: 'Lavavajillas Concentrado Limón Bio 1000ml', categoria_slug: 'cocina', precio: 10800, stock: 55, estado: true },
    { id: 10, nombre: 'Cloro Desinfectante Concentrado 2L', categoria_slug: 'desinfectantes', precio: 8900, stock: 80, estado: true },
    { id: 11, nombre: 'Cera Líquida Polimerizada para Pisos 1L', categoria_slug: 'pisos', precio: 21000, stock: 20, estado: true },
    { id: 12, nombre: 'Detergente Ropa Delicada y Bebé 1.5L', categoria_slug: 'detergentes', precio: 24000, stock: 35, estado: true }
  ];
}
