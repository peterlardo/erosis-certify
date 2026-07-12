import type { Request, Response, NextFunction } from 'express'
import { query } from '../db.js'

export async function auditLog(
  userId: string | null,
  userRole: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null,
  ipAddress: string,
  userAgent: string,
  result: string = 'success'
) {
  try {
    await query(
      `INSERT INTO audit_logs (user_id, user_role, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent, result)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [userId, userRole, action, entityType, entityId, oldValues ? JSON.stringify(oldValues) : null, newValues ? JSON.stringify(newValues) : null, ipAddress, userAgent, result]
    )
  } catch (err) {
    console.error('Audit log error:', err)
  }
}

export function auditMiddleware(action: string, entityType: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const oldJson = res.json.bind(res)
    res.json = function (body: unknown) {
      auditLog(
        (req as any).user?.id || null,
        (req as any).user?.role || null,
        action,
        entityType,
        String(req.params?.id || '') || ((body as Record<string, unknown>)?.id as string) || null,
        null,
        body as Record<string, unknown> || null,
        req.ip || '',
        req.headers['user-agent'] || '',
        res.statusCode < 400 ? 'success' : 'error'
      )
      return oldJson(body)
    }
    next()
  }
}
