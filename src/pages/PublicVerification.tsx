import { useState } from 'react'
import { Search, ScanQrCode, Shield, CheckCircle, XCircle, AlertTriangle, Award, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'

interface CertResult {
  number?: string
  code?: string
  learner?: string
  course?: string
  center?: string
  startDate?: string
  endDate?: string
  duration?: string
  issueDate?: string
  status: 'valid' | 'expired' | 'revoked' | 'replaced'
  mention?: string
}

const statusDisplay = {
  valid: { icon: CheckCircle, label: 'Certificat authentique et valide', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', badgeVariant: 'success' as const },
  expired: { icon: AlertTriangle, label: 'Certificat expiré', color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200', badgeVariant: 'outline' as const },
  revoked: { icon: XCircle, label: 'Certificat révoqué', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', badgeVariant: 'destructive' as const },
  replaced: { icon: AlertTriangle, label: 'Certificat remplacé', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', badgeVariant: 'warning' as const },
}

export default function PublicVerification() {
  const [searchQuery, setSearchQuery] = useState('')
  const [result, setResult] = useState<CertResult | null>(null)
  const [searched, setSearched] = useState(false)
  const [verifying, setVerifying] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setSearched(true)
    setResult(null)
    setVerifying(true)
    try {
      const data = await api.verifyCertificate(searchQuery.trim())
      const cert = data as Record<string, unknown>
      setResult({
        number: (cert.number || cert.certificate_number || '') as string,
        code: (cert.code || cert.short_code || '') as string,
        learner: (cert.learner || cert.learner_name || '') as string,
        course: (cert.course || cert.course_name || '') as string,
        center: (cert.center || cert.center_name || 'EROSIS ACADEMY') as string,
        startDate: (cert.start_date || cert.startDate || '') as string,
        endDate: (cert.end_date || cert.endDate || '') as string,
        duration: (cert.duration || '') as string,
        issueDate: (cert.issue_date || cert.issueDate || cert.created_at || '') as string,
        status: (cert.status === 'valid' || cert.status === 'expired' || cert.status === 'revoked' || cert.status === 'replaced' ? cert.status : 'valid') as CertResult['status'],
        mention: (cert.mention || '') as string,
      })
    } catch {
      setResult(null)
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1423A5]/5 via-white to-[#B0008F]/5">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#1423A5] mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Vérification de certificat</h1>
          <p className="text-gray-500">EROSIS ACADEMY — Vérifiez l'authenticité d'un certificat de formation</p>
        </div>

        <Card className="mb-8 border-2 border-[#1423A5]/10">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Entrez le numéro du certificat ou le code court..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-base"
                  onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} size="lg" className="h-12 px-8" disabled={verifying}>
                {verifying ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Search className="w-5 h-5 mr-2" />}
                {verifying ? 'Vérification...' : 'Vérifier'}
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-3 text-sm text-gray-400 justify-center">
              <ScanQrCode className="w-4 h-4" />
              <span>Vous pouvez aussi scanner le QR code présent sur le certificat</span>
            </div>
          </CardContent>
        </Card>

        {searched && (
          <Card className={`border-2 ${result ? statusDisplay[result.status].border : 'border-red-200'}`}>
            <CardContent className="p-8">
              {!result ? (
                <div className="text-center py-8">
                  <XCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Certificat introuvable</h3>
                  <p className="text-gray-500">Aucun certificat ne correspond à ce numéro ou code. Veuillez vérifier votre saisie.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className={`flex items-center gap-4 p-4 rounded-xl ${statusDisplay[result.status].bg}`}>
                    {(() => {
                      const StatusIcon = statusDisplay[result.status].icon
                      return <StatusIcon className={`w-8 h-8 ${statusDisplay[result.status].color}`} />
                    })()}
                    <div>
                      <h3 className={`text-lg font-semibold ${statusDisplay[result.status].color}`}>
                        {statusDisplay[result.status].label}
                      </h3>
                      <p className="text-sm text-gray-500">N° {result.number}</p>
                    </div>
                    <Badge variant={statusDisplay[result.status].badgeVariant} className="ml-auto text-sm px-3 py-1">
                      {result.status === 'valid' ? 'Valide' :
                       result.status === 'expired' ? 'Expiré' :
                       result.status === 'revoked' ? 'Révoqué' : 'Remplacé'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Bénéficiaire</p>
                        <p className="text-sm font-semibold text-gray-900 mt-0.5">{result.learner}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Formation</p>
                        <p className="text-sm font-semibold text-gray-900 mt-0.5">{result.course}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Mention</p>
                        <p className="text-sm font-semibold text-[#B0008F] mt-0.5">{result.mention}</p>
                      </div>
                    </div>
                    <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Centre émetteur</p>
                        <p className="text-sm font-semibold text-gray-900 mt-0.5">{result.center}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Période de formation</p>
                        <p className="text-sm text-gray-700 mt-0.5">{result.startDate} — {result.endDate}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Durée</p>
                        <p className="text-sm text-gray-700 mt-0.5">{result.duration}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium">Date d'émission</p>
                        <p className="text-sm text-gray-700 mt-0.5">{result.issueDate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 p-3 bg-[#1423A5]/5 rounded-lg">
                    <Award className="w-4 h-4 text-[#1423A5]" />
                    <span className="text-sm text-gray-600">
                      Ce certificat est vérifié via le système sécurisé EROSIS CERTIFY
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="mt-8 p-6 bg-white rounded-xl border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Comment vérifier un certificat ?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4">
              <div className="w-10 h-10 rounded-full bg-[#1423A5]/10 flex items-center justify-center mx-auto mb-2">
                <span className="text-[#1423A5] font-bold text-sm">1</span>
              </div>
              <p className="text-sm text-gray-600">Saisissez le numéro unique figurant sur le certificat</p>
            </div>
            <div className="text-center p-4">
              <div className="w-10 h-10 rounded-full bg-[#B0008F]/10 flex items-center justify-center mx-auto mb-2">
                <span className="text-[#B0008F] font-bold text-sm">2</span>
              </div>
              <p className="text-sm text-gray-600">Ou scannez le QR code avec votre téléphone</p>
            </div>
            <div className="text-center p-4">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                <span className="text-green-600 font-bold text-sm">3</span>
              </div>
              <p className="text-sm text-gray-600">Consultez instantanément le statut d'authenticité</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
