'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  category: string
  images?: string // stored as JSON string in DB
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)
  const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null
  const currentUser = storedUser ? JSON.parse(storedUser as string) : null
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  const parseImages = (imagesField?: string): string[] => {
    if (!imagesField) return []
    try {
      const parsed = JSON.parse(imagesField)
      if (Array.isArray(parsed)) return parsed.filter(Boolean)
      return []
    } catch (e) {
      console.warn('No se pudo parsear images:', e)
      return []
    }
  }

  // Normalize image URLs coming from the DB. Some entries may be stored
  // as simple placeholder paths like `300x300?text=Armario` or missing
  // the scheme. This helper ensures the browser receives a usable URL.
  const normalizeImageUrl = (url?: string) => {
    if (!url) return ''
    let s = String(url).trim()
    // already absolute
    if (/^https?:\/\//i.test(s)) return s
    // protocol-relative (//domain/path)
    if (/^\/\//.test(s)) return `https:${s}`
    // placeholder-like short form: `300x300?text=Foo` -> add via.placeholder.com
    if (/^\d+x\d+(\?.*)?$/.test(s)) return `https://via.placeholder.com/${s}`
    // starts with just dimensions and text but without question mark
    if (/^\d+x\d+$/.test(s)) return `https://via.placeholder.com/${s}`
    // contains placeholder host but somehow missing scheme (e.g. "via.placeholder.com/300x300")
    if (/placeholder\.com\//i.test(s) && !/^https?:\/\//i.test(s)) {
      return `https://${s.replace(/^\/+/, '')}`
    }
    // relative path -> make it absolute to current origin
    if (s.startsWith('/')) return window.location.origin + s
    // otherwise, return as-is (may still fail but we tried best effort)
    return s
  }

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/products')
      if (!res.ok) {
        // Try to read server-provided JSON error for more detail
        let serverMsg = ''
        try {
          const body = await res.text()
          serverMsg = body
        } catch (_) {
          serverMsg = `HTTP ${res.status}`
        }
        throw new Error(`Error en servidor: ${serverMsg}`)
      }

      const data = await res.json()

      if (!Array.isArray(data)) throw new Error('Respuesta inesperada del servidor')

      // Defensive: only keep products with required properties and normalize images
      const normalized: Product[] = data.map((p: any) => ({
        id: p.id,
        name: p.name || 'Sin nombre',
        description: p.description || '',
        price: typeof p.price === 'number' ? p.price : Number(p.price) || 0,
        stock: typeof p.stock === 'number' ? p.stock : Number(p.stock) || 0,
        category: (p.category || '').toString().trim(),
        images: p.images,
      }))

      setProducts(normalized)
    } catch (err: any) {
      console.error('fetchProducts error:', err)
      setError(err?.message || 'No pudimos cargar los productos')
    } finally {
      setLoading(false)
      setIsRetrying(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  if (loading) return <div className="loading">Cargando productos...</div>

  if (error) {
    return (
      <div className="error">
        <p>{error}</p>
        <div style={{ marginTop: '0.5rem' }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              setIsRetrying(true)
              fetchProducts()
            }}
            disabled={isRetrying}
          >
            {isRetrying ? 'Reintentando...' : 'Reintentar'}
          </button>
        </div>
      </div>
    )
  }

  if (products.length === 0) return <div className="text-center mb-3">No hay productos disponibles</div>

  return (
    <div className="card-grid">
      {products.map(product => {
        const imgs = parseImages(product.images).map(normalizeImageUrl)
        const firstImg = imgs[0] || ''

        return (
          <div key={product.id} className="product-card">
                <div className="product-image">
                  {firstImg ? (
                    // Use native img; rely on browser to lazy load or replace with next/image later
                    <img src={firstImg} alt={product.name} />
                  ) : (
                    <span>Sin imagen</span>
                  )}
                </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">${product.price.toFixed(2)}</p>
              <p className="product-description">{product.description}</p>
              <p style={{ fontSize: '0.85rem', color: '#666' }}>Stock: {product.stock}</p>
              <div className="product-actions">
                <button
                  className="btn btn-primary"
                  onClick={async () => {
                    const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null
                    if (!storedToken) {
                      window.location.href = '/login'
                      return
                    }

                    try {
                      const res = await fetch('/api/cart', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'x-user-id': storedToken,
                        },
                        body: JSON.stringify({ productId: product.id, quantity: 1 }),
                      })
                      if (!res.ok) {
                        let txt = ''
                        try { txt = await res.text() } catch (_) { txt = `HTTP ${res.status}` }
                        alert('No se pudo agregar al carrito: ' + txt)
                        return
                      }
                      // feedback simple
                      alert('Producto agregado al carrito')
                    } catch (e) {
                      console.error('Error al añadir al carrito', e)
                      alert('Error al añadir al carrito')
                    }
                  }}
                >
                  Agregar
                </button>
                <Link href={`/producto/${product.id}`} className="btn btn-secondary">
                  Ver
                </Link>
                {currentUser && currentUser.role === 'admin' && (
                  <div style={{ display: 'inline-block', marginLeft: '0.5rem' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        // redirect to admin page to edit
                        window.location.href = '/admin/productos'
                      }}
                      style={{ marginRight: '0.3rem' }}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={async () => {
                        if (!confirm('¿Eliminar este producto?')) return
                        try {
                          const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null
                          const res = await fetch(`/api/products/${product.id}`, {
                            method: 'DELETE',
                            headers: { 'x-user-id': storedToken || '' },
                          })
                          if (!res.ok) {
                            let txt = ''
                            try { txt = await res.text() } catch (_) { txt = `HTTP ${res.status}` }
                            alert('No se pudo eliminar: ' + txt)
                            return
                          }
                          // refresh list
                          setProducts(prev => prev.filter(p => p.id !== product.id))
                        } catch (e) {
                          console.error('Error al eliminar producto', e)
                          alert('Error al eliminar producto')
                        }
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
