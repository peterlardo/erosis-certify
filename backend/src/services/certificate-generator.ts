import PDFDocument from 'pdfkit'
import QRCode from 'qrcode'
import { createHash } from 'crypto'
import { query } from '../db.js'
import type { AuthRequest } from '../middleware/auth.js'

interface CertificateData {
  public_number: string
  short_code: string
  learner_name: string
  course_title: string
  start_date: string
  end_date: string
  duration: string
  mention: string
  issue_date: string
  center_name: string
  center_city: string
  center_country: string
  verification_url: string
  signature_name?: string
  signature_function?: string
}

export function generateCertificateHash(data: CertificateData): string {
  const payload = `${data.public_number}|${data.learner_name}|${data.course_title}|${data.issue_date}|${data.short_code}`
  return createHash('sha256').update(payload).digest('hex')
}

export async function generateCertificatePDF(data: CertificateData): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margins: { top: 40, bottom: 40, left: 40, right: 40 },
  })

  const chunks: Buffer[] = []
  doc.on('data', (chunk: Buffer) => chunks.push(chunk))

  const width = doc.page.width
  const height = doc.page.height

  // Background
  doc.rect(0, 0, width, height).fill('#FFFFFF')

  // Blue decorative bar at top
  doc.rect(0, 0, width, 8).fill('#1423A5')

  // Magenta accent bar
  doc.rect(0, 8, width, 3).fill('#B0008F')

  // Side decorative line
  doc.rect(0, 0, 3, height).fill('#1423A5')

  // Border frame
  doc.rect(20, 20, width - 40, height - 40).lineWidth(1).stroke('#1423A5')
  doc.rect(25, 25, width - 50, height - 50).lineWidth(0.5).stroke('#B0008F')

  // Center logo area - decorative
  doc.roundedRect(width / 2 - 30, 50, 60, 60, 8).fillColor('#1423A5').fill()
  doc.fontSize(28).fillColor('#FFFFFF').text('EC', width / 2 - 18, 60, { width: 60, align: 'center' })

  // Title
  doc.fontSize(32).fillColor('#1423A5')
  doc.text(data.center_name || 'EROSIS ACADEMY', 0, 125, { width, align: 'center' })

  doc.moveDown(0.5)
  doc.fontSize(14).fillColor('#B0008F')
  doc.text('CERTIFICAT DE FORMATION', { width, align: 'center' })

  // Separator
  doc.moveTo(width * 0.25, 180).lineTo(width * 0.75, 180).strokeColor('#B0008F').stroke()

  // Main content
  doc.moveDown(2)
  doc.fontSize(12).fillColor('#333333')
  doc.text('Ce certificat est délivré à', { width, align: 'center' })

  doc.moveDown(1.5)
  doc.fontSize(28).fillColor('#171717')
  doc.text(data.learner_name, { width, align: 'center' })

  doc.moveDown(0.3)
  doc.fontSize(12).fillColor('#666666')
  doc.text('Pour avoir complété avec succès la formation :', { width, align: 'center' })

  doc.moveDown(1)
  doc.fontSize(22).fillColor('#1423A5')
  doc.text(data.course_title, { width, align: 'center' })

  // Details
  doc.moveDown(1.5)
  const leftX = width * 0.15
  const rightX = width * 0.55

  doc.fontSize(11).fillColor('#555555')

  doc.text(`Date de début : ${data.start_date}`, leftX, doc.y, { continued: false })
  doc.text(`Date de fin : ${data.end_date}`, leftX, doc.y + 5)
  doc.text(`Durée : ${data.duration}`, leftX, doc.y + 5)
  doc.text(`Mention : ${data.mention}`, rightX, doc.y - 40)
  doc.text(`N° certificat : ${data.public_number}`, rightX, doc.y + 5)
  doc.text(`Date d'émission : ${data.issue_date}`, rightX, doc.y + 5)

  // Bottom section
  const bottomY = height - 120

  // QR Code
  const qrBuffer = await QRCode.toBuffer(data.verification_url, {
    width: 100,
    margin: 1,
    color: { dark: '#171717', light: '#FFFFFF' },
  })
  doc.image(qrBuffer, width - 130, bottomY - 20, { width: 100, height: 100 })

  doc.fontSize(7).fillColor('#999999')
  doc.text('Scannez pour vérifier', width - 130, bottomY + 85, { width: 100, align: 'center' })

  // Verification URL
  doc.fontSize(7).fillColor('#999999')
  doc.text(data.verification_url, 40, bottomY + 100)

  // Signature area
  if (data.signature_name) {
    doc.fontSize(11).fillColor('#333333')
    doc.text('Signature', 40, bottomY + 30)
    doc.moveTo(40, bottomY + 65).lineTo(200, bottomY + 65).strokeColor('#CCCCCC').stroke()
    doc.fontSize(10).fillColor('#555555')
    doc.text(data.signature_name, 40, bottomY + 70)
    doc.fontSize(8).fillColor('#888888')
    doc.text(data.signature_function || '', 40, bottomY + 85)
  }

  // Stamp area
  doc.roundedRect(width - 280, bottomY - 10, 120, 110, 5).lineWidth(0.5).strokeColor('#1423A5').stroke()
  doc.fontSize(8).fillColor('#1423A5')
  doc.text('SCEAU NUMÉRIQUE', width - 270, bottomY + 5, { width: 100, align: 'center' })
  doc.fontSize(7).fillColor('#999999')
  doc.text(data.center_name, width - 270, bottomY + 30, { width: 100, align: 'center' })
  doc.text(data.center_city, width - 270, bottomY + 45, { width: 100, align: 'center' })

  // Footer
  doc.fontSize(6).fillColor('#AAAAAA')
  doc.text(
    `Document généré électroniquement par ${data.center_name} | Vérifiable sur ${data.verification_url}`,
    0, height - 25, { width, align: 'center' }
  )

  // Security microtext border (bottom)
  doc.fontSize(4).fillColor('#DDDDDD')
  doc.text(
    'EROSIS ACADEMY - CERTIFICAT AUTHENTIQUE - DOCUMENT OFFICIEL DE FORMATION - '.repeat(5),
    20, height - 15, { width: width - 40, align: 'center' }
  )

  doc.end()

  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)))
  })
}

export function generateCertificateNumber(centerCode: string, courseCode: string, counter: number): string {
  const year = new Date().getFullYear()
  const padded = String(counter).padStart(6, '0')
  return `${centerCode}-${year}-${courseCode}-${padded}`
}

export function generateShortCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export async function getNextCertificateCounter(): Promise<number> {
  const result = await query('SELECT COUNT(*) as count FROM certificates')
  return parseInt(result.rows[0]?.count || '0') + 1
}
