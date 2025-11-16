import { prisma } from '@/lib/prisma'

type Props = {
  params: any
}

export default async function ProductPage({ params }: Props) {
  // In Next.js app router params may be a thenable; await to be safe
  const { id } = await params as { id: string }

  const product = await prisma.product.findUnique({ where: { id } })

  if (!product) {
    return (
      <div style={{ padding: '2rem' }}>
        <h1>Producto no encontrado</h1>
        <p>Lo sentimos, no encontramos el producto solicitado.</p>
      </div>
    )
  }

  let images: string[] = []
  try {
    images = product.images ? JSON.parse(product.images) : []
  } catch (e) {
    images = []
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        <div style={{ width: 360, height: 360, background: '#f6f6f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[0]} alt={product.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
          ) : (
            <span>Sin imagen</span>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <h1>{product.name}</h1>
          <p style={{ color: '#666' }}>{product.description}</p>
          <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>${product.price.toFixed(2)}</p>
          <p style={{ color: '#666' }}>Categoría: {product.category}</p>
          <p style={{ color: '#666' }}>Stock: {product.stock}</p>
        </div>
      </div>
    </div>
  )
}
