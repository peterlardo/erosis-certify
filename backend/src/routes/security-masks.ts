import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const createMaskSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  type: z.enum(['guilloche', 'watermark', 'microtext', 'rosette', 'anti_copy', 'secure_background', 'holographic', 'digital_seal', 'border']),
  settings: z.any().default({}),
  is_active: z.boolean().default(true),
  center_id: z.string().uuid('Centre invalide'),
})

const updateMaskSchema = createMaskSchema.partial().omit({ center_id: true })

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { is_active, center_id } = req.query as Record<string, string>
    const conditions: string[] = ['sm.center_id = $1']
    const params: unknown[] = [center_id || req.user!.center_id]

    if (is_active !== undefined) {
      conditions.push(`sm.is_active = $${params.length + 1}`)
      params.push(is_active === 'true')
    }

    const result = await query(
      `SELECT sm.*, u.first_name || ' ' || u.last_name as created_by_name
       FROM security_masks sm
       LEFT JOIN users u ON u.id = sm.created_by
       WHERE ${conditions.join(' AND ')}
       ORDER BY sm.created_at DESC`,
      params
    )

    res.json(result.rows)
  } catch (err) {
    console.error('List masks error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des masques' })
  }
})

router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      'SELECT * FROM security_masks WHERE id = $1 AND center_id = $2',
      [req.params.id, req.user!.center_id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Masque non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Get mask error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du masque' })
  }
})

router.post('/', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const parsed = createMaskSchema.parse({ ...req.body, center_id: req.user!.center_id })
    const result = await query(
      `INSERT INTO security_masks (center_id, name, type, settings, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [parsed.center_id, parsed.name, parsed.type, JSON.stringify(parsed.settings), parsed.is_active, req.user!.id]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create mask error:', err)
    res.status(500).json({ error: 'Erreur lors de la création du masque' })
  }
})

router.put('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const parsed = updateMaskSchema.parse(req.body)
    const fields: string[] = []
    const params: unknown[] = []

    Object.entries(parsed).forEach(([key, value]) => {
      if (value !== undefined) {
        params.push(key === 'settings' ? JSON.stringify(value) : value)
        fields.push(`${key} = $${params.length}`)
      }
    })

    if (fields.length === 0) {
      res.status(400).json({ error: 'Aucune donnée à mettre à jour' })
      return
    }

    params.push(req.params.id, req.user!.center_id)
    const result = await query(
      `UPDATE security_masks SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${params.length - 1} AND center_id = $${params.length}
       RETURNING *`,
      params
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Masque non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update mask error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour du masque' })
  }
})

router.patch('/:id/toggle', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE security_masks SET is_active = NOT is_active, updated_at = NOW()
       WHERE id = $1 AND center_id = $2
       RETURNING *`,
      [req.params.id, req.user!.center_id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Masque non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Toggle mask error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'activation/désactivation du masque' })
  }
})

export default router
