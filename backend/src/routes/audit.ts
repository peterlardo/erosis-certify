import { Router } from 'express'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

router.get('/', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const {
      user_id,
      action,
      entity_type,
      entity_id,
      result,
      date_debut,
      date_fin,
      page = '1',
      limit = '50',
    } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (user_id) {
      conditions.push(`a.user_id = $${idx++}`)
      params.push(user_id)
    }

    if (action) {
      conditions.push(`a.action = $${idx++}`)
      params.push(action)
    }

    if (entity_type) {
      conditions.push(`a.entity_type = $${idx++}`)
      params.push(entity_type)
    }

    if (entity_id) {
      conditions.push(`a.entity_id = $${idx++}`)
      params.push(entity_id)
    }

    if (result) {
      conditions.push(`a.result = $${idx++}`)
      params.push(result)
    }

    if (date_debut) {
      conditions.push(`a.created_at >= $${idx++}`)
      params.push(date_debut)
    }

    if (date_fin) {
      conditions.push(`a.created_at <= $${idx++}`)
      params.push(date_fin)
    }

    if (req.user!.role !== 'admin') {
      conditions.push(`(a.user_id = $${idx} OR a.user_role IN ('manager', 'pedagogue'))`)
      params.push(req.user!.id)
      idx++
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM audit_logs a WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const resultQuery = await query(
      `SELECT a.*, u.last_name as user_last_name, u.first_name as user_first_name, u.email as user_email
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.user_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: resultQuery.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List audit logs error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des journaux d\'audit' })
  }
})

export default router
