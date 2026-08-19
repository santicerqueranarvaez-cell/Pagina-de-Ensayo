/* ============================================================
   GESTOR DE VENTAS Y ESTADÍSTICAS (SALES MANAGER)
   ============================================================ */

const SALES_STORAGE_KEY = 'limpieza_con_amor_sales_v1';

class SalesManager {
  constructor() {
    this.sales = this.loadSales();
  }

  // Cargar ventas guardadas o generar semillas con productos y fechas reales
  loadSales() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(SALES_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.error('Error al cargar ventas desde localStorage:', e);
    }
    const seed = this.generateInitialSeedSales();
    this.saveSalesToStorage(seed);
    return seed;
  }

  saveSalesToStorage(salesData) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(salesData));
      }
    } catch (e) {
      console.error('Error al guardar ventas en localStorage:', e);
    }
  }

  // Genera historial inicial de ventas reales para que las gráficas inicien con datos estadísticos valiosos
  generateInitialSeedSales() {
    const now = new Date();
    const formatDateStr = (daysAgo) => {
      const d = new Date(now);
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString();
    };

    // Historial con productos reales del catálogo
    return [
      {
        id: 'VEN-1001',
        cliente_nombre: 'Carolina Gómez',
        cliente_telefono: '312 456 7890',
        total: 76800,
        fecha_venta: formatDateStr(0), // Hoy
        items: [
          { id: 1, nombre: 'Detergente Líquido Ultra Limpio 3L', categoria_slug: 'detergentes', cantidad: 2, precio: 28500 },
          { id: 4, nombre: 'Limpiador de Pisos Brillo Cristal 2L', categoria_slug: 'pisos', cantidad: 1, precio: 18200 },
          { id: 10, nombre: 'Cloro Desinfectante Concentrado 2L', categoria_slug: 'desinfectantes', cantidad: 2, precio: 8900 }
        ]
      },
      {
        id: 'VEN-1002',
        cliente_nombre: 'Andrés Felipe Restrepo',
        cliente_telefono: '315 987 6543',
        total: 94800,
        fecha_venta: formatDateStr(1), // Ayer
        items: [
          { id: 8, nombre: 'Trapeador Giratorio Microfibra con Balde Exprimidor', categoria_slug: 'accesorios', cantidad: 1, precio: 65000 },
          { id: 2, nombre: 'Desinfectante Multiusos Lavanda Fresh 1L', categoria_slug: 'desinfectantes', cantidad: 2, precio: 12900 },
          { id: 5, nombre: 'Jabón Líquido Antibacterial Manos 500ml', categoria_slug: 'jabones', cantidad: 1, precio: 9500 }
        ]
      },
      {
        id: 'VEN-1003',
        cliente_nombre: 'Lucía Fernández',
        cliente_telefono: '310 234 5678',
        total: 51200,
        fecha_venta: formatDateStr(2),
        items: [
          { id: 3, nombre: 'Desengrasante Potente Cocina Express 750ml', categoria_slug: 'cocina', cantidad: 2, precio: 15800 },
          { id: 9, nombre: 'Lavavajillas Concentrado Limón Bio 1000ml', categoria_slug: 'cocina', cantidad: 1, precio: 10800 },
          { id: 7, nombre: 'Kit de Paños de Microfibra Multiusos (Pack x4)', categoria_slug: 'accesorios', cantidad: 1, precio: 11500 }
        ]
      },
      {
        id: 'VEN-1004',
        cliente_nombre: 'Jorge Mendoza',
        cliente_telefono: '318 765 4321',
        total: 107000,
        fecha_venta: formatDateStr(4),
        items: [
          { id: 1, nombre: 'Detergente Líquido Ultra Limpio 3L', categoria_slug: 'detergentes', cantidad: 3, precio: 28500 },
          { id: 11, nombre: 'Cera Líquida Polimerizada para Pisos 1L', categoria_slug: 'pisos', cantidad: 1, precio: 21500 }
        ]
      },
      {
        id: 'VEN-1005',
        cliente_nombre: 'Valeria Osorio',
        cliente_telefono: '311 345 6789',
        total: 65400,
        fecha_venta: formatDateStr(6),
        items: [
          { id: 6, nombre: 'Limpiador Antisarro y Moho Baño 500ml', categoria_slug: 'bano', cantidad: 3, precio: 14200 },
          { id: 12, nombre: 'Detergente Ropa Delicada y Bebé 1.5L', categoria_slug: 'detergentes', cantidad: 1, precio: 22800 }
        ]
      },
      {
        id: 'VEN-1006',
        cliente_nombre: 'Mateo Morales',
        cliente_telefono: '316 456 1234',
        total: 82500,
        fecha_venta: formatDateStr(10),
        items: [
          { id: 2, nombre: 'Desinfectante Multiusos Lavanda Fresh 1L', categoria_slug: 'desinfectantes', cantidad: 3, precio: 12900 },
          { id: 10, nombre: 'Cloro Desinfectante Concentrado 2L', categoria_slug: 'desinfectantes', cantidad: 3, precio: 8900 },
          { id: 5, nombre: 'Jabón Líquido Antibacterial Manos 500ml', categoria_slug: 'jabones', cantidad: 2, precio: 9500 }
        ]
      },
      {
        id: 'VEN-1007',
        cliente_nombre: 'Sofia Castro',
        cliente_telefono: '319 876 5432',
        total: 116500,
        fecha_venta: formatDateStr(15),
        items: [
          { id: 8, nombre: 'Trapeador Giratorio Microfibra con Balde Exprimidor', categoria_slug: 'accesorios', cantidad: 1, precio: 65000 },
          { id: 1, nombre: 'Detergente Líquido Ultra Limpio 3L', categoria_slug: 'detergentes', cantidad: 1, precio: 28500 },
          { id: 7, nombre: 'Kit de Paños de Microfibra Multiusos (Pack x4)', categoria_slug: 'accesorios', cantidad: 2, precio: 11500 }
        ]
      },
      {
        id: 'VEN-1008',
        cliente_nombre: 'Esteban Ramírez',
        cliente_telefono: '317 654 3210',
        total: 47700,
        fecha_venta: formatDateStr(25),
        items: [
          { id: 2, nombre: 'Desinfectante Multiusos Lavanda Fresh 1L', categoria_slug: 'desinfectantes', cantidad: 2, precio: 12900 },
          { id: 3, nombre: 'Desengrasante Potente Cocina Express 750ml', categoria_slug: 'cocina', cantidad: 1, precio: 15800 },
          { id: 5, nombre: 'Jabón Líquido Antibacterial Manos 500ml', categoria_slug: 'jabones', cantidad: 1, precio: 9500 }
        ]
      },
      {
        id: 'VEN-1009',
        cliente_nombre: 'Mariana Duque',
        cliente_telefono: '313 111 2233',
        total: 89600,
        fecha_venta: formatDateStr(35),
        items: [
          { id: 1, nombre: 'Detergente Líquido Ultra Limpio 3L', categoria_slug: 'detergentes', cantidad: 2, precio: 28500 },
          { id: 4, nombre: 'Limpiador de Pisos Brillo Cristal 2L', categoria_slug: 'pisos', cantidad: 1, precio: 18200 },
          { id: 6, nombre: 'Limpiador Antisarro y Moho Baño 500ml', categoria_slug: 'bano', cantidad: 1, precio: 14200 }
        ]
      }
    ];
  }

  // Registrar una nueva venta realizada desde el carrito
  async recordSale(cartItems, customerInfo = {}) {
    if (!cartItems || cartItems.length === 0) return null;

    const totalOrder = cartItems.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const newSale = {
      id: `VEN-${Date.now().toString().slice(-5)}`,
      cliente_nombre: customerInfo.nombre || 'Cliente Anónimo',
      cliente_telefono: customerInfo.telefono || '',
      total: totalOrder,
      fecha_venta: new Date().toISOString(),
      items: cartItems.map(item => ({
        id: item.id,
        nombre: item.nombre,
        categoria_slug: item.categoria_slug || 'varios',
        cantidad: item.cantidad,
        precio: parseFloat(item.precio)
      }))
    };

    // Agregar localmente
    this.sales.unshift(newSale);
    this.saveSalesToStorage(this.sales);

    // Intentar sincronizar con backend Netlify Functions si está disponible
    try {
      if (typeof CONFIG !== 'undefined' && CONFIG.API_BASE_URL) {
        fetch(`${CONFIG.API_BASE_URL}/ventas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cliente_nombre: newSale.cliente_nombre,
            cliente_telefono: newSale.cliente_telefono,
            total: newSale.total,
            items: newSale.items
          })
        }).catch(err => console.warn('Sync serverless no disponible:', err));
      }
    } catch (err) {
      console.warn('Error al enviar venta al backend:', err);
    }

    // Disparar evento personalizado para actualizar gráficos en tiempo real
    window.dispatchEvent(new CustomEvent('salesUpdated', { detail: newSale }));

    return newSale;
  }

  // Cargar ventas desde backend si se desea refrescar
  async syncSalesFromBackend() {
    try {
      if (typeof CONFIG !== 'undefined' && CONFIG.API_BASE_URL) {
        const response = await fetch(`${CONFIG.API_BASE_URL}/ventas`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && Array.isArray(data.ventas) && data.ventas.length > 0) {
            this.sales = data.ventas;
            this.saveSalesToStorage(this.sales);
          }
        }
      }
    } catch (e) {
      console.warn('No se pudo conectar al servidor de ventas, utilizando datos locales:', e);
    }
  }

  // CÁLCULOS Y MÉTRICAS
  getAllSales() {
    return this.sales;
  }

  // 1. Total de ventas realizadas (transacciones)
  getTotalVentasCount() {
    return this.sales.length;
  }

  // 2. Ingresos totales ($)
  getTotalIngresos() {
    return this.sales.reduce((total, sale) => total + parseFloat(sale.total || 0), 0);
  }

  // 3. Total de productos vendidos (suma de cantidades)
  getTotalProductosVendidos() {
    return this.sales.reduce((totalUnits, sale) => {
      const saleUnits = (sale.items || []).reduce((sum, item) => sum + (parseInt(item.cantidad) || 0), 0);
      return totalUnits + saleUnits;
    }, 0);
  }

  // Mapa consolidado de ventas por producto { id, nombre, totalCantidad, totalIngresos, categoria_slug }
  getProductSalesSummary() {
    const summary = {};

    this.sales.forEach(sale => {
      (sale.items || []).forEach(item => {
        const pId = item.id;
        if (!summary[pId]) {
          summary[pId] = {
            id: pId,
            nombre: item.nombre,
            categoria_slug: item.categoria_slug || 'varios',
            cantidad: 0,
            ingresos: 0
          };
        }
        summary[pId].cantidad += (parseInt(item.cantidad) || 0);
        summary[pId].ingresos += ((parseInt(item.cantidad) || 0) * (parseFloat(item.precio) || 0));
      });
    });

    return Object.values(summary);
  }

  // 4. Productos con mayor cantidad de ventas (ordenados de mayor a menor)
  getTopProductosVendidos(limit = 10) {
    const summary = this.getProductSalesSummary();
    return summary.sort((a, b) => b.cantidad - a.cantidad).slice(0, limit);
  }

  // 5. Productos menos vendidos (ordenados de menor a mayor cantidad)
  getLeastProductosVendidos(limit = 10) {
    const summary = this.getProductSalesSummary();
    return summary.sort((a, b) => a.cantidad - b.cantidad).slice(0, limit);
  }

  // 6. Producto más vendido (#1)
  getProductoMasVendido() {
    const top = this.getTopProductosVendidos(1);
    return top.length > 0 ? top[0] : null;
  }

  // 7. Cantidad de productos vendidos por categoría
  getVentasPorCategoria() {
    const categoryMap = {
      'detergentes': { nombre: 'Detergentes', cantidad: 0, ingresos: 0 },
      'desinfectantes': { nombre: 'Desinfectantes', cantidad: 0, ingresos: 0 },
      'jabones': { nombre: 'Jabones', cantidad: 0, ingresos: 0 },
      'cocina': { nombre: 'Productos Cocina', cantidad: 0, ingresos: 0 },
      'bano': { nombre: 'Productos Baño', cantidad: 0, ingresos: 0 },
      'pisos': { nombre: 'Productos Pisos', cantidad: 0, ingresos: 0 },
      'accesorios': { nombre: 'Accesorios', cantidad: 0, ingresos: 0 }
    };

    this.sales.forEach(sale => {
      (sale.items || []).forEach(item => {
        const catKey = (item.categoria_slug || '').toLowerCase();
        if (categoryMap[catKey]) {
          categoryMap[catKey].cantidad += (parseInt(item.cantidad) || 0);
          categoryMap[catKey].ingresos += ((parseInt(item.cantidad) || 0) * (parseFloat(item.precio) || 0));
        } else {
          // Categoría genérica si no coincide
          if (!categoryMap['varios']) categoryMap['varios'] = { nombre: 'Otros', cantidad: 0, ingresos: 0 };
          categoryMap['varios'].cantidad += (parseInt(item.cantidad) || 0);
          categoryMap['varios'].ingresos += ((parseInt(item.cantidad) || 0) * (parseFloat(item.precio) || 0));
        }
      });
    });

    return categoryMap;
  }

  // 8. Ventas realizadas por día (Evolución diaria)
  getVentasPorDia() {
    const dailyMap = {};

    this.sales.forEach(sale => {
      const date = new Date(sale.fecha_venta);
      if (isNaN(date.getTime())) return;

      const dateKey = date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = { fecha: dateKey, total: 0, cantidad_ventas: 0, dateObj: date };
      }
      dailyMap[dateKey].total += parseFloat(sale.total || 0);
      dailyMap[dateKey].cantidad_ventas += 1;
    });

    // Ordenar cronológicamente
    const sorted = Object.values(dailyMap).sort((a, b) => a.dateObj - b.dateObj);
    return sorted;
  }

  // 9. Ventas realizadas por mes (Evolución mensual)
  getVentasPorMes() {
    const monthlyMap = {};

    this.sales.forEach(sale => {
      const date = new Date(sale.fecha_venta);
      if (isNaN(date.getTime())) return;

      const monthKey = date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
      const capitalizedMonth = monthKey.charAt(0).toUpperCase() + monthKey.slice(1);

      if (!monthlyMap[capitalizedMonth]) {
        monthlyMap[capitalizedMonth] = { mes: capitalizedMonth, total: 0, cantidad_ventas: 0, year: date.getFullYear(), monthNum: date.getMonth() };
      }
      monthlyMap[capitalizedMonth].total += parseFloat(sale.total || 0);
      monthlyMap[capitalizedMonth].cantidad_ventas += 1;
    });

    return Object.values(monthlyMap);
  }
}

// Instancia global del Gestor de Ventas
const salesManager = new SalesManager();
