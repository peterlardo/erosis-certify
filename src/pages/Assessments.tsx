import { useState, useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Plus, CheckCircle, Download } from 'lucide-react'

interface Assessment {
  id: number
  apprenant: string
  formation: string
  noteTheorique: number | null
  notePratique: number | null
}

function getMoyenne(noteT: number | null, noteP: number | null) {
  if (noteT === null || noteP === null) return null
  return ((noteT + noteP) / 2).toFixed(1)
}

function getMention(moyenne: number) {
  if (moyenne >= 16) return 'Très bien'
  if (moyenne >= 14) return 'Bien'
  if (moyenne >= 12) return 'Assez bien'
  if (moyenne >= 10) return 'Passable'
  return 'Insuffisant'
}

function getStatut(moyenne: number | null) {
  if (moyenne === null) return { label: 'Non noté', variant: 'secondary' as const }
  if (moyenne >= 10) return { label: 'Admis', variant: 'default' as const }
  return { label: 'Non admis', variant: 'destructive' as const }
}

export default function Assessments() {
  const { data, loading, error } = useApi(() => api.getAssessments('1'), [])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (data) {
      const items = Array.isArray(data) ? data : (data as any)?.data ?? []
      setAssessments(items as Assessment[])
    }
  }, [data])

  const updateNote = (id: number, field: 'noteTheorique' | 'notePratique', value: string) => {
    const num = value === '' ? null : Math.min(20, Math.max(0, Number(value)))
    setAssessments(prev =>
      prev.map(a => (a.id === id ? { ...a, [field]: num } : a))
    )
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  const filtered = assessments.filter(a =>
    a.apprenant.toLowerCase().includes(search.toLowerCase()) ||
    a.formation.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Évaluations</h1>
        <div className="flex gap-2">
          <Button
            variant={editing ? 'default' : 'outline'}
            onClick={() => setEditing(!editing)}
            style={editing ? { backgroundColor: '#1423A5' } : undefined}
          >
            <Plus className="mr-2 h-4 w-4" />Saisir les notes
          </Button>
          <Button style={{ backgroundColor: '#B0008F' }}>
            <CheckCircle className="mr-2 h-4 w-4" />Valider les résultats
          </Button>
          <Button variant="outline"><Download className="mr-2 h-4 w-4" /></Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notes des apprenants</CardTitle>
          <Input
            placeholder="Rechercher..."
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
                <th className="pb-3 font-medium text-center">Note théorique</th>
                <th className="pb-3 font-medium text-center">Note pratique</th>
                <th className="pb-3 font-medium text-center">Moyenne</th>
                <th className="pb-3 font-medium">Mention</th>
                <th className="pb-3 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => {
                const moyenne = getMoyenne(a.noteTheorique, a.notePratique)
                const mention = moyenne ? getMention(Number(moyenne)) : '-'
                const statut = getStatut(moyenne ? Number(moyenne) : null)
                return (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-3">{a.apprenant}</td>
                    <td className="py-3">{a.formation}</td>
                    <td className="py-3 text-center">
                      {editing ? (
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          className="w-20 h-8 text-center mx-auto"
                          value={a.noteTheorique ?? ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNote(a.id, 'noteTheorique', e.target.value)}
                        />
                      ) : (
                        a.noteTheorique ?? '-'
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {editing ? (
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          className="w-20 h-8 text-center mx-auto"
                          value={a.notePratique ?? ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNote(a.id, 'notePratique', e.target.value)}
                        />
                      ) : (
                        a.notePratique ?? '-'
                      )}
                    </td>
                    <td className="py-3 text-center font-semibold">{moyenne ?? '-'}</td>
                    <td className="py-3">{mention}</td>
                    <td className="py-3">
                      <Badge variant={statut.variant}>{statut.label}</Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
