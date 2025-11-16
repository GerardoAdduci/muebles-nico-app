// Ambient declarations to help the TS server and editor resolve external modules
declare module 'next/server' {
  export type NextRequest = any
  export type NextResponse = any
  export const NextResponse: any
  export const NextRequest: any
}

declare module '@/lib/auth' {
  export function parseUserId(headerValue: any): string | null
  export function parseUserFromHeader(headerValue: any): { userId: string; role?: string } | null
  export function hashPassword(password: string): Promise<string>
  export function verifyPassword(password: string, hash: string): Promise<boolean>
  export function generateToken(userId: string, role?: string): string
  export function verifyToken(token: string): { userId: string; role?: string } | null
}

// Fallback for stripe apiVersion literal mismatches in editor temporary files
declare module 'stripe' {
  const Stripe: any
  export default Stripe
}

declare module 'jsonwebtoken' {
  const jwt: any
  export default jwt
}

declare module 'mercadopago' {
  const mp: any
  export default mp
}
