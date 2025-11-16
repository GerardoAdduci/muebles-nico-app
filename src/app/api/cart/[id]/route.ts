import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseUserId } from '@/lib/auth'

export async function PUT(req: NextRequest, context: any) {
  const { params } = context
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { quantity } = await req.json()

    const existing = await prisma.cartItem.findUnique({ where: { id: params.id } })
    if (!existing) return NextResponse.json({ error: 'Item no encontrado' }, { status: 404 })
    if (existing.userId !== userId) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

    const cartItem = await prisma.cartItem.update({
      where: { id: params.id },
      data: { quantity },
      include: { product: true },
    })

    return NextResponse.json(cartItem)
  } catch (error) {
    console.error('Error al actualizar carrito:', error)
    return NextResponse.json(
      { error: 'Error al actualizar carrito' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest, context: any) {
  const { params } = context
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const item = await prisma.cartItem.findUnique({ where: { id: params.id } })
    if (!item) return NextResponse.json({ error: 'Item no encontrado' }, { status: 404 })
    if (item.userId !== userId) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

    await prisma.cartItem.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error en DELETE /api/cart/[id]:', error)
    return NextResponse.json({ error: 'Error al eliminar item' }, { status: 500 })
  }
}
