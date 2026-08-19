const { Client } = require('pg');

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Content-Type': 'application/json'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const { httpMethod } = event;

  if (process.env.DATABASE_URL) {
    const client = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_SSL !== 'false' ? { rejectUnauthorized: false } : false
    });

    try {
      await client.connect();

      if (httpMethod === 'GET') {
        const queryVentas = `
          SELECT v.id, v.cliente_nombre, v.cliente_telefono, v.total, v.fecha_venta,
                 JSON_AGG(
                   JSON_BUILD_OBJECT(
                     'producto_id', dv.producto_id,
                     'cantidad', dv.cantidad,
                     'precio_unitario', dv.precio_unitario,
                     'subtotal', dv.subtotal,
                     'nombre', p.nombre,
                     'categoria_slug', p.categoria_slug
                   )
                 ) as items
          FROM ventas v
          LEFT JOIN detalle_ventas dv ON v.id = dv.venta_id
          LEFT JOIN productos p ON dv.producto_id = p.id
          GROUP BY v.id
          ORDER BY v.fecha_venta DESC;
        `;
        const res = await client.query(queryVentas);
        await client.end();

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ success: true, ventas: res.rows })
        };
      }

      if (httpMethod === 'POST') {
        const body = event.body ? JSON.parse(event.body) : {};
        const { cliente_nombre, cliente_telefono, total, items } = body;

        if (!items || items.length === 0) {
          await client.end();
          return { statusCode: 400, headers, body: JSON.stringify({ error: 'No se enviaron items en la venta' }) };
        }

        await client.query('BEGIN');

        const insertVenta = `
          INSERT INTO ventas (cliente_nombre, cliente_telefono, total)
          VALUES ($1, $2, $3)
          RETURNING id, fecha_venta;
        `;
        const ventaRes = await client.query(insertVenta, [cliente_nombre || 'Cliente General', cliente_telefono || '', parseFloat(total) || 0]);
        const ventaId = ventaRes.rows[0].id;

        for (const item of items) {
          const insertDetalle = `
            INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
            VALUES ($1, $2, $3, $4, $5);
          `;
          await client.query(insertDetalle, [
            ventaId,
            item.id,
            item.cantidad,
            item.precio,
            item.precio * item.cantidad
          ]);

          // Actualizar stock del producto si aplica
          const updateStock = `UPDATE productos SET stock = GREATEST(0, stock - $1) WHERE id = $2;`;
          await client.query(updateStock, [item.cantidad, item.id]);
        }

        await client.query('COMMIT');
        await client.end();

        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({ success: true, message: 'Venta registrada con éxito', ventaId })
        };
      }
    } catch (err) {
      console.error('Error en netlify/functions/ventas.js:', err);
      return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
    }
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ success: true, source: 'local_storage_fallback' })
  };
};
