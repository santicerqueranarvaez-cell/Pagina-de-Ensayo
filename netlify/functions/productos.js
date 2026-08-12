const { Client } = require('pg');

// Seed de respaldo en caso de que la base de datos no esté conectada aún
const MOCK_PRODUCTOS = [
  {
    id: 1,
    nombre: 'Detergente Líquido Ultra Limpio 3L',
    descripcion: 'Fórmula concentrada que remueve manchas difíciles desde la primera lavada manteniendo los colores vivos.',
    precio: 28500.00,
    imagen_url: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'detergentes',
    stock: 45,
    estado: true
  },
  {
    id: 2,
    nombre: 'Desinfectante Multiusos Lavanda Fresh 1L',
    descripcion: 'Elimina el 99.9% de gérmenes y bacterias dejando un aroma fresco y duradero en todo el hogar.',
    precio: 12900.00,
    imagen_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'desinfectantes',
    stock: 60,
    estado: true
  },
  {
    id: 3,
    nombre: 'Desengrasante Potente Cocina Express 750ml',
    descripcion: 'Disuelve la grasa pegada en estufas, campanas y superficies de cocina en segundos sin maltratar tus manos.',
    precio: 15800.00,
    imagen_url: 'https://images.unsplash.com/photo-1585421514738-01798e44863b?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'cocina',
    stock: 30,
    estado: true
  },
  {
    id: 4,
    nombre: 'Limpiador de Pisos Brillo Cristal 2L',
    descripcion: 'Protege y da brillo espejo a pisos de cerámica, porcelanato y laminados sin dejar residuos pegajosos.',
    precio: 18200.00,
    imagen_url: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'pisos',
    stock: 40,
    estado: true
  },
  {
    id: 5,
    nombre: 'Jabón Líquido Antibacterial Manos 500ml',
    descripcion: 'Enriquecido con aloe vera y glicerina para humectar las manos mientras elimina bacterias eficientemente.',
    precio: 9500.00,
    imagen_url: 'https://images.unsplash.com/photo-1608248597260-2495b4e782e4?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'jabones',
    stock: 75,
    estado: true
  },
  {
    id: 6,
    nombre: 'Limpiador Antisarro y Moho Baño 500ml',
    descripcion: 'Remueve instantáneamente las manchas de sarro, jabón acumulado y moho en azulejos, grifería e inodoros.',
    precio: 14200.00,
    imagen_url: 'https://images.unsplash.com/photo-1584472282996-ace925d52719?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'bano',
    stock: 25,
    estado: true
  },
  {
    id: 7,
    nombre: 'Kit de Paños de Microfibra Multiusos (Pack x4)',
    descripcion: 'Ultra absorbentes, no dejan pelusa ni rayan las superficies delicadas. Ideales para cristales y espejos.',
    precio: 11500.00,
    imagen_url: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'accesorios',
    stock: 100,
    estado: true
  },
  {
    id: 8,
    nombre: 'Trapeador Giratorio Microfibra con Balde Exprimidor',
    descripcion: 'Sistema ergonómico con escurridor centrífugo de acero inoxidable. Ahorra tiempo y esfuerzo al limpiar.',
    precio: 65000.00,
    imagen_url: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'accesorios',
    stock: 15,
    estado: true
  },
  {
    id: 9,
    nombre: 'Lavavajillas Concentrado Limón Bio 1000ml',
    descripcion: 'Alto poder cortagrasa con espuma activa de fácil enjuague. Biodegradable y suave con la piel.',
    precio: 10800.00,
    imagen_url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'cocina',
    stock: 55,
    estado: true
  },
  {
    id: 10,
    nombre: 'Cloro Desinfectante Concentrado 2L',
    descripcion: 'Blanquea, desinfecta y elimina olores difíciles en baños, cocinas y pisos de alto tránsito.',
    precio: 8900.00,
    imagen_url: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'desinfectantes',
    stock: 80,
    estado: true
  },
  {
    id: 11,
    nombre: 'Cera Líquida Polimerizada para Pisos 1L',
    descripcion: 'Crea una película protectora antideslizante que previene rayones y mantiene el brillo por semanas.',
    precio: 21000.00,
    imagen_url: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'pisos',
    stock: 20,
    estado: true
  },
  {
    id: 12,
    nombre: 'Detergente Ropa Delicada y Bebé 1.5L',
    descripcion: 'Hipoalergénico, sin colorantes ni parabenos. Ideal para pieles sensibles y prendas finas.',
    precio: 24000.00,
    imagen_url: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=600&q=80',
    categoria_slug: 'detergentes',
    stock: 35,
    estado: true
  }
];

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Método no permitido' })
    };
  }

  const { categoria, search, id } = event.queryStringParameters || {};

  // Si existe conexión a PostgreSQL configurada en las variables de entorno
  if (process.env.DATABASE_URL) {
    const client = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_SSL !== 'false' ? { rejectUnauthorized: false } : false
    });

    try {
      await client.connect();

      let query = 'SELECT * FROM productos WHERE estado = TRUE';
      const queryParams = [];

      if (id) {
        queryParams.push(id);
        query += ` AND id = $${queryParams.length}`;
      }

      if (categoria && categoria !== 'todos') {
        queryParams.push(categoria);
        query += ` AND categoria_slug = $${queryParams.length}`;
      }

      if (search) {
        queryParams.push(`%${search}%`);
        query += ` AND (LOWER(nombre) LIKE LOWER($${queryParams.length}) OR LOWER(descripcion) LIKE LOWER($${queryParams.length}))`;
      }

      query += ' ORDER BY id DESC';

      const res = await client.query(query, queryParams);
      await client.end();

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, productos: res.rows })
      };
    } catch (err) {
      console.error('Error al consultar PostgreSQL:', err);
      // Caer de forma segura al seed mock si falla la conexión a BD
    }
  }

  // Filtrado local sobre el mock de respaldo
  let productos = [...MOCK_PRODUCTOS].filter(p => p.estado);

  if (id) {
    productos = productos.filter(p => p.id === parseInt(id));
  }

  if (categoria && categoria !== 'todos') {
    productos = productos.filter(p => p.categoria_slug === categoria);
  }

  if (search) {
    const term = search.toLowerCase();
    productos = productos.filter(p =>
      p.nombre.toLowerCase().includes(term) ||
      p.descripcion.toLowerCase().includes(term)
    );
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      success: true,
      productos,
      source: 'mock'
    })
  };
};
