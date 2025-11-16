import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseUserId, parseUserFromHeader } from '@/lib/auth'

export async function GET(req: NextRequest, context: any) {
  const { params } = context
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
    })

    if (!product) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error('Error al obtener producto:', error)
    return NextResponse.json(
      { error: 'Error al obtener producto' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest, context: any) {
  const { params } = context
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const parsed = parseUserFromHeader(userHeader)
    let isAdmin = false
    if (parsed && parsed.role === 'admin') {
      isAdmin = true
    } else {
      const user = await prisma.user.findUnique({ where: { id: userId } })
      if (user && user.role === 'admin') isAdmin = true
    }

    if (!isAdmin) {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
    }

    const body = await req.json()
    const { name, description, price, stock, category, images } = body

    const updateData: any = {
      name,
      description,
      price,
      stock,
      category,
    }

    // Incluir images solo si viene en el body (permitir no modificarla)
    if (Object.prototype.hasOwnProperty.call(body, 'images')) {
      updateData.images = JSON.stringify(images || [])
    }

    const product = await prisma.product.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('Error al actualizar producto:', error)
    return NextResponse.json(
      { error: 'Error al actualizar producto' },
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

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
    }

    await prisma.product.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error al eliminar producto:', error)
    return NextResponse.json(
      { error: 'Error al eliminar producto' },
      { status: 500 }
    )
  }
}
