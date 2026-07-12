import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { query } from '../db.js'
import { authenticate, AuthRequest } from '../middleware/auth.js'
import { generateToken } from '../middleware/auth.js'
import crypto from 'crypto'

const router = Router()

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
})

const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Mot de passe trop court (8 caractères minimum)'),
  first_name: z.string().min(1, 'Prénom requis'),
  last_name: z.string().min(1, 'Nom requis'),
  role_id: z.string().uuid('Rôle invalide').optional(),
  center_id: z.string().uuid('Centre invalide'),
})

const forgotPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
})

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token requis'),
  password: z.string().min(8, 'Mot de passe trop court (8 caractères minimum)'),
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body)

    const result = await query(
      `SELECT u.*, r.name as role_name FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.email = $1 AND u.is_active = true`,
      [email]
    )
    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Email ou mot de passe incorrect' })
      return
    }

    const user = result.rows[0]
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      res.status(401).json({ error: 'Email ou mot de passe incorrect' })
      return
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role_name,
      center_id: user.center_id,
    })

    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id])

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role_name,
        center_id: user.center_id,
      },
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Login error:', err)
    res.status(500).json({ error: 'Erreur lors de la connexion' })
  }
})

router.post('/register', async (req, res) => {
  try {
    const data = registerSchema.parse(req.body)

    const existing = await query('SELECT id FROM users WHERE email = $1', [data.email])
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'Un utilisateur avec cet email existe déjà' })
      return
    }

    const password_hash = await bcrypt.hash(data.password, 10)

    const roleId = data.role_id || (await query("SELECT id FROM roles WHERE name = 'learner'")).rows[0]?.id

    const result = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role_id, center_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, first_name, last_name, center_id`,
      [data.email, password_hash, data.first_name, data.last_name, roleId, data.center_id]
    )

    const user = result.rows[0]
    const roleResult = await query('SELECT name FROM roles WHERE id = $1', [roleId])
    const roleName = roleResult.rows[0]?.name || 'learner'

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: roleName,
      center_id: user.center_id,
    })

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: roleName,
        center_id: user.center_id,
      },
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Register error:', err)
    res.status(500).json({ error: 'Erreur lors de l\'inscription' })
  }
})

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body)

    const result = await query('SELECT id FROM users WHERE email = $1', [email])
    if (result.rows.length === 0) {
      res.json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé' })
      return
    }

    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 3600000)

    await query(
      `INSERT INTO password_reset_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET token = $2, expires_at = $3, used = false`,
      [result.rows[0].id, token, expiresAt]
    )

    // TODO: Send email with reset link

    res.json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé' })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Forgot password error:', err)
    res.status(500).json({ error: 'Erreur lors de la demande de réinitialisation' })
  }
})

router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = resetPasswordSchema.parse(req.body)

    const result = await query(
      `SELECT user_id FROM password_reset_tokens
       WHERE token = $1 AND used = false AND expires_at > NOW()`,
      [token]
    )

    if (result.rows.length === 0) {
      res.status(400).json({ error: 'Token invalide ou expiré' })
      return
    }

    const password_hash = await bcrypt.hash(password, 10)

    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      password_hash,
      result.rows[0].user_id,
    ])

    await query('UPDATE password_reset_tokens SET used = true WHERE token = $1', [token])

    res.json({ message: 'Mot de passe réinitialisé avec succès' })
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Données invalides', details: err.issues })
      return
    }
    console.error('Reset password error:', err)
    res.status(500).json({ error: 'Erreur lors de la réinitialisation du mot de passe' })
  }
})

router.get('/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.email, u.first_name, u.last_name, r.name as role, u.center_id, u.last_login_at, u.created_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1`,
      [req.user!.id]
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Utilisateur non trouvé' })
      return
    }

    res.json(result.rows[0])
  } catch (err) {
    console.error('Get profile error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération du profil' })
  }
})

export default router
