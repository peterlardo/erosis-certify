import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const createSignatorySchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  function: z.string().optional().default(''),
  organization: z.string().optional().default(''),
  photo_url: z.string().optional().nullable(),
  signature_url: z.string().optional().nullable(),
  stamp_url: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
  valid_from: z.string().optional().nullable(),
  valid_until: z.string().optional().nullable(),
  center_id: z.string().uuid('Centre invalide'),
})

const updateSignatorySchema = createSignatorySchema.partial().omit({ center_id: true })

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { is_active } = req.query as Record<string, string>
    const conditions: string[] = ['s.center_id = $1']
    const params: unknown[] = [req.user!.center_id]
    let idx = 2

    if (is_active !== undefined) {
      conditions.push(`s.is_active = $${idx++}`)
      params.push(is_active === 'true')
    }

    const result = await query(
      `SELECT s.*, tc.name as center_name
       FROM signatories s
       LEFT JOIN training_centers tc ON tc.id = s.center_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY s.name`,
      params
    )
    res.json(result.rows)
  } catch (err) {
    console.error('List signatories error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des signataires' })
  }
})

router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      'SELECT * FROM signatories WHERE id = $1 AND center_id = $2',
      [req.params.id, req.user!.center_id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Signataire non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Get signatory error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du signataire' })
  }
})

router.post('/', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = createSignatorySchema.parse({ ...req.body, center_id: req.user!.center_id })
    const result = await query(
      `INSERT INTO signatories (center_id, name, function, organization, photo_url, signature_url, stamp_url, is_active, valid_from, valid_until)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [data.center_id, data.name, data.function, data.organization,
       data.photo_url || null, data.signature_url || null, data.stamp_url || null,
       data.is_active, data.valid_from || null, data.valid_until || null]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create signatory error:', err)
    res.status(500).json({ error: 'Erreur lors de la création du signataire' })
  }
})

router.put('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = updateSignatorySchema.parse(req.body)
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
      `UPDATE signatories SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${params.length - 1} AND center_id = $${params.length}
       RETURNING *`,
      params
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Signataire non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update signatory error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour du signataire' })
  }
})

router.delete('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE signatories SET is_active = false, updated_at = NOW()
       WHERE id = $1 AND center_id = $2 RETURNING *`,
      [req.params.id, req.user!.center_id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Signataire non trouvé' })
      return
    }
    res.json({ message: 'Signataire désactivé', id: result.rows[0].id })
  } catch (err) {
    console.error('Delete signatory error:', err)
    res.status(500).json({ error: 'Erreur lors de la désactivation du signataire' })
  }
})

export default router
