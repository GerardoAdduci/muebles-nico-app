import { NextRequest, NextResponse } from 'next/server'
import mercadopago from 'mercadopago'
import { parseUserId } from '@/lib/auth'

;(mercadopago as any).configurations.setAccessToken(process.env.MERCADOPAGO_ACCESS_TOKEN || '')

export async function POST(req: NextRequest) {
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { items, back_urls } = await req.json()
    if (!items || items.length === 0) return NextResponse.json({ error: 'Items required' }, { status: 400 })

    const preference = {
      items: items.map((it: any) => ({
        title: it.name || 'Producto',
        unit_price: parseFloat(it.price) || 0,
        quantity: it.quantity || 1,
      })),
      back_urls: back_urls || {
        success: `${process.env.NEXT_PUBLIC_API_URL}/?success=true`,
        failure: `${process.env.NEXT_PUBLIC_API_URL}/?failure=true`,
        pending: `${process.env.NEXT_PUBLIC_API_URL}/?pending=true`,
      },
      auto_return: 'approved',
    }

    const response = await (mercadopago as any).preferences.create(preference)
    return NextResponse.json({ init_point: response.body.init_point, sandbox_init_point: response.body.sandbox_init_point })
  } catch (error) {
    console.error('MercadoPago error:', error)
    return NextResponse.json({ error: 'Error creating MercadoPago preference' }, { status: 500 })
  }
}
