import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'erosis-certify-secret-key-change-in-production'

export interface AuthRequest extends Request {
  user?: {
    id: string
    email: string
    role: string
    center_id: string
  }
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    res.status(401).json({ error: 'Token requis' })
    return
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthRequest['user']
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ error: 'Token invalide ou expiré' })
  }
}

export function authorize(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Non authentifié' })
      return
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }
    next()
  }
}

export function generateToken(user: { id: string; email: string; role: string; center_id: string }): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '24h' })
}
