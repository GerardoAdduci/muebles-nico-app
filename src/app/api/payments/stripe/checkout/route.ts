import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { parseUserId } from '@/lib/auth'

// Cast apiVersion to any to avoid strict literal type mismatch with installed stripe types
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: ('2022-11-15' as any) })

export async function POST(req: NextRequest) {
  try {
    const userHeader = req.headers.get('x-user-id')
    const userId = parseUserId(userHeader)
    if (!userId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { amount, currency = 'usd', successUrl, cancelUrl, items } = await req.json()

    if (!amount && (!items || items.length === 0)) {
      return NextResponse.json({ error: 'Amount or items required' }, { status: 400 })
    }

    // Si vienen items, calcular total
    let line_items: any[] = []
    if (items && items.length > 0) {
      line_items = items.map((it: any) => ({
        price_data: {
          currency,
          product_data: { name: it.name || 'Producto' },
          unit_amount: Math.round((it.price || 0) * 100),
        },
        quantity: it.quantity || 1,
      }))
    } else {
      line_items = [{
        price_data: {
          currency,
          product_data: { name: 'Compra Muebles Nico' },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      }]
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      success_url: successUrl || `${process.env.NEXT_PUBLIC_API_URL}/?success=true`,
      cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_API_URL}/?canceled=true`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json({ error: 'Error creating Stripe checkout' }, { status: 500 })
  }
}
