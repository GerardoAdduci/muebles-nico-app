import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseUserId, parseUserFromHeader } from '@/lib/auth'
import cloudinary from 'cloudinary'

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function POST(req: NextRequest) {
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

    if (!isAdmin) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })

    const { image } = await req.json()
    if (!image) return NextResponse.json({ error: 'No image provided' }, { status: 400 })

    // Si es URL pública, devolverla tal cual
    if (typeof image === 'string' && (image.startsWith('http://') || image.startsWith('https://'))) {
      return NextResponse.json({ url: image })
    }

    // Si viene como base64 data URI, subir a Cloudinary
    if (typeof image === 'string' && image.startsWith('data:')) {
      const uploadRes = await cloudinary.v2.uploader.upload(image, { folder: 'muebles-nico' })
      return NextResponse.json({ url: uploadRes.secure_url })
    }

    return NextResponse.json({ error: 'Formato de imagen no soportado' }, { status: 400 })
  } catch (error) {
    console.error('Error al subir imagen:', error)
    return NextResponse.json({ error: 'Error al subir imagen' }, { status: 500 })
  }
}
