import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { authenticate, AuthRequest } from '../middleware/auth.js'

const router = Router()

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { non_lues, page = '1', limit = '20' } = req.query as Record<string, string>

    const conditions: string[] = ['n.user_id = $1']
    const params: unknown[] = [req.user!.id]
    let idx = 2

    if (non_lues === 'true') {
      conditions.push('n.is_read = false')
    }

    const offset = (parseInt(page) - 1) * parseInt(limit)

    const countResult = await query(
      `SELECT COUNT(*) FROM notifications n WHERE ${conditions.join(' AND ')}`,
      params
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT * FROM notifications n
       WHERE ${conditions.join(' AND ')}
       ORDER BY n.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, parseInt(limit), offset]
    )

    const unreadCount = await query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user!.id]
    )

    res.json({
      data: result.rows,
      unread_count: parseInt(unreadCount.rows[0].count),
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  } catch (err) {
    console.error('Get notifications error:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des notifications' })
  }
})

router.patch('/:id/read', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [req.params.id, req.user!.id]
    )

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Notification non trouvée' })
      return
    }

    res.json(result.rows[0])
  } catch (err) {
    console.error('Mark notification read error:', err)
    res.status(500).json({ error: 'Erreur lors du marquage de la notification' })
  }
})

router.post('/read-all', authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false
       RETURNING id`,
      [req.user!.id]
    )

    res.json({ message: `${result.rowCount} notification(s) marquée(s) comme lue` })
  } catch (err) {
    console.error('Mark all notifications read error:', err)
    res.status(500).json({ error: 'Erreur lors du marquage des notifications' })
  }
})

export default router
