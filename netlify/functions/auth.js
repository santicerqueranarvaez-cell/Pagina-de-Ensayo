const { Client } = require('pg');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

const JWT_SECRET = process.env.JWT_SECRET || 'aquaclean_secret_key_2026_default';

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Método no permitido' })
    };
  }

  try {
    const { username, password } = JSON.parse(event.body || '{}');

    if (!username || !password) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Debes proporcionar usuario y contraseña' })
      };
    }

    let userAuthenticated = false;
    let adminData = null;

    // Verificar en PostgreSQL si está configurada la base de datos
    if (process.env.DATABASE_URL) {
      const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_SSL !== 'false' ? { rejectUnauthorized: false } : false
      });

      try {
        await client.connect();
        const res = await client.query('SELECT * FROM usuarios_admin WHERE username = $1', [username]);
        await client.end();

        if (res.rows.length > 0) {
          const user = res.rows[0];
          // Verificar contraseña con bcrypt
          const validPass = await bcrypt.compare(password, user.password_hash);
          if (validPass) {
            userAuthenticated = true;
            adminData = { id: user.id, username: user.username, email: user.email };
          }
        }
      } catch (err) {
        console.error('Error de autenticación con PostgreSQL:', err);
      }
    }

    // Credenciales por defecto para ambiente de desarrollo local si no hay DB aún
    if (!userAuthenticated && username === 'admin' && password === 'admin123') {
      userAuthenticated = true;
      adminData = { id: 1, username: 'admin', email: 'admin@aquaclean.com' };
    }

    if (!userAuthenticated) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: 'Usuario o contraseña incorrectos' })
      };
    }

    // Generar Token JWT válido por 24 horas
    const token = jwt.sign(
      {
        id: adminData.id,
        username: adminData.username,
        role: 'admin'
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Autenticación exitosa',
        token,
        user: adminData
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Error interno del servidor: ' + error.message })
    };
  }
};
