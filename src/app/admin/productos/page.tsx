'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  category: string
  images?: any
}

export default function AdminProductosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const router = useRouter()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null
  const currentUser = storedUser ? JSON.parse(storedUser as string) : null

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    // Si el usuario logueado no es admin, mostrar mensaje claro
    if (currentUser && currentUser.role !== 'admin') {
      setError('Acceso denegado: se requiere cuenta de administrador')
      setLoading(false)
      return
    }

    fetchProducts()
  }, [token, router])

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products')
      if (!res.ok) {
        let txt = ''
        try { txt = await res.text() } catch (_) { txt = `HTTP ${res.status}` }
        throw new Error(txt)
      }
      const data = await res.json()
      setProducts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const endpoint = editingId ? `/api/products/${editingId}` : '/api/products'
    const method = editingId ? 'PUT' : 'POST'

    try {
      let images: string[] | undefined = undefined
      if (imageFile) {
        // convertir a dataURL
        const dataUrl = await new Promise<string | null>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result as string)
          reader.onerror = () => reject(null)
          reader.readAsDataURL(imageFile)
        })

        if (dataUrl) {
          const upRes = await fetch('/api/admin/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-user-id': token || '',
            },
            body: JSON.stringify({ image: dataUrl }),
          })
          if (upRes.ok) {
            const upData = await upRes.json()
            images = [upData.url]
          }
        }
      }

      // Construir el body: incluir `images` solo si subimos una nueva imagen
      const bodyPayload: any = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
      }

      // Si estamos creando o si se subió imagen, incluir images
      if (!editingId) {
        bodyPayload.images = images || []
      } else if (images !== undefined) {
        // editing and new image was uploaded -> override
        bodyPayload.images = images
      }

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': token || '',
        },
        body: JSON.stringify(bodyPayload),
      })

      if (!res.ok) {
        // try to get server error details
        let text = ''
        try { text = await res.text() } catch (_) { text = `HTTP ${res.status}` }
        throw new Error(text)
      }

      fetchProducts()
      resetForm()
      setShowForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar producto')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0]
    if (f) {
      setImageFile(f)
      // mostrar preview local inmediatamente
      const reader = new FileReader()
      reader.onload = () => setPreviewImage(reader.result as string)
      reader.readAsDataURL(f)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': token || '' },
      })

      if (!res.ok) {
        let text = ''
        try { text = await res.text() } catch (_) { text = `HTTP ${res.status}` }
        throw new Error(text)
      }
      fetchProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar producto')
    }
  }

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
    })
    setEditingId(product.id)
    setShowForm(true)
    // intentamos obtener la primera imagen (product.images puede venir string o array)
    try {
      if (product.images) {
        let imgs: string[] = []
        if (typeof product.images === 'string') {
          imgs = JSON.parse(product.images)
        } else if (Array.isArray(product.images)) {
          imgs = product.images
        }
        if (imgs.length > 0) setPreviewImage(imgs[0])
        else setPreviewImage(null)
      } else {
        setPreviewImage(null)
      }
    } catch (err) {
      setPreviewImage(null)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      category: '',
    })
    setEditingId(null)
    setImageFile(null)
    setPreviewImage(null)
  }

  if (loading) return <div className="loading">Cargando productos...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Gestionar Productos</h1>
        <button
          onClick={() => {
            resetForm()
            setShowForm(!showForm)
          }}
          className="btn btn-primary"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Producto'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>
            {editingId ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nombre</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Descripción</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                required
                rows={3}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Precio ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Stock</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={e => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Categoría</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="">Selecciona una categoría</option>
                <option value="sofas">Sofás</option>
                <option value="mesas">Mesas</option>
                <option value="sillas">Sillas</option>
                <option value="camas">Camas</option>
                <option value="armarios">Armarios</option>
                <option value="accesorios">Accesorios</option>
              </select>
            </div>

            <div className="form-group">
              <label>Foto del producto (opcional)</label>
                {previewImage && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <img src={previewImage} alt="Preview" style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover' }} />
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleFileChange} />
            </div>

            <button type="submit" className="btn btn-success">
              {editingId ? 'Actualizar' : 'Crear'} Producto
            </button>
          </form>
        </div>
      )}

      <div className="card">
        {products.length === 0 ? (
          <p className="text-center">No hay productos. Crea el primero.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td style={{ textTransform: 'capitalize' }}>{product.category}</td>
                  <td>${product.price.toFixed(2)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <button
                      onClick={() => handleEdit(product)}
                      className="btn btn-secondary"
                      style={{ marginRight: '0.5rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="btn btn-danger"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
