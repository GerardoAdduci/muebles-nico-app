import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'secret'

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateToken(userId: string, role?: string): string {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): { userId: string; role?: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; role?: string }
  } catch {
    return null
  }
}

export function parseUserId(headerValue: string | null): string | null {
  if (!headerValue) return null

  // Si parece un JWT (contiene dos puntos), intenta verificarlo
  if (headerValue.split('.').length === 3) {
    const verified = verifyToken(headerValue)
    if (verified && verified.userId) return verified.userId
  }

  // Si no, asumimos que el header ya trae el userId directamente
  return headerValue
}

export function parseUserFromHeader(headerValue: string | null): { userId: string; role?: string } | null {
  if (!headerValue) return null
  if (headerValue.split('.').length === 3) {
    const verified = verifyToken(headerValue)
    if (verified && verified.userId) return verified
  }
  return null
}
