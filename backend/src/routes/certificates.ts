import { Router } from 'express'
import { z } from 'zod'
import crypto from 'crypto'
import { query } from '../db.js'
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js'

const router = Router()

const generateSchema = z.object({
  learner_id: z.string().uuid('Apprenant invalide'),
  session_id: z.string().uuid('Session invalide'),
  template_id: z.string().uuid('Template invalide').optional().nullable(),
  date_emission: z.string().datetime('Date invalide').optional(),
})

const massGenerateSchema = z.object({
  session_id: z.string().uuid('Session invalide'),
  template_id: z.string().uuid('Template invalide').optional().nullable(),
  learner_ids: z.array(z.string().uuid('Apprenant invalide')).min(1, 'Au moins un apprenant requis'),
  date_emission: z.string().datetime('Date invalide').optional(),
})

function generateCertificateNumber(): string {
  const year = new Date().getFullYear()
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `CERT-${year}-${rand}`
}

function generateShortCode(): string {
  return crypto.randomBytes(3).toString('hex').toUpperCase()
}

function generateHash(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex')
}

router.get('/verify/:code', async (req, res) => {
  try {
    const result = await query(
      `SELECT cert.id, cert.public_number, cert.short_code, cert.issue_date, cert.status,
       cert.created_at, cert.revoked_at, cert.revocation_reason,
       l.last_name as learner_last_name, l.first_name as learner_first_name, l.matricule,
       s.reference as session_reference, s.start_date, s.end_date,
       c.title as course_title, c.code as course_code,
       tc.name as center_nom, tc.city as center_ville
       FROM certificates cert
       JOIN learners l ON l.id = cert.learner_id
       JOIN course_sessions s ON s.id = cert.session_id
       JOIN courses c ON c.id = s.course_id
       JOIN training_centers tc ON tc.id = cert.center_id
       WHERE cert.public_number = $1 OR cert.short_code = $1`,
      [req.params.code]
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Certificat non trouvé', verified: false })
      return
    }

    res.json({ verified: true, certificate: result.rows[0] })
  } catch (err) {
    console.error('Verify certificate error:', err)
    res.status(500).json({ error: 'Erreur lors de la vérification du certificat' })
  }
})

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { learner_id, session_id, status, center_id, page = '1', limit = '20' } = req.query as Record<string, string>

    const conditions: string[] = ['1=1']
    const params: unknown[] = []
    let idx = 1

    if (learner_id) {
      conditions.push(`cert.learner_id = $${idx++}`)
      params.push(learner_id)
    }

    if (session_id) {
      conditions.push(`cert.session_id = $${idx++}`)
      params.push(session_id)
    }

    if (status) {
      conditions.push(`cert.status = $${idx++}`)
      params.push(status)
    }

    if (center_id) {
      conditions.push(`cert.center_id = $${idx++}`)
      params.push(center_id)
    } else if (req.user!.role !== 'admin') {
      conditions.push(`cert.center_id = $${idx++}`)
      params.push(req.user!.center_id)
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM certificates cert WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT cert.*, l.last_name as learner_last_name, l.first_name as learner_first_name, l.matricule,
       s.reference as session_reference, c.title as course_title
       FROM certificates cert
       JOIN learners l ON l.id = cert.learner_id
       JOIN course_sessions s ON s.id = cert.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY cert.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    res.json({
      data: result.rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('List certificates error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des certificats' })
  }
})

router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT cert.*, l.last_name as learner_last_name, l.first_name as learner_first_name, l.matricule, l.email as learner_email,
       s.reference as session_reference, s.start_date, s.end_date,
       c.title as course_title, c.code as course_code, c.description as course_description,
       tc.name as center_nom, tc.city as center_ville,
       t.name as template_name, t.version as template_version,
       u.last_name as revoked_by_last_name, u.first_name as revoked_by_first_name
       FROM certificates cert
       JOIN learners l ON l.id = cert.learner_id
       JOIN course_sessions s ON s.id = cert.session_id
       JOIN courses c ON c.id = s.course_id
       JOIN training_centers tc ON tc.id = cert.center_id
       LEFT JOIN certificate_templates t ON t.id = cert.template_id
       LEFT JOIN users u ON u.id = cert.revoked_by
       WHERE cert.id = $1`,
      [req.params.id]
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Certificat non trouvé' })
      return
    }

    res.json(result.rows[0])
  } catch (err) {
    console.error('Get certificate error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du certificat' })
  }
})

router.post('/generate', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = generateSchema.parse(req.body)

    const enrollment = await query(
      `SELECT e.*, s.course_id, c.center_id FROM enrollments e
       JOIN course_sessions s ON s.id = e.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE e.session_id = $1 AND e.learner_id = $2 AND e.status = 'confirmed'`,
      [data.session_id, data.learner_id]
    )
    if (enrollment.rows.length === 0) {
      res.status(400).json({ error: 'Inscription active non trouvée pour cet apprenant' })
      return
    }

    if (req.user!.role !== 'admin' && enrollment.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const centerId = enrollment.rows[0].center_id
    const publicNumber = generateCertificateNumber()
    const shortCode = generateShortCode()
    const hashInput = `${publicNumber}:${data.learner_id}:${data.session_id}:${Date.now()}`
    const hashValue = generateHash(hashInput)

    const dateEmission = data.date_emission || new Date().toISOString()

    const result = await query(
      `INSERT INTO certificates (public_number, short_code, cryptographic_hash, learner_id, session_id, center_id, template_id, issue_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'valid')
       RETURNING *`,
      [publicNumber, shortCode, hashValue, data.learner_id, data.session_id, centerId, data.template_id, dateEmission]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Generate certificate error:', err)
    res.status(500).json({ error: 'Erreur lors de la génération du certificat' })
  }
})

router.post('/mass-generate', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const data = massGenerateSchema.parse(req.body)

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

    const centerId = session.rows[0].center_id
    if (req.user!.role !== 'admin' && centerId !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const dateEmission = data.date_emission || new Date().toISOString()
    const results: unknown[] = []
    const errors: { learner_id: string; error: string }[] = []

    for (const learnerId of data.learner_ids) {
      try {
        const enrollment = await query(
          `SELECT id FROM enrollments
           WHERE session_id = $1 AND learner_id = $2 AND status = 'confirmed'`,
          [data.session_id, learnerId]
        )
        if (enrollment.rows.length === 0) {
          errors.push({ learner_id: learnerId, error: 'Apprenant non inscrit à cette session' })
          continue
        }

        const existing = await query(
          `SELECT id FROM certificates WHERE learner_id = $1 AND session_id = $2 AND status != 'revoked'`,
          [learnerId, data.session_id]
        )
        if (existing.rows.length > 0) {
          errors.push({ learner_id: learnerId, error: 'Certificat déjà existant' })
          continue
        }

        const publicNumber = generateCertificateNumber()
        const shortCode = generateShortCode()
        const hashInput = `${publicNumber}:${learnerId}:${data.session_id}:${Date.now()}:${Math.random()}`
        const hashValue = generateHash(hashInput)

        const result = await query(
          `INSERT INTO certificates (public_number, short_code, cryptographic_hash, learner_id, session_id, center_id, template_id, issue_date, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'valid')
           RETURNING id, public_number, short_code, learner_id`,
          [publicNumber, shortCode, hashValue, learnerId, data.session_id, centerId, data.template_id, dateEmission]
        )
        results.push(result.rows[0])
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Erreur inconnue'
        errors.push({ learner_id: learnerId, error: message })
      }
    }

    res.status(201).json({
      message: `${results.length} certificat(s) généré(s) avec succès`,
      data: results,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Mass generate certificates error:', err)
    res.status(500).json({ error: 'Erreur lors de la génération en masse' })
  }
})

router.get('/:id/pdf', authenticate, async (req, res) => {
  try {
    const result = await query('SELECT * FROM certificates WHERE id = $1', [req.params.id])
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Certificat non trouvé' })
      return
    }

    res.status(501).json({ error: 'Génération PDF non implémentée' })
  } catch (err) {
    console.error('Get certificate PDF error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du PDF' })
  }
})

router.post('/:id/revoke', authenticate, authorize('admin', 'manager'), async (req: AuthRequest, res) => {
  try {
    const { raison } = z.object({ raison: z.string().min(1, 'Raison requise') }).parse(req.body)

    const existing = await query(
      `SELECT cert.*, c.center_id FROM certificates cert
       JOIN course_sessions s ON s.id = cert.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE cert.id = $1`,
      [req.params.id]
    )
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Certificat non trouvé' })
      return
    }

    if (req.user!.role !== 'admin' && existing.rows[0].center_id !== req.user!.center_id) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const result = await query(
      `UPDATE certificates SET status = 'revoked', revoked_at = NOW(), revoked_by = $1, revocation_reason = $2, updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [req.user!.id, raison, req.params.id]
    )

    res.json(result.rows[0])
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Revoke certificate error:', err)
    res.status(500).json({ error: 'Erreur lors de la révocation du certificat' })
  }
})

router.post('/:id/replace', authenticate, authorize('admin'), async (req: AuthRequest, res) => {
  try {
    const existing = await query(
      `SELECT cert.*, c.center_id FROM certificates cert
       JOIN course_sessions s ON s.id = cert.session_id
       JOIN courses c ON c.id = s.course_id
       WHERE cert.id = $1`,
      [req.params.id]
    )
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Certificat non trouvé' })
      return
    }

    const cert = existing.rows[0]

    await query(
      `UPDATE certificates SET status = 'replaced', updated_at = NOW() WHERE id = $1`,
      [req.params.id]
    )

    const publicNumber = generateCertificateNumber()
    const shortCode = generateShortCode()
    const hashInput = `${publicNumber}:${cert.learner_id}:${cert.session_id}:${Date.now()}:replace`
    const hashValue = generateHash(hashInput)

    const result = await query(
      `INSERT INTO certificates (public_number, short_code, cryptographic_hash, learner_id, session_id, center_id, template_id, issue_date, status, replaces)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'valid', $9)
       RETURNING *`,
      [publicNumber, shortCode, hashValue, cert.learner_id, cert.session_id, cert.center_id, cert.template_id, new Date().toISOString(), req.params.id]
    )

    res.status(201).json({
      message: 'Certificat remplacé avec succès',
      old_certificate_id: req.params.id,
      new_certificate: result.rows[0],
    })
  } catch (err) {
    console.error('Replace certificate error:', err)
    res.status(500).json({ error: 'Erreur lors du remplacement du certificat' })
  }
})

export default router
