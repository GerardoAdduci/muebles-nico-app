'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const user = typeof window !== 'undefined' ? localStorage.getItem('user') : null

  useEffect(() => {
    if (!token || !user) {
      router.push('/login')
      return
    }

    const userData = JSON.parse(user)
    if (userData.role !== 'admin') {
      router.push('/')
      return
    }

    fetchStats()
  }, [token, user, router])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'x-user-id': token || '' },
      })
      if (!res.ok) {
        let body = null
        try { body = await res.json() } catch (_) { body = await res.text().catch(() => null) }
        const msg = body && (body.error || JSON.stringify(body)) ? (body.error || JSON.stringify(body)) : 'Error al cargar estadísticas'
        // mostrar detalles en modo desarrollo si vienen
        const details = body && (body.details || body.message) ? `: ${body.details || body.message}` : ''
        throw new Error(msg + details)
      }
      const data = await res.json()
      setStats(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar estadísticas')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Cargando panel admin...</div>
  if (error) return <div className="error">{error}</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Panel Administrativo</h1>
        <Link href="/admin/productos" className="btn btn-primary">
          Gestionar Productos
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('productos')}
          className={`btn ${activeTab === 'productos' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Productos
        </button>
        <button
          onClick={() => setActiveTab('pedidos')}
          className={`btn ${activeTab === 'pedidos' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Pedidos
        </button>
      </div>

      {activeTab === 'dashboard' && stats && (
        <div>
          <div className="dashboard-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.totalOrders}</div>
              <div className="stat-label">Órdenes Totales</div>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#27ae60' }}>
              <div className="stat-value">${stats.totalRevenue?.toFixed(2) || '0.00'}</div>
              <div className="stat-label">Ingresos Totales</div>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#e74c3c' }}>
              <div className="stat-value">{stats.totalProducts}</div>
              <div className="stat-label">Productos</div>
            </div>
            <div className="stat-card" style={{ borderLeftColor: '#f39c12' }}>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Clientes Registrados</div>
            </div>
          </div>

          <div className="chart-container">
            <h3 style={{ marginBottom: '1.5rem' }}>Órdenes por Estado</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
              {stats.ordersByStatus?.map((status: any) => (
                <div key={status.status} style={{ padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2c3e50', marginBottom: '0.5rem' }}>
                    {status._count}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#666', textTransform: 'capitalize' }}>
                    {status.status === 'completed' ? 'Completadas' : 'Pendientes'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-container">
            <h3 style={{ marginBottom: '1.5rem' }}>Top 5 Productos Más Vendidos</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>ID Producto</th>
                  <th>Cantidad Vendida</th>
                  <th>Transacciones</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProducts?.slice(0, 5).map((product: any) => (
                  <tr key={product.productId}>
                    <td>{product.productId.slice(0, 8)}</td>
                    <td style={{ fontWeight: '600' }}>{product._sum.quantity || 0}</td>
                    <td>{product._count.productId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'productos' && (
        <div className="card">
          <h3 className="mb-2">Gestión de Productos</h3>
          <Link href="/admin/productos/nuevo" className="btn btn-primary">
            + Nuevo Producto
          </Link>
          <p style={{ marginTop: '1rem', color: '#666' }}>
            Aquí puedes crear, editar y eliminar productos del catálogo.
          </p>
        </div>
      )}

      {activeTab === 'pedidos' && (
        <div className="card">
          <h3 className="mb-2">Gestión de Pedidos</h3>
          <p style={{ color: '#666' }}>
            Aquí podrás ver y gestionar todos los pedidos de tus clientes.
          </p>
        </div>
      )}
    </div>
  )
}
