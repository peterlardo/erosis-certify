import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'
import multer from 'multer'
import path from 'path'
import crypto from 'crypto'
import fs from 'fs/promises'
import { fileURLToPath } from 'url'

const router = Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadDir = path.join(__dirname, '../../uploads')
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.csv', '.json', '.xlsx', '.xls']
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) {
      cb(null, true)
    } else {
      cb(new Error('Format de fichier non supporté. Utilisez CSV, JSON ou Excel.'))
    }
  },
})

const importTypeSchema = z.object({
  type: z.enum(['learners', 'enrollments', 'assessments']),
})

router.post('/upload', authenticate, authorize('admin', 'manager'), upload.single('file'), async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Fichier requis' })
      return
    }

    const typeResult = importTypeSchema.safeParse(req.body)
    if (!typeResult.success) {
      await fs.unlink(req.file.path).catch(() => {})
      res.status(400).json({ error: 'Type d\'import invalide', details: typeResult.error.issues })
      return
    }

    const importType = typeResult.data.type

    const job = await query(
      `INSERT INTO import_jobs (center_id, type, filename, total_rows, success_rows, error_rows, errors, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [req.user!.center_id, importType, req.file.originalname, 0, 0, 0, null, 'pending', req.user!.id]
    )

    res.status(201).json({
      message: 'Fichier téléchargé avec succès',
      job: job.rows[0],
    })
  } catch (err) {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ error: err.message })
      return
    }
    console.error('Upload import error:', err)
    res.status(500).json({ error: 'Erreur lors du téléchargement du fichier' })
  }
})

router.get('/jobs', authenticate, async (req: AuthRequest, res) => {
  try {
    const { page = '1', limit = '20' } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (req.user!.role !== 'admin') {
      conditions.push(`j.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM import_jobs j WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT j.*, u.last_name as user_last_name, u.first_name as user_first_name
       FROM import_jobs j
       LEFT JOIN users u ON u.id = j.created_by
       WHERE ${conditions.join(' AND ')}
       ORDER BY j.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List import jobs error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des imports' })
  }
})

router.get('/jobs/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const conditions: string[] = ['j.id = $1']
    const params: unknown[] = [req.params.id]
    let idx = 2

    if (req.user!.role !== 'admin') {
      conditions.push(`j.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const result = await query(
      `SELECT j.*, u.last_name as user_last_name, u.first_name as user_first_name
       FROM import_jobs j
       LEFT JOIN users u ON u.id = j.created_by
       WHERE ${conditions.join(' AND ')}`,
      params
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Import non trouvé' })
      return
    }

    res.json(result.rows[0])
  } catch (err) {
    console.error('Get import job error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du détail de l\'import' })
  }
})

export default router
