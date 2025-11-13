'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [gateway, setGateway] = useState<'stripe'|'mercadopago'>('stripe')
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
      const res = await fetch('/api/cart', { headers: { 'x-user-id': token || '' } })
      if (!res.ok) throw new Error('Error')
      const data = await res.json()
      setCartItems(data)
    } catch (err) {
      setError('No se pudo cargar el carrito')
    } finally {
      setLoading(false)
    }
  }

  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const handleCheckout = async () => {
    try {
      if (gateway === 'stripe') {
        const res = await fetch('/api/payments/stripe/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-user-id': token || '' },
          body: JSON.stringify({ items: cartItems.map(i => ({ name: i.product.name, price: i.product.price, quantity: i.quantity })), currency: 'usd' }),
        })
        const data = await res.json()
        if (data.url) {
          window.location.href = data.url
        }
      } else {
        const res = await fetch('/api/payments/mercadopago', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-user-id': token || '' },
          body: JSON.stringify({ items: cartItems.map(i => ({ name: i.product.name, price: i.product.price, quantity: i.quantity })) }),
        })
        const data = await res.json()
        if (data.init_point) {
          window.location.href = data.init_point
        }
      }
    } catch (err) {
      setError('Error al procesar el pago')
    }
  }

  if (loading) return <div className="loading">Cargando...</div>
  if (error) return <div className="error">{error}</div>

  return (
    <div>
      <h1 className="mb-2">Checkout</h1>
      <div className="card">
        <h3>Resumen</h3>
        {cartItems.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
            <div>
              <strong>{item.product.name}</strong>
              <div style={{ color: '#666' }}>Cantidad: {item.quantity}</div>
            </div>
            <div>${(item.product.price * item.quantity).toFixed(2)}</div>
          </div>
        ))}

        <div style={{ textAlign: 'right', marginTop: '1rem' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>Total: ${total.toFixed(2)}</div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <label style={{ marginRight: '1rem' }}>
            <input type="radio" checked={gateway === 'stripe'} onChange={() => setGateway('stripe')} /> Stripe
          </label>
          <label>
            <input type="radio" checked={gateway === 'mercadopago'} onChange={() => setGateway('mercadopago')} /> MercadoPago
          </label>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <button className="btn btn-success" onClick={handleCheckout}>Pagar</button>
        </div>
      </div>
    </div>
  )
}
