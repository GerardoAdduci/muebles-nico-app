import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Obtener estadísticas del admin
export async function GET(req: NextRequest) {
  try {
    const adminId = req.headers.get('x-user-id')
    if (!adminId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Verificar que es admin
    const user = await prisma.user.findUnique({
      where: { id: adminId },
    })

    if (user?.role !== 'admin') {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
    }

    // Estadísticas
    const totalOrders = await prisma.order.count()
    const totalRevenue = await prisma.order.aggregate({
      _sum: { totalAmount: true },
    })

    const totalProducts = await prisma.product.count()
    const totalUsers = await prisma.user.count({
      where: { role: 'user' },
    })

    // Órdenes por estado
    const ordersByStatus = await prisma.order.groupBy({
      by: ['status'],
      _count: true,
    })

    // Top productos vendidos
    const topProducts = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      _count: true,
      orderBy: {
        _count: {
          productId: 'desc',
        },
      },
      take: 10,
    })

    // Ingresos por mes (últimos 6 meses)
    const revenueByMonth = await prisma.order.groupBy({
      by: ['createdAt'],
      _sum: { totalAmount: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })

    return NextResponse.json({
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      totalProducts,
      totalUsers,
      ordersByStatus,
      topProducts,
      revenueByMonth,
    })
  } catch (error) {
    console.error('Error al obtener estadísticas:', error)
    return NextResponse.json(
      { error: 'Error al obtener estadísticas' },
      { status: 500 }
    )
  }
}
