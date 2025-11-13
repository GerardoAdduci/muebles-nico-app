'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="header">
      <Link href="/" className="logo" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none', color: 'white' }}>
        🛋️ Muebles Nico
      </Link>
      <nav className="nav">
        <Link href="/productos">Productos</Link>
        <Link href="/carrito">🛒 Carrito</Link>
        <Link href="/mis-compras">Mis Compras</Link>
        <Link href="/login">Ingresar</Link>
        <Link href="/admin">Admin</Link>
      </nav>
    </header>
  )
}
