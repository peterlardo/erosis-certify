import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import coursesRoutes from './routes/courses.js'
import sessionsRoutes from './routes/sessions.js'
import learnersRoutes from './routes/learners.js'
import enrollmentsRoutes from './routes/enrollments.js'
import attendanceRoutes from './routes/attendance.js'
import assessmentsRoutes from './routes/assessments.js'
import certificatesRoutes from './routes/certificates.js'
import templatesRoutes from './routes/templates.js'
import signatoriesRoutes from './routes/signatories.js'
import securityMasksRoutes from './routes/security-masks.js'
import settingsRoutes from './routes/settings.js'
import auditRoutes from './routes/audit.js'
import notificationsRoutes from './routes/notifications.js'
import importRoutes from './routes/import.js'

const app = express()
const PORT = parseInt(process.env.PORT || '3001')

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/courses', coursesRoutes)
app.use('/api/sessions', sessionsRoutes)
app.use('/api/learners', learnersRoutes)
app.use('/api/enrollments', enrollmentsRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/assessments', assessmentsRoutes)
app.use('/api/certificates', certificatesRoutes)
app.use('/api/templates', templatesRoutes)
app.use('/api/signatories', signatoriesRoutes)
app.use('/api/security-masks', securityMasksRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/audit-logs', auditRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/import', importRoutes)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err)
  res.status(500).json({
    error: 'Erreur interne du serveur',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  })
})

app.listen(PORT, () => {
  console.log(`✓ EROSIS CERTIFY API running on http://localhost:${PORT}`)
  console.log(`  Health: http://localhost:${PORT}/api/health`)
})

export default app
