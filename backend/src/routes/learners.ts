import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const createLearnerSchema = z.object({
  last_name: z.string().min(1, 'Nom requis'),
  first_name: z.string().min(1, 'Prénom requis'),
  email: z.string().email('Email invalide').optional().nullable(),
  phone: z.string().optional().nullable(),
  date_naissance: z.string().optional().nullable(),
  sexe: z.enum(['M', 'F', 'Autre']).optional().nullable(),
  adresse: z.string().optional().nullable(),
  centre_interet: z.string().optional().nullable(),
  niveau_etude: z.string().optional().nullable(),
  situation_professionnelle: z.string().optional().nullable(),
  center_id: z.string().uuid('Centre invalide'),
  notes: z.string().optional().default(''),
})

const updateLearnerSchema = createLearnerSchema.partial().omit({ center_id: true })

const importLearnersSchema = z.object({
  learners: z.array(z.object({
    last_name: z.string().min(1),
    first_name: z.string().min(1),
    email: z.string().email().optional().nullable(),
    phone: z.string().optional().nullable(),
    date_naissance: z.string().optional().nullable(),
    sexe: z.enum(['M', 'F', 'Autre']).optional().nullable(),
    adresse: z.string().optional().nullable(),
    centre_interet: z.string().optional().nullable(),
    niveau_etude: z.string().optional().nullable(),
    situation_professionnelle: z.string().optional().nullable(),
  })),
  center_id: z.string().uuid('Centre invalide'),
})

function generateMatricule(centerId: string): string {
  const prefix = centerId.slice(0, 4).toUpperCase()
  const timestamp = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `MAT-${prefix}-${timestamp}${rand}`
}

router.get('/export', authenticate, async (req: AuthRequest, res) => {
  try {
    const { center_id } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (center_id) {
      conditions.push(`center_id = $${idx++}`)
      params.push(center_id)
    } else if (req.user!.role !== 'admin') {
      conditions.push(`center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const result = await query(
      `SELECT * FROM learners WHERE ${conditions.join(' AND ')} ORDER BY last_name, first_name`,
      params
    )

    res.json({ data: result.rows, count: result.rows.length })
  } catch (err) {
    console.error('Export learners error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'export des apprenants' })
  }
})

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { search, center_id, page = '1', limit = '20' } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (center_id) {
      conditions.push(`l.center_id = $${idx++}`)
      params.push(center_id)
    } else if (req.user!.role !== 'admin') {
      conditions.push(`l.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    if (search) {
      conditions.push(`(LOWER(l.last_name) LIKE $${idx} OR LOWER(l.first_name) LIKE $${idx} OR LOWER(l.email) LIKE $${idx} OR LOWER(l.matricule) LIKE $${idx})`)
      params.push(`%${search.toLowerCase()}%`)
      idx++
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM learners l WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT l.*, c.name as center_name
       FROM learners l
       LEFT JOIN training_centers c ON c.id = l.center_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY l.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List learners error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des apprenants' })
  }
})

router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT l.*, c.name as center_name
       FROM learners l
       LEFT JOIN training_centers c ON c.id = l.center_id
       WHERE l.id = $1`,
      [req.params.id]
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Apprenant non trouvé' })
      return
    }

    res.json(result.rows[0])
  } catch (err) {
    console.error('Get learner error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'apprenant' })
  }
})

router.post('/', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = createLearnerSchema.parse(req.body)

    if (req.user!.role !== 'admin' && data.center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const matricule = generateMatricule(data.center_id)

    const result = await query(
      `INSERT INTO learners (matricule, last_name, first_name, email, phone, date_naissance, sexe, adresse, centre_interet, niveau_etude, situation_professionnelle, center_id, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        matricule, data.last_name, data.first_name, data.email, data.phone,
        data.date_naissance, data.sexe, data.adresse, data.centre_interet,
        data.niveau_etude, data.situation_professionnelle, data.center_id, data.notes,
      ]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create learner error:', err)
    res.status(500).json({ error: 'Erreur lors de la création de l\'apprenant' })
  }
})

router.put('/:id', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = updateLearnerSchema.parse(req.body)

    const existing = await query('SELECT * FROM learners WHERE id = $1', [req.params.id])
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Apprenant non trouvé' })
      return
    }

    if (req.user!.role !== 'admin' && existing.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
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
      `UPDATE learners SET ${fields.join(', ')} WHERE id = $${idx}
       RETURNING *`,
      params
    )

    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update learner error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'apprenant' })
  }
})

router.post('/import', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = importLearnersSchema.parse(req.body)

    if (req.user!.role !== 'admin' && data.center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const imported: unknown[] = []
    const errors: { index: number; error: string }[] = []

    for (let i = 0; i < data.learners.length; i++) {
      const learner = data.learners[i]
      try {
        const matricule = generateMatricule(data.center_id)
        const result = await query(
          `INSERT INTO learners (matricule, last_name, first_name, email, phone, date_naissance, sexe, adresse, centre_interet, niveau_etude, situation_professionnelle, center_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           RETURNING id, matricule, last_name, first_name, email`,
          [
            matricule, learner.last_name, learner.first_name, learner.email, learner.phone,
            learner.date_naissance, learner.sexe, learner.adresse, learner.centre_interet,
            learner.niveau_etude, learner.situation_professionnelle, data.center_id,
          ]
        )
        imported.push(result.rows[0])
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Erreur inconnue'
        errors.push({ index: i, error: message })
      }
    }

    await query(
      `INSERT INTO import_jobs (center_id, type, filename, total_rows, success_rows, error_rows, errors, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [data.center_id, 'learners', 'api_import', data.learners.length, imported.length, errors.length,
       errors.length > 0 ? JSON.stringify(errors) : null, 'completed', req.user!.id]
    )

    res.status(201).json({
      message: `${imported.length} apprenant(s) importé(s) avec succès`,
      imported: imported.length,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Import learners error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'import des apprenants' })
  }
})

export default router
