import { useState } from 'react'
import { Plus, Search, MoreHorizontal, Calendar, MapPin, Users, Clock, Video } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { formatDateShort } from '@/lib/utils'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const statusConfig: Record<string, { label: string; variant: 'outline' | 'success' | 'default' | 'secondary' | 'warning' | 'destructive' }> = {
  planned: { label: 'Planifiée', variant: 'outline' },
  open: { label: 'Inscriptions ouvertes', variant: 'success' },
  in_progress: { label: 'En cours', variant: 'default' },
  completed: { label: 'Terminée', variant: 'secondary' },
  validating: { label: 'En validation', variant: 'warning' },
  certificates_generated: { label: 'Certificats générés', variant: 'default' },
  closed: { label: 'Clôturée', variant: 'outline' },
  cancelled: { label: 'Annulée', variant: 'destructive' },
}

export default function Sessions() {
  const [search, setSearch] = useState('')
  const { data: rawData, loading, error } = useApi(() => api.getSessions(), [])
  const sessions = (rawData as any)?.data ?? []
  const totalSessions = (rawData as any)?.pagination?.total ?? sessions.length

  const filtered = sessions.filter((s: any) =>
    s.course.toLowerCase().includes(search.toLowerCase()) ||
    s.ref.toLowerCase().includes(search.toLowerCase()) ||
    s.trainer.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sessions</h2>
          <p className="text-sm text-gray-500 mt-1">{totalSessions} sessions</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> Nouvelle session
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Rechercher une session..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((session) => (
          <Card key={session.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{session.course}</h3>
                    <Badge variant={statusConfig[session.status].variant}>
                      {statusConfig[session.status].label}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">Réf: {session.ref}</p>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded">
                  <MoreHorizontal className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>{formatDateShort(session.start)} - {formatDateShort(session.end)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span>{session.enrolled}/{session.capacity} inscrits</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{session.location}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  {session.mode === 'en ligne' ? <Video className="w-4 h-4 text-gray-400" /> : <Clock className="w-4 h-4 text-gray-400" />}
                  <span>{session.mode === 'en ligne' ? 'En ligne' : session.mode === 'présentiel' ? 'Présentiel' : 'Hybride'}</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">Formateur: <span className="font-medium text-gray-700">{session.trainer}</span></span>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">Détails</Button>
                  <Button variant="outline" size="sm">Présences</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
