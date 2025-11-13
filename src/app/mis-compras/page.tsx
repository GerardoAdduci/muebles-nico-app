'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Order {
  id: string
  totalAmount: number
  status: string
  createdAt: string
  items: Array<{
    id: string
    quantity: number
    price: number
    product: {
      name: string
    }
  }>
}

export default function MisComprasPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    fetchOrders()
  }, [token, router])

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders', {
        headers: { 'x-user-id': token || '' },
      })
      if (!res.ok) throw new Error('Error al cargar órdenes')
      const data = await res.json()
      setOrders(data)
    } catch (err) {
      setError('Error al cargar tus compras')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Cargando tus compras...</div>
  if (error) return <div className="error">{error}</div>

  return (
    <div>
      <h1 className="mb-3">Mis Compras</h1>

      {orders.length === 0 ? (
        <div className="card text-center">
          <p className="mb-3">Aún no has realizado compras</p>
          <a href="/productos" className="btn btn-primary">
            Ver Productos
          </a>
        </div>
      ) : (
        <div>
          {orders.map(order => (
            <div key={order.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #ecf0f1' }}>
                <div>
                  <h3 style={{ marginBottom: '0.25rem' }}>Orden #{order.id.slice(0, 8)}</h3>
                  <p style={{ color: '#666', fontSize: '0.9rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: '#666', marginBottom: '0.25rem' }}>Estado:</p>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '4px',
                    backgroundColor: order.status === 'completed' ? '#d5f4e6' : '#fef5e7',
                    color: order.status === 'completed' ? '#27ae60' : '#f39c12',
                  }}>
                    {order.status === 'completed' ? 'Completada' : 'Pendiente'}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ marginBottom: '0.5rem' }}>Productos:</h4>
                {order.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #ecf0f1' }}>
                    <div>
                      <p>{item.product.name}</p>
                      <p style={{ color: '#666', fontSize: '0.9rem' }}>Cantidad: {item.quantity}</p>
                    </div>
                    <p style={{ fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div style={{ textAlign: 'right', paddingTop: '1rem', borderTop: '2px solid #ecf0f1' }}>
                <p style={{ fontSize: '1.1rem' }}>
                  <strong>Total: ${order.totalAmount.toFixed(2)}</strong>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
