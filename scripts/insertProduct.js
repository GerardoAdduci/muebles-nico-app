const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('Inserting test product...')
  const product = await prisma.product.create({
    data: {
      name: 'Prueba DB directa',
      description: 'Producto insertado directamente en la DB por script de prueba',
      price: 99.9,
      stock: 5,
      category: 'test',
      // Many setups store images as JSON string; try to match both possibilities.
      images: JSON.stringify(['https://via.placeholder.com/600x400?text=Prueba'])
    }
  })
  console.log('Created product with id:', product.id)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
