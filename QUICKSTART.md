# 🚀 GUÍA RÁPIDA - MUEBLES NICO

## 🎯 Tu E-Commerce ya está listo

La plataforma completa ha sido instalada y configurada. Aquí está todo lo que necesitas saber.

---

## 📱 Acceder a la App

**URL:** http://localhost:3001

Si el puerto 3000 está ocupado, Next.js cambia automáticamente a 3001.

---

## 🔑 Credenciales de Prueba

### Administrador
- **Email:** admin@muebles-nico.com
- **Contraseña:** admin123

### Usuario Regular
- **Email:** usuario@ejemplo.com
- **Contraseña:** usuario123

---

## 🗂️ Rutas Principales

| Ruta | Descripción |
|------|------------|
| `/` | Página de inicio con catálogo de productos |
| `/productos` | Catálogo completo de muebles |
| `/carrito` | Carrito de compras |
| `/mis-compras` | Historial de órdenes del usuario |
| `/login` | Iniciar sesión / Registrarse |
| `/admin` | Panel administrativo (solo admin) |
| `/admin/productos` | Gestionar productos (solo admin) |

---

## 📊 Panel Administrativo

### 1. Acceder al Dashboard
1. Inicia sesión como **admin@muebles-nico.com / admin123**
2. Ve a http://localhost:3001/admin

### 2. Ver Estadísticas
- **Total de Órdenes:** Número total de compras
- **Ingresos Totales:** Dinero generado
- **Productos:** Cantidad de artículos en catálogo
- **Clientes:** Usuarios registrados
- **Órdenes por Estado:** Pendientes vs Completadas
- **Top 5 Productos:** Más vendidos

### 3. Gestionar Productos
1. Haz clic en "Gestionar Productos" o ve a `/admin/productos`
2. Opción **"+ Nuevo Producto"** para crear
3. Rellena:
   - Nombre
   - Descripción
   - Precio
   - Stock
   - Categoría (Sofás, Mesas, Sillas, Camas, Armarios, Accesorios)
4. Haz clic en "Crear Producto"

Para **editar** o **eliminar**: usa los botones en la tabla

---

## 🛍️ Flujo de Compra para Usuarios

1. **Ver Productos:** Ve a `/productos` o desplázate en inicio
2. **Agregar al Carrito:** Haz clic en "Agregar" en cualquier producto
3. **Ver Carrito:** Ve a `/carrito`
4. **Ajustar Cantidades:** Usa +/- o escribe la cantidad
5. **Procesar Compra:** Haz clic en "Confirmar Compra"
6. **Ver Órdenes:** Ve a `/mis-compras` para ver historial

---

## 🔐 Seguridad y Contraseñas

⚠️ **IMPORTANTE:**

- Las contraseñas están hasheadas con bcryptjs
- Se usa autenticación JWT (tokens)
- **Cambia las contraseñas de admin y usuario después de la primera prueba**

Para cambiar contraseña en producción:
1. Crea una ruta `/api/auth/change-password` (implementar)
2. O elimina estos usuarios y crea otros nuevos

---

## 🗄️ Base de Datos

**Tipo:** SQLite (archivo: `prisma/dev.db`)

### Modelos:
- **User:** Usuarios (admin/usuario)
- **Product:** Productos del catálogo
- **CartItem:** Items en carrito
- **Order:** Órdenes/compras completadas
- **OrderItem:** Detalles de cada orden

---

## 📝 Tareas Pendientes (Próximas Mejoras)

- [ ] Integración de pasarela de pagos (Stripe/MercadoPago)
- [ ] Carga de imágenes directas (actualmente usa placeholders)
- [ ] Búsqueda y filtrado avanzado
- [ ] Reseñas de productos
- [ ] Notificaciones por email
- [ ] Sistema de descuentos/cupones
- [ ] Wishlist/Favoritos
- [ ] Reportes exportables en PDF/Excel

---

## 🐛 Troubleshooting

### "Puerto 3000 en uso"
✅ Next.js usa 3001 automáticamente. Accede a http://localhost:3001

### "Error de base de datos"
✅ Ejecuta:
```bash
npx prisma migrate dev --name init
```

### "No puedo iniciar sesión"
✅ Verifica que usas las credenciales correctas:
- admin@muebles-nico.com / admin123
- usuario@ejemplo.com / usuario123

### "Los productos no aparecen"
✅ Ejecuta el seed:
```bash
npm run seed
```

---

## 💡 Tips

1. **Crear más usuarios:** Ve a `/login` y haz clic en "Regístrate"
2. **Crear más productos:** Ve a `/admin/productos` como admin
3. **Probar estadísticas:** Simula compras con el usuario de prueba
4. **Cambiar datos:** Edita directamente en `/admin/productos`

---

## 📞 Soporte

Si encuentras problemas:
1. Revisa la consola del navegador (F12)
2. Revisa los logs en terminal
3. Verifica que todos los puertos están libres
4. Reinicia el servidor: `npm run dev`

---

## ✅ Checklist de Setup

- [x] Node.js instalado (npm funcionando)
- [x] Dependencias instaladas (`npm install`)
- [x] Base de datos creada (`npx prisma migrate dev`)
- [x] Seed ejecutado (`npm run seed`)
- [x] Servidor corriendo (`npm run dev`)
- [x] Usuario admin creado
- [x] Productos de ejemplo creados

🎉 **¡Todo listo! Comienza a vender muebles!**

---

**Última actualización:** 13 de Noviembre, 2025
