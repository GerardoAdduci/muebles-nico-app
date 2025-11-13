'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface CartItem {
  id: string
  productId: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
  }
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    fetchCart()
  }, [token, router])

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart', {
        headers: { 'x-user-id': token || '' },
      })
      if (!res.ok) throw new Error('Error al cargar carrito')
      const data = await res.json()
      setCartItems(data)
    } catch (err) {
      setError('Error al cargar el carrito')
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId)
      return
    }

    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': token || '',
        },
        body: JSON.stringify({ quantity }),
      })

      if (!res.ok) throw new Error('Error al actualizar')
      fetchCart()
    } catch (err) {
      setError('Error al actualizar cantidad')
    }
  }

  const removeItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'DELETE',
        headers: { 'x-user-id': token || '' },
      })

      if (!res.ok) throw new Error('Error al eliminar')
      fetchCart()
    } catch (err) {
      setError('Error al eliminar del carrito')
    }
  }

  const checkout = async () => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'x-user-id': token || '' },
      })

      if (!res.ok) throw new Error('Error al crear orden')
      router.push('/mis-compras')
    } catch (err) {
      setError('Error al procesar compra')
    }
  }

  if (loading) return <div className="loading">Cargando carrito...</div>
  if (error) return <div className="error">{error}</div>

  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <div>
      <h1 className="mb-3">🛒 Mi Carrito</h1>

      {cartItems.length === 0 ? (
        <div className="card text-center">
          <p className="mb-3">Tu carrito está vacío</p>
          <Link href="/productos" className="btn btn-primary">
            Ver Productos
          </Link>
        </div>
      ) : (
        <>
          <div className="card">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <h3>{item.product.name}</h3>
                  <p style={{ color: '#666' }}>${item.product.price.toFixed(2)} c/u</p>
                </div>
                <div className="cart-item-quantity">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.5rem' }}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={e => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                    min="1"
                  />
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.5rem' }}
                  >
                    +
                  </button>
                </div>
                <div className="cart-item-total">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  className="btn btn-danger"
                  style={{ marginLeft: '1rem', padding: '0.5rem' }}
                >
                  Eliminar
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="summary-row">
              <strong>Subtotal:</strong>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <strong>Envío:</strong>
              <span>Gratis</span>
            </div>
            <div className="summary-row" style={{ borderBottom: 'none', marginTop: '1rem' }}>
              <strong>Total:</strong>
              <strong style={{ fontSize: '1.3rem' }}>${total.toFixed(2)}</strong>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <Link href="/productos" className="btn btn-secondary" style={{ flex: 1, textAlign: 'center' }}>
                Seguir Comprando
              </Link>
              <button onClick={checkout} className="btn btn-success" style={{ flex: 1 }}>
                Confirmar Compra
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
