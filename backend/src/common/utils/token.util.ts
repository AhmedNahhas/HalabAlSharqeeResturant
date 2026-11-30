import { createHash, randomBytes } from 'crypto'

export function generateOrderAccessToken(): string {
  return randomBytes(24).toString('hex')
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}