import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Crear orden desde carrito
export async function POST(req: NextRequest) {
  try {
    // x-user-id puede contener JWT o userId directo; usar helper para extraer
    const { parseUserId } = await import('@/lib/auth')
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Obtener items del carrito
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    })

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Carrito vacío' }, { status: 400 })
    }

    // Calcular total
    let totalAmount = 0
    const orderItems = cartItems.map((item: { product: { price: number }; quantity: number; productId: any }) => {
      const itemTotal = item.product.price * item.quantity
      totalAmount += itemTotal
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
      }
    })

    // Crear orden
    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount,
        items: {
          create: orderItems,
        },
      },
      include: { items: true },
    })

    // Limpiar carrito
    await prisma.cartItem.deleteMany({
      where: { userId },
    })

    // Actualizar stock
    for (const item of cartItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    }

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error al crear orden:', error)
    return NextResponse.json(
      { error: 'Error al crear orden' },
      { status: 500 }
    )
  }
}

// Obtener órdenes del usuario
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error al obtener órdenes:', error)
    return NextResponse.json(
      { error: 'Error al obtener órdenes' },
      { status: 500 }
    )
  }
}
