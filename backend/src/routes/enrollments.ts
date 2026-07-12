import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const enrollmentStatusMap: Record<string, string> = {
  'inscrit': 'pending',
  'confirme': 'confirmed',
  'termine': 'confirmed',
  'abandon': 'cancelled',
  'annule': 'cancelled',
}

const createEnrollmentSchema = z.object({
  session_id: z.string().uuid('Session invalide'),
  learner_id: z.string().uuid('Apprenant invalide'),
  status: z.enum(['inscrit', 'confirme', 'termine', 'abandon', 'annule']).default('inscrit'),
})

const updateStatusSchema = z.object({
  status: z.enum(['inscrit', 'confirme', 'termine', 'abandon', 'annule']),
})

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { session_id, learner_id, status, page = '1', limit = '50' } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (session_id) {
      conditions.push(`e.session_id = $${idx++}`)
      params.push(session_id)
    }

    if (learner_id) {
      conditions.push(`e.learner_id = $${idx++}`)
      params.push(learner_id)
    }

    if (status) {
      conditions.push(`e.status = $${idx++}`)
      params.push(status)
    }

    if (req.user!.role !== 'admin') {
      conditions.push(`c.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM enrollments e
       JOIN learners l ON l.id = e.learner_id
       JOIN course_sessions s ON s.id = e.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT e.*, l.matricule, l.last_name as learner_last_name, l.first_name as learner_first_name, l.email as learner_email,
       s.reference as session_reference, s.start_date, s.end_date, c.title as course_title
       FROM enrollments e
       JOIN learners l ON l.id = e.learner_id
       JOIN course_sessions s ON s.id = e.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY e.enrolled_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List enrollments error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des inscriptions' })
  }
})

router.post('/', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = createEnrollmentSchema.parse(req.body)

    const session = await query(
      `SELECT s.*, c.center_id FROM course_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE s.id = $1`,
      [data.session_id]
    )
    if (session.rows.length === 0) {
      res.status(404).json({ error: 'Session non trouvée' })
      return
    }

    if (req.user!.role !== 'admin' && session.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const learner = await query('SELECT id FROM learners WHERE id = $1', [data.learner_id])
    if (learner.rows.length === 0) {
      res.status(404).json({ error: 'Apprenant non trouvé' })
      return
    }

    const existing = await query(
      'SELECT id FROM enrollments WHERE session_id = $1 AND learner_id = $2 AND status != \'cancelled\'',
      [data.session_id, data.learner_id]
    )
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'Cet apprenant est déjà inscrit à cette session' })
      return
    }

    const result = await query(
      `INSERT INTO enrollments (session_id, learner_id, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [data.session_id, data.learner_id, enrollmentStatusMap[data.status] || data.status]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create enrollment error:', err)
    res.status(500).json({ error: 'Erreur lors de la création de l\'inscription' })
  }
})

router.patch('/:id/status', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const { status } = updateStatusSchema.parse(req.body)

    const existing = await query(
      `SELECT e.*, s.course_id, c.center_id FROM enrollments e
       JOIN course_sessions s ON s.id = e.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE e.id = $1`,
      [req.params.id]
    )
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Inscription non trouvée' })
      return
    }

    if (req.user!.role !== 'admin' && existing.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const result = await query(
      `UPDATE enrollments SET status = $1 WHERE id = $2
       RETURNING *`,
      [enrollmentStatusMap[status] || status, req.params.id]
    )

    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update enrollment status error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' })
  }
})

export default router
