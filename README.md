# 🧼 AquaClean - Tienda Web de Productos de Limpieza

AquaClean es una aplicación web completa, moderna y 100% responsive para la venta de productos de limpieza (detergentes, desinfectantes, jabones, desengrasantes, limpiadores de pisos y accesorios).

El sistema permite que los clientes exploren el catálogo, filtren por categorías, busquen productos en tiempo real, modifiquen su carrito de compras en `localStorage` y **finalicen su compra automáticamente redirigiendo a WhatsApp** con un mensaje perfectamente formateado para confirmar el pedido con el administrador. **No requiere pasarelas de pago en línea ni tarjetas de crédito.**

Además, cuenta con un **Panel de Administración** donde únicamente los usuarios autenticados pueden crear, editar, cambiar precios o eliminar productos del catálogo.

---

## 📁 Estructura del Proyecto

```text
tienda-limpieza/
│
├── index.html                 # Página principal (Hero, categorías, destacados, nosotros, footer)
├── productos.html             # Catálogo completo con búsqueda en vivo y filtros por categoría
├── carrito.html               # Vista detallada del carrito con formulario de envío y botón WhatsApp
├── login.html                 # Portal de inicio de sesión seguro para el Administrador
├── admin.html                 # Panel de administración (CRUD de productos con modal)
│
├── css/
│   └── styles.css             # Sistema de diseño responsive, tipografías, animaciones y glassmorphism
│
├── js/
│   ├── config.js              # Configuración central (Número de WhatsApp del admin, URLs de API)
│   ├── whatsapp.js            # Formateador de pedidos y generador de enlaces wa.me
│   ├── carrito.js             # Motor del carrito en localStorage, cálculos y notificaciones toast
│   ├── productos.js           # Carga de productos desde la API backend y renderizado de tarjetas
│   ├── login.js               # Autenticación del administrador y token JWT
│   ├── admin.js               # Control del panel de administración (Crear, Editar, Eliminar productos)
│   └── app.js                 # Inicialización de la UI, menú hamburguesa y drawers
│
├── netlify/
│   └── functions/
│       ├── productos.js       # API Serverless GET para consultar productos (PostgreSQL / Fallback)
│       ├── auth.js            # API Serverless POST para autenticar login de admin (JWT)
│       └── admin.js           # API Serverless protegida (POST, PUT, DELETE) con verificación JWT
│
├── database/
│   └── schema.sql             # Script SQL DDL con tablas, índices, triggers y productos iniciales
│
├── netlify.toml               # Configuración de rutas y redirecciones para Netlify
├── package.json               # Dependencias de backend (pg, jsonwebtoken, bcryptjs)
└── README.md                  # Manual completo de configuración y despliegue
```

---

## 📲 7. Cómo Cambiar el Número de WhatsApp del Administrador

Para cambiar el número de teléfono donde el administrador recibe los pedidos de los clientes:

1. Abre el archivo **`js/config.js`** en un editor de texto o IDE.
2. Localiza la propiedad `ADMIN_WHATSAPP_NUMBER`:
   ```javascript
   const CONFIG = {
     // Modifica este número con el código de país (sin el signo + ni espacios)
     // Ejemplo para Colombia (+57): '573001234567'
     // Ejemplo para México (+52): '5215512345678'
     ADMIN_WHATSAPP_NUMBER: '573001234567',
     ...
   };
   ```
3. Guarda el archivo. Todos los enlaces de checkout en WhatsApp se actualizarán automáticamente.

---

## 🗄️ 1 y 2. Instrucciones para Conectar PostgreSQL

El proyecto incluye el script DDL en **`database/schema.sql`**.

### Requisitos de PostgreSQL
Puedes usar cualquier proveedor de PostgreSQL en la nube como:
- **Supabase** (Gratuito y recomendado)
- **Neon.tech** (Gratuito y recomendado)
- **Render PostgreSQL**
- **ElephantSQL / Aiven**
- O una instancia local de PostgreSQL.

### Pasos para Ejecutar el Script SQL:
1. Crea una nueva base de datos llamada `aquaclean_db` (o el nombre de tu preferencia).
2. Abre la consola SQL o herramienta cliente (pgAdmin, DBeaver, psql, o el editor SQL del proveedor en la nube).
3. Ejecuta todo el contenido del archivo **`database/schema.sql`**.
4. El script creará las tablas:
   - `categorias`
   - `productos`
   - `usuarios_admin`
5. También insertará 12 productos iniciales de alta calidad y el usuario administrador por defecto:
   - **Usuario por defecto:** `admin`
   - **Contraseña por defecto:** `admin123`

---

## 🔐 4. Variables de Entorno Necesarias

En tu entorno local (creando un archivo `.env` en la raíz) o en el panel de Netlify, debes definir las siguientes variables de entorno:

| Variable | Descripción | Ejemplo de Valor |
| :--- | :--- | :--- |
| `DATABASE_URL` | Cadena de conexión URI a tu PostgreSQL | `postgres://usuario:password@ep-cool-site.us-east-2.aws.neon.tech/aquaclean_db?sslmode=require` |
| `JWT_SECRET` | Clave secreta para firmar tokens de admin | `tu_clave_secreta_super_segura_2026_aquaclean` |
| `DATABASE_SSL` | Activa o desactiva SSL en PostgreSQL | `true` |

> 💡 **Modo de Respaldo sin BD (Dev Mode):** Si no has configurado `DATABASE_URL` aún, las Netlify Functions utilizarán un conjunto de datos en memoria (mock seed) para que puedas probar toda la tienda inmediatamente sin errores.

---

## 💻 5. Instrucciones para Ejecutar el Proyecto Localmente

### Opción A: Probar la interfaz cliente de forma directa
Como la tienda utiliza HTML, CSS y JavaScript Vanilla puro, puedes abrir **`index.html`** directamente en tu navegador o usar la extensión **Live Server** de VSCode.

### Opción B: Ejecutar completo con Netlify CLI (Recomendado)
Para probar las Serverless Functions de Netlify y la conexión a PostgreSQL localmente:

1. Abre la terminal en la carpeta del proyecto y ejecuta:
   ```bash
   npm install
   ```
2. Instala la CLI de Netlify si no la tienes:
   ```bash
   npm install -g netlify-cli
   ```
3. Ejecuta el servidor local de desarrollo:
   ```bash
   netlify dev
   ```
4. Abre tu navegador en `http://localhost:8888`.

---

## ☁️ 3 y 6. Instrucciones para Desplegar en Netlify

1. Sube el código de tu proyecto a un repositorio de **GitHub**, **GitLab** o **Bitbucket**.
2. Inicia sesión en [Netlify.com](https://www.netlify.com/).
3. Haz clic en **"Add new site"** → **"Import an existing project"**.
4. Selecciona tu repositorio git.
5. Configura la construcción:
   - **Build command:** (Dejar vacío o `npm install`)
   - **Publish directory:** `.`
   - **Functions directory:** `netlify/functions`
6. Ve a **Site configuration** → **Environment variables** y añade tus variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
7. Haz clic en **"Deploy Site"**.

¡Tu tienda virtual de productos de limpieza estará en línea en un par de minutos!

---

## 🔒 Características de Seguridad

1. **Permisos Reales en Backend:** Las operaciones de creación (POST), modificación (PUT) y eliminación (DELETE) en la base de datos están protegidas en `netlify/functions/admin.js` requiriendo un encabezado `Authorization: Bearer <token_jwt>`.
2. **Sin Exposición de Credenciales:** La contraseña del administrador se almacena encriptada con **BCrypt** y la conexión a PostgreSQL se maneja únicamente en el servidor serverless (nunca en el navegador).

---

## 🎨 Créditos y Tecnologías
- **Frontend:** HTML5, CSS3 Vanilla, JavaScript ES6+
- **Backend:** Netlify Functions (Node.js Serverless)
- **Base de Datos:** PostgreSQL
- **Iconos:** FontAwesome 6
- **Tipografías:** Outfit & Plus Jakarta Sans (Google Fonts)
