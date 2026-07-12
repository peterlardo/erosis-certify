import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const markAttendanceSchema = z.object({
  session_id: z.string().uuid('Session invalide'),
  learner_id: z.string().uuid('Apprenant invalide'),
  status: z.enum(['present', 'absent', 'retard', 'excusé']),
  date: z.string().datetime('Date de séance invalide').optional(),
  arrival_time: z.string().optional().nullable(),
  departure_time: z.string().optional().nullable(),
})

const batchAttendanceSchema = z.object({
  session_id: z.string().uuid('Session invalide'),
  date: z.string().datetime('Date de séance invalide').optional(),
  records: z.array(z.object({
    learner_id: z.string().uuid('Apprenant invalide'),
    status: z.enum(['present', 'absent', 'retard', 'excusé']),
    arrival_time: z.string().optional().nullable(),
    departure_time: z.string().optional().nullable(),
  })),
})

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { session_id, date } = req.query as Record<string, string>

    if (!session_id) {
      res.status(400).json({ error: 'Paramètre session_id requis' })
      return
    }

    const conditions: string[] = ['a.session_id = $1']
    const params: unknown[] = [session_id]
    let idx = 2

    if (date) {
      conditions.push(`a.date = $${idx++}`)
      params.push(date)
    }

    if (req.user!.role !== 'admin') {
      conditions.push(`c.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const result = await query(
      `SELECT a.*, l.matricule, l.last_name as learner_last_name, l.first_name as learner_first_name, l.email as learner_email
       FROM attendance a
       JOIN learners l ON l.id = a.learner_id
       JOIN course_sessions s ON s.id = a.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY l.last_name, l.first_name`,
      params
    )

    res.json({ data: result.rows })
  } catch (err) {
    console.error('Get attendance error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des présences' })
  }
})

router.post('/', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const data = markAttendanceSchema.parse(req.body)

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

    const enrollment = await query(
      `SELECT id FROM enrollments
       WHERE session_id = $1 AND learner_id = $2 AND status IN ('pending', 'confirmed')`,
      [data.session_id, data.learner_id]
    )
    if (enrollment.rows.length === 0) {
      res.status(400).json({ error: 'Cet apprenant n\'est pas inscrit à cette session' })
      return
    }

    const dateValue = data.date || new Date().toISOString()

    const statusMap: Record<string, string> = { 'retard': 'present', 'excusé': 'justified' }
    const dbStatus = statusMap[data.status] || data.status

    const result = await query(
      `INSERT INTO attendance (session_id, learner_id, status, date, arrival_time, departure_time)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (session_id, learner_id, date)
       DO UPDATE SET status = $3, arrival_time = $5, departure_time = $6
       RETURNING *`,
      [data.session_id, data.learner_id, dbStatus, dateValue, data.arrival_time, data.departure_time]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Mark attendance error:', err)
    res.status(500).json({ error: 'Erreur lors du marquage de présence' })
  }
})

router.post('/batch', authenticate, authorize('admin', 'manager', 'pedagogue'), async (req: AuthRequest, res) => {
  try {
    const data = batchAttendanceSchema.parse(req.body)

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

    const dateValue = data.date || new Date().toISOString()
    const results: unknown[] = []
    const errors: { learner_id: string; error: string }[] = []

    for (const record of data.records) {
      try {
        const statusMap: Record<string, string> = { 'retard': 'present', 'excusé': 'justified' }
        const dbStatus = statusMap[record.status] || record.status

        const result = await query(
          `INSERT INTO attendance (session_id, learner_id, status, date, arrival_time, departure_time)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (session_id, learner_id, date)
           DO UPDATE SET status = $3, arrival_time = $5, departure_time = $6
           RETURNING *`,
          [data.session_id, record.learner_id, dbStatus, dateValue, record.arrival_time, record.departure_time]
        )
        results.push(result.rows[0])
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Erreur inconnue'
        errors.push({ learner_id: record.learner_id, error: message })
      }
    }

    res.status(201).json({
      message: `${results.length} présence(s) enregistrée(s)`,
      data: results,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Batch attendance error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement des présences' })
  }
})

export default router
