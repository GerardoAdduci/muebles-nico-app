# 🛋️ Muebles Nico - Plataforma E-commerce

Una plataforma e-commerce completa y responsiva para venta de muebles con panel administrativo, carrito de compras propio y estadísticas detalladas.

## ✨ Características

### Para Usuarios
- ✅ Catálogo de productos responsivo
- ✅ Búsqueda y filtrado de productos
- ✅ Carrito de compras propio (sin comisiones)
- ✅ Historial de compras y órdenes
- ✅ Autenticación segura (JWT)
- ✅ Panel de usuario con estadísticas de compras

### Para Administradores
- ✅ Panel administrativo completo
- ✅ Crear, editar y eliminar productos
- ✅ Gestión de stock
- ✅ Gestión de órdenes y pedidos
- ✅ Dashboard con estadísticas en gráficos
- ✅ Reporte de ingresos por mes
- ✅ Top productos más vendidos
- ✅ Análisis de órdenes por estado

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 19, Next.js 15, TypeScript
- **Backend**: Next.js API Routes
- **Base de Datos**: SQLite con Prisma ORM
- **Autenticación**: JWT (JSON Web Tokens) + bcryptjs
- **Gráficos**: Recharts (integrado, listo para usar)
- **Estilos**: CSS moderno y responsivo
- **Hosting**: Preparado para Vercel

## 📦 Instalación y Setup

### Requisitos Previos
- Node.js 18+ instalado
- npm, yarn o pnpm

### Pasos de Instalación

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPO>
cd muebles-nico-app

# 2. Instalar dependencias
npm install

# 3. Configurar base de datos (Prisma)
npx prisma migrate dev --name init

# 4. Iniciar servidor de desarrollo
npm run dev
```

La app estará disponible en: **http://localhost:3000**

## 🚀 Primeros Pasos

### 1. Crear un Administrador

Primero, necesitas crear una cuenta de admin. Ejecuta este script en el directorio del proyecto:

```bash
npx ts-node scripts/create-admin.ts
```

O crear manualmente accediendo a `/api/auth/register` con role "admin".

### 2. Agregar Productos

- Inicia sesión con la cuenta admin
- Ve a `/admin/productos`
- Haz clic en "+ Nuevo Producto"
- Completa los datos y guarda

### 3. Ver Dashboard

- En `/admin` verás:
  - Total de órdenes
  - Ingresos totales
  - Número de productos y clientes
  - Órdenes por estado
  - Top 5 productos vendidos

## 📁 Estructura del Proyecto

```
muebles-nico-app/
├── src/
│   ├── app/                    # Páginas y rutas
│   │   ├── api/               # Endpoints API
│   │   │   ├── auth/          # Login/Register
│   │   │   ├── products/      # CRUD productos
│   │   │   ├── cart/          # Carrito
│   │   │   ├── orders/        # Órdenes/Compras
│   │   │   └── admin/         # Admin stats
│   │   ├── admin/             # Panel admin
│   │   ├── login/             # Login/Register
│   │   ├── carrito/           # Carrito
│   │   ├── mis-compras/       # Historial
│   │   └── productos/         # Catálogo
│   ├── components/            # Componentes React
│   ├── hooks/                 # Custom hooks (useAuth, etc)
│   ├── lib/                   # Utilidades (prisma, auth, etc)
│   └── styles/                # CSS global
├── prisma/
│   ├── schema.prisma          # Esquema de BD
│   └── dev.db                 # BD SQLite
├── .env.local                 # Variables de entorno
├── package.json
├── tsconfig.json
└── next.config.js
```

## 🗄️ Modelos de Base de Datos

### User
- id, email, password, name, role, image
- Relaciones: orders, cart

### Product
- id, name, description, price, stock, images, category
- Relaciones: orderItems, cartItems

### CartItem
- id, userId, productId, quantity
- Relaciones: user, product

### Order
- id, userId, status, totalAmount, createdAt
- Relaciones: user, items

### OrderItem
- id, orderId, productId, quantity, price
- Relaciones: order, product

## 🔑 Variables de Entorno

Copia `.env.local` y configura:

```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# JWT
JWT_SECRET="tu_secreto_super_seguro_cambiar_en_produccion"

# Next Auth
NEXTAUTH_SECRET="nextauth_secreto_cambiar_en_produccion"
NEXTAUTH_URL="http://localhost:3000"

# API
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

## 📊 Rutas API Disponibles

### Autenticación
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login

### Productos
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear (admin)
- `GET /api/products/[id]` - Obtener producto
- `PUT /api/products/[id]` - Actualizar (admin)
- `DELETE /api/products/[id]` - Eliminar (admin)

### Carrito
- `GET /api/cart` - Obtener carrito
- `POST /api/cart` - Agregar al carrito
- `PUT /api/cart/[id]` - Actualizar cantidad
- `DELETE /api/cart/[id]` - Eliminar del carrito

### Órdenes
- `POST /api/orders` - Crear orden
- `GET /api/orders` - Obtener órdenes del usuario

### Admin
- `GET /api/admin/stats` - Estadísticas

## 🎨 Diseño Responsivo

La app es completamente responsiva:
- Móvil: 320px+
- Tablet: 768px+
- Desktop: 1200px+

## 📝 Scripts Disponibles

```bash
npm run dev       # Iniciar en desarrollo
npm run build     # Compilar para producción
npm start         # Iniciar en producción
npm run lint      # Ejecutar linter
```

## 🔐 Seguridad

- Contraseñas hasheadas con bcryptjs
- Autenticación con JWT
- Headers de seguridad configurados
- Validación de inputs en frontend y backend

## 🚀 Deployment

### En Vercel

```bash
# 1. Push a GitHub
git push origin main

# 2. Conecta en https://vercel.com
# 3. Configura variables de entorno en Vercel
# 4. Deploy automático

# Recuerda cambiar DATABASE_URL a una BD en la nube
# (ej: MongoDB, PostgreSQL en el cloud)
```

## 📋 Próximas Mejoras

- [ ] Integración de pasarela de pagos (Stripe, MercadoPago)
- [ ] Carga de imágenes con Cloudinary
- [ ] Búsqueda y filtrado avanzado
- [ ] Reseñas y calificaciones de productos
- [ ] Notificaciones por email
- [ ] Historial de navegación
- [ ] Wishlist/Favoritos
- [ ] Descuentos y cupones
- [ ] Análisis de comportamiento de usuarios
- [ ] Multi-idioma (i18n)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.

## 💬 Soporte

Para soporte, abre un issue en GitHub o contacta al equipo.

---

**Desarrollado con ❤️ para Muebles Nico**
