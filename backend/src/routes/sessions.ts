import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const createSessionSchema = z.object({
  course_id: z.string().uuid('Formation invalide'),
  reference: z.string().min(1, 'Référence requise'),
  date_debut: z.string().datetime('Date de début invalide'),
  date_fin: z.string().datetime('Date de fin invalide'),
  lieu: z.string().optional().default(''),
  capacity: z.number().int().min(1).optional(),
  visio_link: z.string().optional().nullable(),
  status: z.enum(['planifiee', 'en_cours', 'terminee', 'annulee']).default('planifiee'),
  notes: z.string().optional().default(''),
})

const updateSessionSchema = createSessionSchema.partial()
const updateStatusSchema = z.object({
  status: z.enum(['planifiee', 'en_cours', 'terminee', 'annulee']),
})

const statusMap: Record<string, string> = {
  planifiee: 'planned',
  en_cours: 'in_progress',
  terminee: 'completed',
  annulee: 'cancelled',
}
const revStatusMap: Record<string, string> = {
  planned: 'planifiee',
  in_progress: 'en_cours',
  completed: 'terminee',
  cancelled: 'annulee',
}

function mapSession(row: any) {
  if (row.status) row.status = revStatusMap[row.status] || row.status
  return row
}

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { status, course_id, date_debut, date_fin, page = '1', limit = '20' } = req.query as Record<string, string>
    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (status) {
      conditions.push(`s.status = $${idx++}`)
      params.push(statusMap[status] || status)
    }

    if (course_id) {
      conditions.push(`s.course_id = $${idx++}`)
      params.push(course_id)
    }

    if (date_debut) {
      conditions.push(`s.start_date >= $${idx++}`)
      params.push(date_debut)
    }

    if (date_fin) {
      conditions.push(`s.end_date <= $${idx++}`)
      params.push(date_fin)
    }

    if (req.user!.role !== 'admin') {
      conditions.push(`c.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM course_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT s.*, c.title as course_title, c.code as course_code,
       (SELECT COUNT(*) FROM enrollments e WHERE e.session_id = s.id AND e.status != 'cancelled') as enrollment_count
       FROM course_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY s.start_date DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: result.rows.map(mapSession),
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List sessions error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des sessions' })
  }
})

router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT s.*, c.title as course_title, c.code as course_code, c.description as course_description,
       (SELECT COUNT(*) FROM enrollments e WHERE e.session_id = s.id AND e.status != 'cancelled') as enrollment_count,
       (SELECT COUNT(*) FROM enrollments e WHERE e.session_id = s.id AND e.status = 'confirmed') as confirmed_count
       FROM course_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE s.id = $1`,
      [req.params.id]
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Session non trouvée' })
      return
    }

    res.json(mapSession(result.rows[0]))
  } catch (err) {
    console.error('Get session error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération de la session' })
  }
})

router.post('/', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = createSessionSchema.parse(req.body)

    const course = await query('SELECT * FROM courses WHERE id = $1 AND archived = false', [data.course_id])
    if (course.rows.length === 0) {
      res.status(404).json({ error: 'Formation non trouvée' })
      return
    }

    if (req.user!.role !== 'admin' && course.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const dbStatus = statusMap[data.status] || data.status
    const result = await query(
      `INSERT INTO course_sessions (course_id, reference, start_date, end_date, location, capacity, visio_link, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [data.course_id, data.reference, data.date_debut, data.date_fin, data.lieu, data.capacity, data.visio_link, dbStatus, data.notes]
    )

    res.status(201).json(mapSession(result.rows[0]))
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create session error:', err)
    res.status(500).json({ error: 'Erreur lors de la création de la session' })
  }
})

router.put('/:id', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = updateSessionSchema.parse(req.body)

    const existing = await query(
      `SELECT s.*, c.center_id FROM course_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE s.id = $1`,
      [req.params.id]
    )
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Session non trouvée' })
      return
    }
    if (req.user!.role !== 'admin' && existing.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const columnMap: Record<string, string> = {
      date_debut: 'start_date',
      date_fin: 'end_date',
      lieu: 'location',
      visio_link: 'visio_link',
      status: 'status',
      notes: 'notes',
      reference: 'reference',
      capacity: 'capacity',
    }

    const fields: string[] = []
    const dbParams: unknown[] = []
    let paramIdx = 1

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        let dbVal = value
        if (key === 'status') dbVal = statusMap[value as string] || value
        fields.push(`${columnMap[key] || key} = $${paramIdx++}`)
        dbParams.push(dbVal)
      }
    }

    if (fields.length === 0) {
      res.json(mapSession(existing.rows[0]))
      return
    }

    fields.push(`updated_at = NOW()`)
    dbParams.push(req.params.id)

    const result = await query(
      `UPDATE course_sessions SET ${fields.join(', ')} WHERE id = $${paramIdx}
       RETURNING *`,
      dbParams
    )

    res.json(mapSession(result.rows[0]))
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update session error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la session' })
  }
})

router.patch('/:id/status', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const { status } = updateStatusSchema.parse(req.body)

    const existing = await query(
      `SELECT s.*, c.center_id FROM course_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE s.id = $1`,
      [req.params.id]
    )
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Session non trouvée' })
      return
    }
    if (req.user!.role === 'pedagogue' && req.user!.center_id !== existing.rows[0].center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const dbStatus = statusMap[status] || status
    const result = await query(
      `UPDATE course_sessions SET status = $1, updated_at = NOW() WHERE id = $2
       RETURNING *`,
      [dbStatus, req.params.id]
    )

    res.json(mapSession(result.rows[0]))
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update session status error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' })
  }
})

export default router
