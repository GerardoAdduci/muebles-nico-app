import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseUserId, parseUserFromHeader } from '@/lib/auth'

export async function GET(req: NextRequest) {
  console.log('[api/products] GET called', { url: req.url })
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    })

    console.log('[api/products] returning', products.length, 'products')
    return NextResponse.json(products)
  } catch (error: any) {
    console.error('Error al obtener productos:', error)
    // En desarrollo, devolver el stack para facilitar debug remoto
    const body: any = { error: 'Error al obtener productos' }
    if (process.env.NODE_ENV !== 'production') body.details = error?.message || String(error)
    return NextResponse.json(body, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    // Intentar extraer el role desde el token (si vino como JWT)
    const parsed = parseUserFromHeader(userHeader)
    let isAdmin = false
    if (parsed && parsed.role === 'admin') {
      isAdmin = true
    } else {
      // Fallback: consultar la DB para verificar role actual
      const user = await prisma.user.findUnique({ where: { id: userId } })
      if (user && user.role === 'admin') isAdmin = true
    }

    if (!isAdmin) {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
    }

    const { name, description, price, stock, category, images } = await req.json()

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        stock,
        category,
        images: JSON.stringify(images || []),
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Error al crear producto:', error)
    return NextResponse.json(
      { error: 'Error al crear producto' },
      { status: 500 }
    )
  }
}
