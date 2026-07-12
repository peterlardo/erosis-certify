import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const updateSettingsSchema = z.object({
  key: z.string().min(1, 'Clé requise'),
  value: z.unknown(),
})

const updateCenterSchema = z.object({
  name: z.string().min(1, 'Nom requis').optional(),
  company: z.string().optional(),
  slogan: z.string().optional(),
  logo_url: z.string().optional(),
  primary_color: z.string().optional(),
  secondary_color: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  email: z.string().email('Email invalide').optional(),
  training_email: z.string().email('Email invalide').optional(),
  website: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  legal_notice: z.string().optional(),
})

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      'SELECT key, value FROM system_settings WHERE center_id = $1 ORDER BY key',
      [req.user!.center_id]
    )
    const settings: Record<string, unknown> = {}
    for (const row of result.rows) {
      settings[row.key] = row.value
    }
    res.json(settings)
  } catch (err) {
    console.error('Get settings error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des paramètres' })
  }
})

router.put('/', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = updateSettingsSchema.parse(req.body)
    const result = await query(
      `INSERT INTO system_settings (center_id, key, value)
       VALUES ($1, $2, $3)
       ON CONFLICT (center_id, key) DO UPDATE SET value = $3, updated_at = NOW()
       RETURNING *`,
      [req.user!.center_id, data.key, typeof data.value === 'string' ? data.value : JSON.stringify(data.value)]
    )
    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update settings error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour des paramètres' })
  }
})

router.get('/center', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query('SELECT * FROM training_centers WHERE id = $1', [req.user!.center_id])
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Centre non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Get center error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du centre' })
  }
})

router.put('/center', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = updateCenterSchema.parse(req.body)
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

    params.push(req.user!.center_id)
    const result = await query(
      `UPDATE training_centers SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${params.length} RETURNING *`,
      params
    )
    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update center error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour du centre' })
  }
})

export default router
