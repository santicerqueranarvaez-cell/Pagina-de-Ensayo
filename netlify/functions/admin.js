const { Client } = require('pg');
const jwt = require('jsonwebtoken');

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Content-Type': 'application/json'
};

const JWT_SECRET = process.env.JWT_SECRET || 'aquaclean_secret_key_2026_default';

// Función auxiliar para verificar la validez del token JWT
function verifyAuthToken(event) {
  const authHeader = event.headers.authorization || event.headers.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.role === 'admin') {
      return decoded;
    }
  } catch (err) {
    return null;
  }
  return null;
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // 1. Verificación de Seguridad Backend
  const adminUser = verifyAuthToken(event);
  if (!adminUser) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: 'Acceso no autorizado. Se requiere token de administrador válido.' })
    };
  }

  const { httpMethod } = event;
  const body = event.body ? JSON.parse(event.body) : {};

  // 2. Operaciones con PostgreSQL o simulación de administración
  if (process.env.DATABASE_URL) {
    const client = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_SSL !== 'false' ? { rejectUnauthorized: false } : false
    });

    try {
      await client.connect();

      if (httpMethod === 'POST') {
        // Crear Producto
        const { nombre, descripcion, precio, imagen_url, categoria_slug, stock, estado } = body;

        if (!nombre || !descripcion || !precio || !imagen_url || !categoria_slug) {
          await client.end();
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Faltan campos obligatorios' })
          };
        }

        const query = `
          INSERT INTO productos (nombre, descripcion, precio, imagen_url, categoria_slug, stock, estado)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING *;
        `;
        const values = [
          nombre,
          descripcion,
          parseFloat(precio),
          imagen_url,
          categoria_slug,
          parseInt(stock) || 50,
          estado !== undefined ? estado : true
        ];

        const res = await client.query(query, values);
        await client.end();

        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({ success: true, message: 'Producto creado exitosamente', producto: res.rows[0] })
        };
      }

      if (httpMethod === 'PUT') {
        // Editar / Actualizar Producto
        const { id, nombre, descripcion, precio, imagen_url, categoria_slug, stock, estado } = body;

        if (!id) {
          await client.end();
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Se requiere el ID del producto a actualizar' })
          };
        }

        const query = `
          UPDATE productos
          SET nombre = $1, descripcion = $2, precio = $3, imagen_url = $4,
              categoria_slug = $5, stock = $6, estado = $7, fecha_actualizacion = NOW()
          WHERE id = $8
          RETURNING *;
        `;
        const values = [
          nombre,
          descripcion,
          parseFloat(precio),
          imagen_url,
          categoria_slug,
          parseInt(stock),
          estado,
          id
        ];

        const res = await client.query(query, values);
        await client.end();

        if (res.rows.length === 0) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Producto no encontrado' })
          };
        }

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ success: true, message: 'Producto actualizado exitosamente', producto: res.rows[0] })
        };
      }

      if (httpMethod === 'DELETE') {
        // Eliminar Producto
        const { id } = event.queryStringParameters || body;

        if (!id) {
          await client.end();
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Se requiere el ID del producto a eliminar' })
          };
        }

        const query = 'DELETE FROM productos WHERE id = $1 RETURNING *;';
        const res = await client.query(query, [id]);
        await client.end();

        if (res.rows.length === 0) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Producto no encontrado' })
          };
        }

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ success: true, message: 'Producto eliminado exitosamente' })
        };
      }
    } catch (err) {
      console.error('Error en operación de Admin PostgreSQL:', err);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Error en la base de datos: ' + err.message })
      };
    }
  }

  // Respuesta de simulación para desarrollo cuando no hay BD conectada
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      success: true,
      message: `Operación ${httpMethod} realizada con éxito (Modo simulación sin base de datos activa)`,
      producto: body
    })
  };
};
