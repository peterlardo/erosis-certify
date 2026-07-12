import bcrypt from 'bcryptjs'
import { query } from './db.js'

async function seed() {
  console.log('Seeding demo data...')

  // Center
  const center = await query(
    `INSERT INTO training_centers (id, name, company, slogan, city, country, email, training_email, website, timezone, currency)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (id) DO NOTHING RETURNING id`,
    ['11111111-1111-1111-1111-111111111001', 'EROSIS ACADEMY', 'EROSIS CONSEIL', 'Excellence dans la formation professionnelle',
     'Brazzaville', 'République du Congo', 'contact@erosis-conseil.cg', 'formation@erosis-conseil.cg',
     'www.erosis-conseil.cg', 'Africa/Brazzaville', 'FCFA']
  )
  const centerId = center.rows[0]?.id || '11111111-1111-1111-1111-111111111001'
  console.log('✓ Training center created')

  // Users
  const hash = await bcrypt.hash('admin123', 10)
  await query(
    `INSERT INTO users (id, email, password_hash, first_name, last_name, role_id, center_id)
     VALUES
       ('22222222-2222-2222-2222-222222222001', 'admin@erosis-conseil.cg', $1, 'Admin', 'EROSIS', (SELECT id FROM roles WHERE name = 'super_admin'), $2),
       ('22222222-2222-2222-2222-222222222002', 'pedagogique@erosis-conseil.cg', $1, 'Céline', 'Mbemba', (SELECT id FROM roles WHERE name = 'pedagogical'), $2),
       ('22222222-2222-2222-2222-222222222003', 'antoine.nkala@erosis-conseil.cg', $1, 'Antoine', 'Nkala', (SELECT id FROM roles WHERE name = 'trainer'), $2),
       ('22222222-2222-2222-2222-222222222004', 'franck.moussavou@erosis-conseil.cg', $1, 'Franck', 'Moussavou', (SELECT id FROM roles WHERE name = 'trainer'), $2),
       ('22222222-2222-2222-2222-222222222005', 'jean.mbemba@email.com', $1, 'Jean', 'Mbemba', (SELECT id FROM roles WHERE name = 'learner'), $2)
     ON CONFLICT (email) DO NOTHING`,
    [hash, centerId]
  )

  // Categories
  const cats = ['Sécurité', 'Management', 'Bureautique', 'Innovation', 'Continuité', 'IT']
  for (const cat of cats) {
    await query('INSERT INTO course_categories (center_id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [centerId, cat])
  }
  console.log('✓ Categories created')

  // Courses
  const courses = [
    { code: 'ISO27001-LI', title: 'ISO/IEC 27001 Lead Implementer', category: 'Sécurité', duration: 40, level: 'Avancé', mode: 'online' },
    { code: 'ISO27001-LA', title: 'ISO/IEC 27001 Lead Auditor', category: 'Sécurité', duration: 40, level: 'Avancé', mode: 'online' },
    { code: 'ISO27005-RM', title: 'ISO/IEC 27005 Risk Manager', category: 'Sécurité', duration: 24, level: 'Intermédiaire', mode: 'hybride' },
    { code: 'ISO22301-F', title: 'ISO 22301 Foundation', category: 'Continuité', duration: 16, level: 'Fondation', mode: 'online' },
    { code: 'ISO31000', title: 'ISO 31000 Risk Management', category: 'Management', duration: 21, level: 'Intermédiaire', mode: 'presentiel' },
    { code: 'CYBER-OP', title: 'Cybersécurité opérationnelle', category: 'Sécurité', duration: 35, level: 'Avancé', mode: 'hybride' },
    { code: 'PMP', title: 'Gestion de projet PMP', category: 'Management', duration: 35, level: 'Avancé', mode: 'presentiel' },
    { code: 'EXCEL-AV', title: 'Excel avancé', category: 'Bureautique', duration: 20, level: 'Intermédiaire', mode: 'online' },
    { code: 'IA-MET', title: 'Intelligence artificielle appliquée aux métiers', category: 'Innovation', duration: 24, level: 'Débutant', mode: 'online' },
    { code: 'ARCHIV-ELEC', title: 'Archivage électronique', category: 'IT', duration: 14, level: 'Intermédiaire', mode: 'online' },
  ]
  for (const c of courses) {
    await query(
      `INSERT INTO courses (center_id, code, title, category_id, duration, level, mode, status, pass_threshold, attendance_threshold)
       VALUES ($1, $2, $3, (SELECT id FROM course_categories WHERE name = $4 AND center_id = $1 LIMIT 1), $5, $6, $7, 'active', 70, 80)
       ON CONFLICT DO NOTHING`,
      [centerId, c.code, c.title, c.category, c.duration, c.level, c.mode]
    )
  }
  console.log('✓ Courses created')

  // Learners
  const learners = [
    { mat: 'EA-0001', first: 'Jean', last: 'Mbemba', email: 'jean.mbemba@email.com', phone: '+242 06 111 1111', city: 'Brazzaville', org: 'Société Générale Congo' },
    { mat: 'EA-0002', first: 'Marie', last: 'Ngoma', email: 'marie.ngoma@email.com', phone: '+242 05 222 2222', city: 'Pointe-Noire', org: 'Equatorial Bank' },
    { mat: 'EA-0003', first: 'Pierre', last: 'Nkala', email: 'pierre.nkala@email.com', phone: '+242 06 333 3333', city: 'Brazzaville', org: 'Ministère des Finances' },
    { mat: 'EA-0004', first: 'Alice', last: 'Boukaka', email: 'alice.boukaka@email.com', phone: '+242 05 444 4444', city: 'Brazzaville', org: 'MTN Congo' },
    { mat: 'EA-0005', first: 'Serge', last: 'Moussavou', email: 'serge.moussavou@email.com', phone: '+242 06 555 5555', city: 'Pointe-Noire', org: 'Airtel Congo' },
    { mat: 'EA-0006', first: 'Rachel', last: 'Nzala', email: 'rachel.nzala@email.com', phone: '+242 05 666 6666', city: 'Brazzaville', org: 'BNCI' },
    { mat: 'EA-0007', first: 'Paul', last: 'Dibakou', email: 'paul.dibakou@email.com', phone: '+242 06 777 7777', city: 'Brazzaville', org: 'Congo Telecom' },
    { mat: 'EA-0008', first: 'Franck', last: 'Moussavou', email: 'franck.m@email.com', phone: '+242 05 888 8888', city: 'Pointe-Noire', org: 'Port Autonome' },
    { mat: 'EA-0009', first: 'Céline', last: 'Mbemba', email: 'celine.m@email.com', phone: '+242 06 999 9999', city: 'Brazzaville', org: 'EROSIS CONSEIL' },
    { mat: 'EA-0010', first: 'Antoine', last: 'Nkala', email: 'antoine.n@email.com', phone: '+242 05 000 0000', city: 'Brazzaville', org: 'EROSIS ACADEMY' },
  ]
  for (const l of learners) {
    await query(
      `INSERT INTO learners (center_id, matricule, first_name, last_name, civility, email, phone, city, organization, country, account_status, consent)
       VALUES ($1, $2, $3, $4, 'M.', $5, $6, $7, $8, 'République du Congo', 'active', true)
       ON CONFLICT (center_id, email) DO NOTHING`,
      [centerId, l.mat, l.first, l.last, l.email, l.phone, l.city, l.org]
    )
  }
  console.log('✓ Learners created')

  // Sessions
  const sessions = [
    { ref: 'ISO27001-LI-2026-01', course: 'ISO27001-LI', start: '2026-01-15', end: '2026-02-15', status: 'completed', trainer: '22222222-2222-2222-2222-222222222003', location: 'Brazzaville', mode: 'presentiel', capacity: 20 },
    { ref: 'PMP-2026-02', course: 'PMP', start: '2026-02-10', end: '2026-03-20', status: 'in_progress', trainer: '22222222-2222-2222-2222-222222222004', location: 'Pointe-Noire', mode: 'presentiel', capacity: 18 },
    { ref: 'EXCEL-AV-2026-03', course: 'EXCEL-AV', start: '2026-03-15', end: '2026-04-05', status: 'open', trainer: '22222222-2222-2222-2222-222222222003', location: 'Brazzaville', mode: 'hybride', capacity: 20 },
    { ref: 'IA-MET-2026-02', course: 'IA-MET', start: '2026-02-20', end: '2026-03-20', status: 'completed', trainer: '22222222-2222-2222-2222-222222222004', location: 'En ligne', mode: 'online', capacity: 25 },
    { ref: 'CYBER-OP-2026-01', course: 'CYBER-OP', start: '2026-03-01', end: '2026-04-05', status: 'in_progress', trainer: '22222222-2222-2222-2222-222222222004', location: 'En ligne', mode: 'online', capacity: 15 },
  ]
  for (const s of sessions) {
    await query(
      `INSERT INTO course_sessions (center_id, course_id, reference, start_date, end_date, trainer_id, capacity, status, location, timezone)
       VALUES ($1, (SELECT id FROM courses WHERE code = $2 AND center_id = $1 LIMIT 1), $3, $4, $5, $6, $7, $8, $9, 'Africa/Brazzaville')
       ON CONFLICT (reference) DO NOTHING`,
      [centerId, s.course, s.ref, s.start, s.end, s.trainer, s.capacity, s.status, s.location]
    )
  }
  console.log('✓ Sessions created')

  // Certificate templates
  const templateNames = [
    'Corporate Bleu et Magenta', 'Élégance institutionnelle', 'Minimaliste Premium',
    'Cybersécurité et ISO', 'Management de projet', 'Formation technique',
    'Attestation de participation', 'Certificat de réussite', 'Formation en ligne',
    'Exécutif noir et or', 'Portrait académique', 'Bilingue français-anglais',
  ]
  for (let i = 0; i < templateNames.length; i++) {
    await query(
      `INSERT INTO certificate_templates (center_id, name, description, orientation, status, is_default)
       VALUES ($1, $2, $3, $4, 'active', $5)
       ON CONFLICT DO NOTHING`,
      [centerId, templateNames[i], `Modèle ${templateNames[i]}`, i === 10 ? 'portrait' : 'landscape', i === 0]
    )
  }
  console.log('✓ Certificate templates created')

  // Security masks
  const securityMasks = [
    { name: 'Guilloché standard', type: 'guilloche', settings: { density: 5, thickness: 0.5, color: '#CCCCCC', opacity: 0.3 } },
    { name: 'Filigrane EROSIS', type: 'watermark', settings: { text: 'EROSIS ACADEMY', size: 60, rotation: -30, opacity: 0.08 } },
    { name: 'Microtexte bordures', type: 'microtext', settings: { text: 'EROSIS ACADEMY - CERTIFICAT AUTHENTIQUE', size: 4, opacity: 0.4 } },
    { name: 'Rosace de sécurité', type: 'rosette', settings: { size: 80, opacity: 0.15 } },
    { name: 'Trame anti-copie', type: 'anti_copy', settings: { pattern: 'dots', density: 10, opacity: 0.05 } },
    { name: 'Fond sécurisé', type: 'secure_background', settings: { pattern: 'waves', opacity: 0.05 } },
    { name: 'Bande holographique', type: 'holographic', settings: { position: 'right', width: 15, opacity: 0.1 } },
    { name: 'Sceau numérique interne', type: 'digital_seal', settings: { size: 100, opacity: 0.8 } },
    { name: 'QR code sécurisé', type: 'digital_seal', settings: { size: 80, with_token: true } },
    { name: 'Empreinte cryptographique', type: 'digital_seal', settings: { display: 'short', length: 16 } },
    { name: 'Identifiant discret', type: 'microtext', settings: { position: 'bottom-right', size: 5, opacity: 0.3 } },
    { name: 'Bordure de sécurité', type: 'border', settings: { width: 2, microtext: true, opacity: 0.6 } },
  ]
  for (const m of securityMasks) {
    await query(
      `INSERT INTO security_masks (center_id, name, type, settings, is_active)
       VALUES ($1, $2, $3, $4, true)
       ON CONFLICT DO NOTHING`,
      [centerId, m.name, m.type, JSON.stringify(m.settings)]
    )
  }
  console.log('✓ Security masks created')

  // Email templates
  const emailTemplates = [
    { code: 'certificate_issued', subject: 'Votre certificat de formation est disponible', body: 'Bonjour {{nom_complet}},<br><br>Votre certificat pour la formation <strong>{{formation}}</strong> a été émis.<br><br>N° certificat : {{numero_certificat}}<br>Date d\'émission : {{date_emission}}<br><br>Vous pouvez télécharger votre certificat depuis votre espace personnel :<br><a href="{{lien_portail}}">{{lien_portail}}</a><br><br>Cordialement,<br>{{nom_centre}}' },
    { code: 'session_reminder', subject: 'Rappel : début de session de formation', body: 'Bonjour {{nom_complet}},<br><br>Nous vous rappelons que votre session de formation <strong>{{formation}}</strong> commence le {{date_debut}}.<br><br>Lieu : {{lieu}}<br>Horaires : {{horaires}}<br><br>Cordialement,<br>{{nom_centre}}' },
    { code: 'certificate_expiring', subject: 'Votre certificat arrive à expiration', body: 'Bonjour {{nom_complet}},<br><br>Votre certificat <strong>{{formation}}</strong> (N° {{numero_certificat}}) arrivera à expiration le {{date_expiration}}.<br><br>Si vous souhaitez le renouveler, veuillez nous contacter.<br><br>Cordialement,<br>{{nom_centre}}' },
  ]
  for (const t of emailTemplates) {
    await query(
      `INSERT INTO email_templates (center_id, code, subject, body, variables)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (center_id, code) DO NOTHING`,
      [centerId, t.code, t.subject, t.body, ['nom_complet', 'formation', 'numero_certificat', 'date_emission', 'lien_portail', 'nom_centre']]
    )
  }
  console.log('✓ Email templates created')

  // Signatories
  await query(
    `INSERT INTO signatories (center_id, name, function, organization, signature_url, stamp_url, is_active, valid_from)
     VALUES
       ($1, 'Dr. Antoine Nkala', 'Directeur Général', 'EROSIS ACADEMY', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', true, '2026-01-01'),
       ($1, 'Mme. Céline Mbemba', 'Responsable pédagogique', 'EROSIS ACADEMY', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', true, '2026-01-01'),
       ($1, 'Ing. Franck Moussavou', 'Coordinateur des formations', 'EROSIS ACADEMY', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', true, '2026-01-01')
     ON CONFLICT DO NOTHING`,
    [centerId]
  )
  console.log('✓ Signatories created')

  console.log('')
  console.log('=== SEED COMPLETE ===')
  console.log('Demo accounts:')
  console.log('  super_admin: admin@erosis-conseil.cg / admin123')
  console.log('  pedagogical: pedagogique@erosis-conseil.cg / admin123')
  console.log('  trainer: antoine.nkala@erosis-conseil.cg / admin123')
  console.log('  learner: jean.mbemba@email.com / admin123')

  process.exit(0)
}

seed().catch(err => {
  console.error('Seed error:', err)
  process.exit(1)
})
