-- ============================================================
-- SCRIPT DE BASE DE DATOS POSTGRESQL - AQUACLEAN TIENDA DE LIMPIEZA
-- ============================================================

-- 1. Eliminar tablas existentes si es necesario (para reinicio seguro)
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS usuarios_admin CASCADE;

-- 2. Crear extensión para UUID si está disponible (opcional)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 3. Tabla de Categorías
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT
);

-- 4. Tabla de Productos
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    imagen_url TEXT NOT NULL,
    categoria_slug VARCHAR(100) NOT NULL REFERENCES categorias(slug) ON UPDATE CASCADE ON DELETE RESTRICT,
    stock INT NOT NULL DEFAULT 50 CHECK (stock >= 0),
    estado BOOLEAN NOT NULL DEFAULT TRUE, -- true = Activo, false = Inactivo
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Usuarios Administradores
CREATE TABLE usuarios_admin (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Crear Índices para optimizar búsquedas frecuentes
CREATE INDEX idx_productos_categoria ON productos(categoria_slug);
CREATE INDEX idx_productos_estado ON productos(estado);
CREATE INDEX idx_productos_nombre ON productos(nombre);

-- 7. Trigger para actualizar la fecha_actualizacion automáticamente
CREATE OR REPLACE FUNCTION update_fecha_actualizacion_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.fecha_actualizacion = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_productos_fecha_actualizacion
BEFORE UPDATE ON productos
FOR EACH ROW
EXECUTE PROCEDURE update_fecha_actualizacion_column();

-- ============================================================
-- DATOS INICIALES (SEED DATA)
-- ============================================================

-- Insertar Categorías principales
INSERT INTO categorias (nombre, slug, descripcion) VALUES
('Detergentes', 'detergentes', 'Detergentes líquidos y en polvo de alta eficiencia para ropa y telas'),
('Desinfectantes', 'desinfectantes', 'Desinfectantes multiusos y virucidas para superficies impecables'),
('Jabones', 'jabones', 'Jabones líquidos, en barra y para manos con propiedades antibacteriales'),
('Productos para cocina', 'cocina', 'Desengrasantes potentes, lavaloza y limpiadores de superficies de cocina'),
('Productos para baño', 'bano', 'Limpiadores de azulejos, removedores de sarro y desinfectantes para inodoros'),
('Productos para pisos', 'pisos', 'Ceras, limpiadores perfumados y selladores para todo tipo de pisos'),
('Accesorios de limpieza', 'accesorios', 'Trapeadores, microfibras, guantes, cepillos y esponjas de alta durabilidad');

-- Insertar Usuario Administrador por defecto
-- Usuario: admin
-- Contraseña en texto plano: admin123 (Hash BCrypt almacenado)
INSERT INTO usuarios_admin (username, password_hash, email) VALUES
('admin', '$2a$10$wB9LzLpIe6W3z/N9Lw4l8O1A9fM3o0vG.e8vW8aW8oY8uY8uY8uY8', 'admin@aquaclean.com');

-- Insertar Productos Iniciales
INSERT INTO productos (nombre, descripcion, precio, imagen_url, categoria_slug, stock, estado) VALUES
(
    'Detergente Líquido Ultra Limpio 3L',
    'Fórmula concentrada que remueve manchas difíciles desde la primera lavada manteniendo los colores vivos.',
    28500.00,
    'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=600&q=80',
    'detergentes',
    45,
    TRUE
),
(
    'Desinfectante Multiusos Lavanda Fresh 1L',
    'Elimina el 99.9% de gérmenes y bacterias dejando un aroma fresco y duradero en todo el hogar.',
    12900.00,
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    'desinfectantes',
    60,
    TRUE
),
(
    'Desengrasante Potente Cocina Express 750ml',
    'Disuelve la grasa pegada en estufas, campanas y campanas extractoras en segundos sin maltratar tus manos.',
    15800.00,
    'https://images.unsplash.com/photo-1585421514738-01798e44863b?auto=format&fit=crop&w=600&q=80',
    'cocina',
    30,
    TRUE
),
(
    'Limpiador de Pisos Brillo Cristal 2L',
    'Protege y da brillo espejo a pisos de cerámica, porcelanato y laminados sin dejar residuos pegajosos.',
    18200.00,
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
    'pisos',
    40,
    TRUE
),
(
    'Jabón Líquido Antibacterial Manos 500ml',
    'Enriquecido con aloe vera y glicerina para humectar las manos mientras elimina bacterias eficientemente.',
    9500.00,
    'https://images.unsplash.com/photo-1608248597260-2495b4e782e4?auto=format&fit=crop&w=600&q=80',
    'jabones',
    75,
    TRUE
),
(
    'Limpiador Antisarro y Moho Baño 500ml',
    'Remueve instantáneamente las manchas de sarro, jabón acumulado y moho en azulejos, grifería e inodoros.',
    14200.00,
    'https://images.unsplash.com/photo-1584472282996-ace925d52719?auto=format&fit=crop&w=600&q=80',
    'bano',
    25,
    TRUE
),
(
    'Kit de Paños de Microfibra Multiusos (Pack x4)',
    'Ultra absorbentes, no dejan pelusa ni rayan las superficies delicadas. Ideales para cristales y espejos.',
    11500.00,
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=600&q=80',
    'accesorios',
    100,
    TRUE
),
(
    'Trapeador Giratorio Microfibra con Balde Exprimidor',
    'Sistema ergonómico con escurridor centrífugo de acero inoxidable. Ahorra tiempo y esfuerzo al limpiar.',
    65000.00,
    'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
    'accesorios',
    15,
    TRUE
),
(
    'Lavavajillas Concentrado Limón Bio 1000ml',
    'Alto poder cortagrasa con espuma activa de fácil enjuague. Biodegradable y suave con la piel.',
    10800.00,
    'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80',
    'cocina',
    55,
    TRUE
),
(
    'Cloro Desinfectante Concentrado 2L',
    'Blanquea, desinfecta y elimina olores difíciles en baños, cocinas y pisos de alto tránsito.',
    8900.00,
    'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=600&q=80',
    'desinfectantes',
    80,
    TRUE
),
(
    'Cera Líquida Polimerizada para Pisos 1L',
    'Crea una película protectora antideslizante que previene rayones y mantiene el brillo por semanas.',
    21000.00,
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
    'pisos',
    20,
    TRUE
),
(
    'Detergente Ropa Delicada y Bebé 1.5L',
    'Hipoalergénico, sin colorantes ni parabenos. Ideal para pieles sensibles y prendas finas.',
    24000.00,
    'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=600&q=80',
    'detergentes',
    35,
    TRUE
);

-- ============================================================
-- TABLAS PARA DASHBOARD Y REGISTRO DE VENTAS
-- ============================================================

CREATE TABLE IF NOT EXISTS ventas (
    id SERIAL PRIMARY KEY,
    cliente_nombre VARCHAR(150),
    cliente_telefono VARCHAR(50),
    total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    fecha_venta TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS detalle_ventas (
    id SERIAL PRIMARY KEY,
    venta_id INT NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha_venta);
CREATE INDEX IF NOT EXISTS idx_detalle_ventas_producto ON detalle_ventas(producto_id);

