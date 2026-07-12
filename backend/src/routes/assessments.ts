import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const createAssessmentSchema = z.object({
  session_id: z.string().uuid('Session invalide'),
  learner_id: z.string().uuid('Apprenant invalide'),
  theoretical_grade: z.number().min(0).max(20).optional().nullable(),
  practical_grade: z.number().min(0).max(20).optional().nullable(),
  appreciation: z.string().optional().default(''),
  mention: z.string().optional().nullable(),
  status: z.enum(['admitted', 'non_admitted']).optional().nullable(),
  trainer_observations: z.string().optional().nullable(),
})

const updateAssessmentSchema = z.object({
  theoretical_grade: z.number().min(0).max(20).optional().nullable(),
  practical_grade: z.number().min(0).max(20).optional().nullable(),
  appreciation: z.string().optional(),
  mention: z.string().optional().nullable(),
  status: z.enum(['admitted', 'non_admitted']).optional().nullable(),
  trainer_observations: z.string().optional().nullable(),
  pedagogical_validation: z.boolean().optional(),
  validated_by: z.string().uuid().optional().nullable(),
})

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { session_id, learner_id, page = '1', limit = '50' } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (session_id) {
      conditions.push(`a.session_id = $${idx++}`)
      params.push(session_id)
    }

    if (learner_id) {
      conditions.push(`a.learner_id = $${idx++}`)
      params.push(learner_id)
    }

    if (req.user!.role !== 'admin') {
      conditions.push(`c.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM assessments a
       JOIN course_sessions s ON s.id = a.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT a.*, l.matricule, l.last_name as learner_last_name, l.first_name as learner_first_name,
       s.reference as session_reference, s.start_date, s.end_date,
       u.last_name as validateur_last_name, u.first_name as validateur_first_name
       FROM assessments a
       JOIN learners l ON l.id = a.learner_id
       JOIN course_sessions s ON s.id = a.session_id
       JOIN courses c ON c.id = s.course_id
       LEFT JOIN users u ON u.id = a.validated_by
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List assessments error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des évaluations' })
  }
})

router.post('/', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const data = createAssessmentSchema.parse(req.body)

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

    const existing = await query(
      `SELECT id FROM assessments WHERE session_id = $1 AND learner_id = $2`,
      [data.session_id, data.learner_id]
    )
    if (existing.rows.length > 0) {
      const result = await query(
        `UPDATE assessments SET theoretical_grade = $1, practical_grade = $2, appreciation = $3, mention = $4, trainer_observations = $5, updated_at = NOW()
         WHERE id = $6 RETURNING *`,
        [data.theoretical_grade, data.practical_grade, data.appreciation, data.mention, data.trainer_observations, existing.rows[0].id]
      )
      res.json(result.rows[0])
      return
    }

    const result = await query(
      `INSERT INTO assessments (session_id, learner_id, theoretical_grade, practical_grade, appreciation, mention, status, trainer_observations, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [data.session_id, data.learner_id, data.theoretical_grade, data.practical_grade,
       data.appreciation, data.mention, data.status || null, data.trainer_observations, req.user!.id]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create assessment error:', err)
    res.status(500).json({ error: 'Erreur lors de la création de l\'évaluation' })
  }
})

router.put('/:id', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const data = updateAssessmentSchema.parse(req.body)

    const existing = await query(
      `SELECT a.*, s.course_id FROM assessments a
       JOIN course_sessions s ON s.id = a.session_id
       WHERE a.id = $1`,
      [req.params.id]
    )
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Évaluation non trouvée' })
      return
    }

    const fields: string[] = []
    const params: unknown[] = []
    let idx = 1

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = $${idx++}`)
        params.push(value)
      }
    }

    if (fields.length === 0) {
      res.json(existing.rows[0])
      return
    }

    fields.push(`updated_at = NOW()`)
    params.push(req.params.id)

    const result = await query(
      `UPDATE assessments SET ${fields.join(', ')} WHERE id = $${idx}
       RETURNING *`,
      params
    )

    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update assessment error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'évaluation' })
  }
})

router.patch('/:id/validate', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE assessments SET pedagogical_validation = true, validated_by = $1, validated_at = NOW(), updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [req.user!.id, req.params.id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Évaluation non trouvée' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Validate assessment error:', err)
    res.status(500).json({ error: 'Erreur lors de la validation' })
  }
})

export default router
