const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  try {
    // Hash de contraseña
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('usuario123', 10);

    // Crear usuario administrador
    const admin = await prisma.user.create({
      data: {
        email: 'admin@muebles-nico.com',
        password: adminPassword,
        name: 'Administrador',
        role: 'admin',
      },
    });

    console.log('✅ Usuario administrador creado:');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Contraseña: admin123`);
    console.log(`   Role: ${admin.role}`);
    console.log('\n⚠️  POR FAVOR, CAMBIA ESTA CONTRASEÑA DESPUÉS DEL PRIMER LOGIN\n');

    // Crear algunos productos de ejemplo
    const products = [
      {
        name: 'Sofá Moderno 3 Cuerpos',
        description: 'Sofá cómodo y elegante, perfectamente apto para salas modernas',
        price: 899.99,
        stock: 10,
        category: 'sofas',
        images: JSON.stringify([
          'https://via.placeholder.com/300x300?text=Sofa+Moderno'
        ]),
      },
      {
        name: 'Mesa de Centro Madera',
        description: 'Mesa de centro de madera maciza con acabado natural',
        price: 299.99,
        stock: 15,
        category: 'mesas',
        images: JSON.stringify([
          'https://via.placeholder.com/300x300?text=Mesa+Centro'
        ]),
      },
      {
        name: 'Sillas Comedor Tapizadas',
        description: 'Juego de 4 sillas de comedor con tapizado de calidad',
        price: 449.99,
        stock: 20,
        category: 'sillas',
        images: JSON.stringify([
          'https://via.placeholder.com/300x300?text=Sillas+Comedor'
        ]),
      },
      {
        name: 'Cama Matrimonial con Respaldo',
        description: 'Cama matrimonial de madera con respaldo tapizado',
        price: 1199.99,
        stock: 8,
        category: 'camas',
        images: JSON.stringify([
          'https://via.placeholder.com/300x300?text=Cama+Matrimonial'
        ]),
      },
      {
        name: 'Armario 3 Puertas',
        description: 'Armario espacioso con espejo integrado',
        price: 799.99,
        stock: 5,
        category: 'armarios',
        images: JSON.stringify([
          'https://via.placeholder.com/300x300?text=Armario'
        ]),
      },
    ];

    for (const product of products) {
      await prisma.product.create({
        data: product,
      });
    }

    console.log(`✅ ${products.length} productos de ejemplo creados\n`);

    // Crear usuario de prueba
    const user = await prisma.user.create({
      data: {
        email: 'usuario@ejemplo.com',
        password: userPassword,
        name: 'Usuario Ejemplo',
        role: 'user',
      },
    });

    console.log('✅ Usuario de prueba creado:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Contraseña: usuario123`);
    console.log(`   Role: ${user.role}\n`);

    console.log('✅ Base de datos poblada exitosamente!');
    console.log('\n📌 Siguientes pasos:');
    console.log('1. Abre http://localhost:3001 en tu navegador');
    console.log('2. Inicia sesión como admin@muebles-nico.com / admin123');
    console.log('3. Ve a /admin para ver el panel administrativo');
    console.log('4. Administra productos en /admin/productos');
    console.log('5. Prueba el carrito con usuario@ejemplo.com / usuario123\n');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
