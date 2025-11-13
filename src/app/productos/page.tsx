'use client'

import ProductList from '@/components/ProductList'

export default function ProductosPage() {
  return (
    <div>
      <h1 className="mb-3">Nuestros Productos</h1>
      <p style={{ marginBottom: '2rem', color: '#666' }}>
        Explora nuestro completo catálogo de muebles de calidad
      </p>
      <ProductList />
    </div>
  )
}
