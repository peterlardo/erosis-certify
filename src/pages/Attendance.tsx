import { useState, useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Check, X, Clock, Save, Download } from 'lucide-react'

interface Learner {
  id: number
  name: string
  formation: string
  session: string
  attendance: { [date: string]: 'present' | 'absent' | 'justified' }
}

const SESSION_DATES = [
  '2026-06-01',
  '2026-06-02',
  '2026-06-03',
  '2026-06-04',
  '2026-06-05',
]

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
}

function getAttendanceRate(learner: Learner) {
  const total = SESSION_DATES.length
  const present = SESSION_DATES.filter(d => learner.attendance[d] === 'present').length
  return Math.round((present / total) * 100)
}

function getStatusBadge(rate: number) {
  if (rate >= 80) return <Badge className="bg-green-100 text-green-800">{rate}%</Badge>
  if (rate >= 60) return <Badge className="bg-yellow-100 text-yellow-800">{rate}%</Badge>
  return <Badge variant="destructive">{rate}%</Badge>
}

function PresenceIcon({ status }: { status: string }) {
  if (status === 'present') return <Check className="h-5 w-5 text-green-600" />
  if (status === 'absent') return <X className="h-5 w-5 text-red-600" />
  return <Clock className="h-5 w-5 text-yellow-600" />
}

export default function Attendance() {
  const { data, loading, error } = useApi(() => api.getAttendance('1'), [])
  const [learners, setLearners] = useState<Learner[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (data) {
      setLearners(data as Learner[])
    }
  }, [data])

  const toggleAttendance = (learnerId: number, date: string) => {
    setLearners(prev =>
      prev.map(l => {
        if (l.id !== learnerId) return l
        const current = l.attendance[date]
        const next = current === 'present' ? 'absent' : current === 'absent' ? 'justified' : 'present'
        return { ...l, attendance: { ...l.attendance, [date]: next } }
      })
    )
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  const filtered = learners.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.formation.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Gestion des présences</h1>
        <div className="flex gap-2">
          <Button variant="outline"><Save className="mr-2 h-4 w-4" />Enregistrer</Button>
          <Button style={{ backgroundColor: '#1423A5' }}><Download className="mr-2 h-4 w-4" />Exporter</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des apprenants</CardTitle>
          <Input
            placeholder="Rechercher un apprenant ou une formation..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 font-medium">Apprenant</th>
                <th className="pb-3 font-medium">Formation</th>
                <th className="pb-3 font-medium">Session</th>
                {SESSION_DATES.map(d => (
                  <th key={d} className="pb-3 font-medium text-center">{formatDate(d)}</th>
                ))}
                <th className="pb-3 font-medium text-center">Taux</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="py-3">{l.name}</td>
                  <td className="py-3">{l.formation}</td>
                  <td className="py-3">{l.session}</td>
                  {SESSION_DATES.map(d => (
                    <td key={d} className="py-3 text-center">
                      <button
                        onClick={() => toggleAttendance(l.id, d)}
                        className="cursor-pointer hover:scale-110 transition-transform"
                        title={l.attendance[d]}
                      >
                        <PresenceIcon status={l.attendance[d]} />
                      </button>
                    </td>
                  ))}
                  <td className="py-3 text-center">{getStatusBadge(getAttendanceRate(l))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
