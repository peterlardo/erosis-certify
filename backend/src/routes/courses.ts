import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const createCourseSchema = z.object({
  code: z.string().min(1, 'Code requis'),
  title: z.string().min(1, 'Titre requis'),
  category_id: z.string().uuid('Catégorie invalide').optional(),
  description: z.string().optional(),
  duration: z.number().min(1, 'Durée requise'),
  duration_unit: z.string().default('heures'),
  mode: z.enum(['online', 'presentiel', 'hybride']).default('online'),
  level: z.string().optional(),
  pass_threshold: z.number().min(0).max(100).default(70),
  attendance_threshold: z.number().min(0).max(100).default(80),
  center_id: z.string().uuid('Centre invalide'),
})

const updateCourseSchema = createCourseSchema.partial().omit({ center_id: true })

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { center_id, search, status, page = '1', limit = '20' } = req.query as Record<string, string>
    const conditions: string[] = ['c.status != $1']
    const params: unknown[] = ['archived']
    let idx = 2

    const centerFilter = center_id || req.user!.center_id
    if (centerFilter) {
      conditions.push(`c.center_id = $${idx++}`)
      params.push(centerFilter)
    }
    if (search) {
      conditions.push(`(LOWER(c.title) LIKE $${idx} OR LOWER(c.code) LIKE $${idx})`)
      params.push(`%${search.toLowerCase()}%`)
      idx++
    }
    if (status) {
      conditions.push(`c.status = $${idx++}`)
      params.push(status)
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)
    const result = await query(
      `SELECT c.*, cat.name as category_name,
              (SELECT COUNT(*) FROM enrollments e JOIN course_sessions s ON s.id = e.session_id WHERE s.course_id = c.id) as learners_count
       FROM courses c
       LEFT JOIN course_categories cat ON cat.id = c.category_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY c.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )
    res.json(result.rows)
  } catch (err) {
    console.error('List courses error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des formations' })
  }
})

router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `SELECT c.*, cat.name as category_name,
              u1.first_name || ' ' || u1.last_name as pedagogical_manager_name,
              u2.first_name || ' ' || u2.last_name as main_trainer_name
       FROM courses c
       LEFT JOIN course_categories cat ON cat.id = c.category_id
       LEFT JOIN users u1 ON u1.id = c.pedagogical_manager_id
       LEFT JOIN users u2 ON u2.id = c.main_trainer_id
       WHERE c.id = $1`,
      [req.params.id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Formation non trouvée' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Get course error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération de la formation' })
  }
})

router.post('/', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = createCourseSchema.parse({ ...req.body, center_id: req.user!.center_id })
    const result = await query(
      `INSERT INTO courses (center_id, code, title, category_id, description, duration, duration_unit, mode, level, pass_threshold, attendance_threshold, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'active', $12)
       RETURNING *`,
      [data.center_id, data.code, data.title, data.category_id || null, data.description || '',
       data.duration, data.duration_unit, data.mode, data.level || '', data.pass_threshold, data.attendance_threshold, req.user!.id]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create course error:', err)
    res.status(500).json({ error: 'Erreur lors de la création de la formation' })
  }
})

router.put('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = updateCourseSchema.parse(req.body)
    const fields: string[] = []
    const params: unknown[] = []
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        params.push(value)
        fields.push(`${key} = $${params.length}`)
      }
    })
    if (fields.length === 0) {
      res.status(400).json({ error: 'Aucune donnée à mettre à jour' })
      return
    }
    params.push(req.params.id, req.user!.center_id)
    const result = await query(
      `UPDATE courses SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${params.length - 1} AND center_id = $${params.length}
       RETURNING *`,
      params
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Formation non trouvée' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update course error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la formation' })
  }
})

router.delete('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE courses SET status = 'archived', updated_at = NOW()
       WHERE id = $1 AND center_id = $2 RETURNING *`,
      [req.params.id, req.user!.center_id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Formation non trouvée' })
      return
    }
    res.json({ message: 'Formation archivée', id: result.rows[0].id })
  } catch (err) {
    console.error('Delete course error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'archivage de la formation' })
  }
})

export default router
