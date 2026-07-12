import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const elementSchema = z.object({
  id: z.string(),
  type: z.enum(['logo', 'text', 'dynamic', 'qr_code', 'image', 'line', 'shape', 'signature', 'stamp', 'seal', 'border', 'security_mask']),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  rotation: z.number().default(0),
  opacity: z.number().min(0).max(1).default(1),
  locked: z.boolean().default(false),
  visible: z.boolean().default(true),
  z_index: z.number().default(0),
  props: z.any().default({}),
})

const createTemplateSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  description: z.string().optional().default(''),
  orientation: z.enum(['landscape', 'portrait']).default('landscape'),
  width: z.number().default(1120),
  height: z.number().default(792),
  background_color: z.string().default('#FFFFFF'),
  background_url: z.string().optional().nullable(),
  elements: z.array(elementSchema).default([]),
  center_id: z.string().uuid('Centre invalide'),
})

const updateTemplateSchema = createTemplateSchema.partial().omit({ center_id: true })

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { center_id } = req.query as Record<string, string>
    const conditions: string[] = ["ct.status != 'archived'"]
    const params: unknown[] = []
    let idx = 1

    const centerFilter = center_id || req.user!.center_id
    if (centerFilter) {
      conditions.push(`ct.center_id = $${idx++}`)
      params.push(centerFilter)
    }

    const result = await query(
      `SELECT ct.*, u.first_name || ' ' || u.last_name as created_by_name
       FROM certificate_templates ct
       LEFT JOIN users u ON u.id = ct.created_by
       WHERE ${conditions.join(' AND ')}
       ORDER BY ct.created_at DESC`,
      params
    )
    res.json(result.rows)
  } catch (err) {
    console.error('List templates error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des modèles' })
  }
})

router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `SELECT ct.*, u.first_name || ' ' || u.last_name as created_by_name
       FROM certificate_templates ct
       LEFT JOIN users u ON u.id = ct.created_by
       WHERE ct.id = $1`,
      [req.params.id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Modèle non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Get template error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du modèle' })
  }
})

router.post('/', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = createTemplateSchema.parse({ ...req.body, center_id: req.user!.center_id })
    const result = await query(
      `INSERT INTO certificate_templates (center_id, name, description, orientation, width, height, background_color, background_url, elements, status, version, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active', 1, $10)
       RETURNING *`,
      [data.center_id, data.name, data.description, data.orientation, data.width, data.height,
       data.background_color, data.background_url || null, JSON.stringify(data.elements), req.user!.id]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Create template error:', err)
    res.status(500).json({ error: 'Erreur lors de la création du modèle' })
  }
})

router.put('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const data = updateTemplateSchema.parse(req.body)
    const fields: string[] = []
    const params: unknown[] = []

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        params.push(key === 'elements' ? JSON.stringify(value) : value)
        fields.push(`${key} = $${params.length}`)
      }
    })

    if (fields.length === 0) {
      res.status(400).json({ error: 'Aucune donnée à mettre à jour' })
      return
    }

    params.push(req.params.id, req.user!.center_id)
    const result = await query(
      `UPDATE certificate_templates SET ${fields.join(', ')}, version = version + 1, updated_at = NOW()
       WHERE id = $${params.length - 1} AND center_id = $${params.length}
       RETURNING *`,
      params
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Modèle non trouvé' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Update template error:', err)
    res.status(500).json({ error: 'Erreur lors de la mise à jour du modèle' })
  }
})

router.delete('/:id', authenticate, authorize('super_admin', 'admin'), async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE certificate_templates SET status = 'archived', updated_at = NOW()
       WHERE id = $1 AND center_id = $2 RETURNING *`,
      [req.params.id, req.user!.center_id]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Modèle non trouvé' })
      return
    }
    res.json({ message: 'Modèle archivé', id: result.rows[0].id })
  } catch (err) {
    console.error('Delete template error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'archivage du modèle' })
  }
})

export default router
