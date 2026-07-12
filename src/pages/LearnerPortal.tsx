import { Award, Download, Share2, ExternalLink, Bell, BookOpen, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const myCertificates = [
  { id: 'C001', number: 'EA-2026-ISO27001-000001', course: 'ISO/IEC 27001 Lead Implementer', date: '15 février 2026', mention: 'Très bien', status: 'valid' as const },
  { id: 'C002', number: 'EA-2026-PMP-000003', course: 'Gestion de projet PMP', date: '20 mars 2026', mention: 'Bien', status: 'valid' as const },
]

const formations = [
  { name: 'Cybersécurité opérationnelle', status: 'in_progress' as const, progress: 65 },
  { name: 'ISO 31000 Risk Management', status: 'upcoming' as const, progress: 0 },
]

const notifications = [
  { title: 'Certificat délivré', message: 'Votre certificat ISO 27001 a été émis', time: 'Il y a 2 jours', read: false },
  { title: 'Session terminée', message: 'La session PMP est terminée. Vos résultats sont disponibles.', time: 'Il y a 5 jours', read: false },
  { title: 'Nouvelle formation', message: 'Vous êtes inscrit à Cybersécurité opérationnelle', time: 'Il y a 1 semaine', read: true },
]

export default function LearnerPortal() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1423A5] to-[#B0008F] flex items-center justify-center text-white font-bold text-xl">
            JM
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Jean Mbemba</h2>
            <p className="text-sm text-gray-500">Bienvenue sur votre espace personnel</p>
          </div>
        </div>
        <Badge variant="success" className="text-sm px-3 py-1">Compte actif</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Award className="w-8 h-8 text-[#1423A5] mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{myCertificates.length}</p>
            <p className="text-xs text-gray-500">Certificats</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <BookOpen className="w-8 h-8 text-[#B0008F] mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{formations.length}</p>
            <p className="text-xs text-gray-500">Formations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">2</p>
            <p className="text-xs text-gray-500">Terminées</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Bell className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">2</p>
            <p className="text-xs text-gray-500">Notifications</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Mes certificats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {myCertificates.map((cert) => (
              <div key={cert.id} className="p-4 bg-gradient-to-r from-[#1423A5]/5 to-[#B0008F]/5 rounded-xl border border-[#1423A5]/10">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{cert.course}</p>
                    <p className="text-xs text-gray-500">N° {cert.number}</p>
                  </div>
                  <Badge variant="success">Valide</Badge>
                </div>
                <p className="text-xs text-gray-500 mb-1">Délivré le {cert.date} · Mention: {cert.mention}</p>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm"><Download className="w-3.5 h-3.5 mr-1" /> PDF</Button>
                  <Button variant="outline" size="sm"><Share2 className="w-3.5 h-3.5 mr-1" /> Partager</Button>
                  <Button variant="outline" size="sm" className="text-[#0A66C2] border-[#0A66C2]/30">
                    <ExternalLink className="w-3.5 h-3.5 mr-1" /> LinkedIn
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mes formations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {formations.map((f, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{f.name}</p>
                    <Badge variant={f.status === 'in_progress' ? 'default' : 'outline'}>
                      {f.status === 'in_progress' ? 'En cours' : 'À venir'}
                    </Badge>
                  </div>
                  {f.status === 'in_progress' && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-[#1423A5] h-2 rounded-full" style={{ width: `${f.progress}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notifications récentes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {notifications.map((n, i) => (
                <div key={i} className={`p-3 rounded-xl ${n.read ? 'bg-gray-50' : 'bg-[#1423A5]/5 border border-[#1423A5]/10'}`}>
                  <div className="flex items-start gap-2">
                    {!n.read && <div className="w-2 h-2 bg-[#1423A5] rounded-full mt-1.5 flex-shrink-0" />}
                    <div className={n.read ? 'ml-4' : ''}>
                      <p className="text-sm font-medium text-gray-900">{n.title}</p>
                      <p className="text-xs text-gray-500">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
