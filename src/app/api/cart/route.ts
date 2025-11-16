import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseUserId } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error('Error en GET /api/cart:', error)
    return NextResponse.json({ error: 'Error al obtener carrito' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { productId, quantity } = await req.json()
    if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 })
    const qty = typeof quantity === 'number' && quantity > 0 ? quantity : 1

    // if exists, increment quantity
    const existing = await prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId } } })
    let item
    if (existing) {
      item = await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + qty } })
    } else {
      item = await prisma.cartItem.create({ data: { userId, productId, quantity: qty } })
    }

    return NextResponse.json(item)
  } catch (error) {
    console.error('Error en POST /api/cart:', error)
    return NextResponse.json({ error: 'Error al añadir al carrito' }, { status: 500 })
  }
}
