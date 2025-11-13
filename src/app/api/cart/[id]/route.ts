import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, context: any) {
  const { params } = context
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { quantity } = await req.json()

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
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    await prisma.cartItem.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error al eliminar del carrito:', error)
    return NextResponse.json(
      { error: 'Error al eliminar del carrito' },
      { status: 500 }
    )
  }
}
