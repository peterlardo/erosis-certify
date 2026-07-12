import { useState, useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Download } from 'lucide-react'

interface AuditEntry {
  id: number
  date: string
  time: string
  user: string
  role: string
  action: string
  type: 'create' | 'update' | 'delete' | 'login' | 'export'
  details: string
  ip: string
}

const ACTION_TYPES = ['create', 'update', 'delete', 'login', 'export']
const TYPE_COLORS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  create: 'default',
  update: 'secondary',
  delete: 'destructive',
  login: 'outline',
  export: 'default',
}

const ACTION_LABELS: Record<string, string> = {
  create: 'Création',
  update: 'Modification',
  delete: 'Suppression',
  login: 'Connexion',
  export: 'Export',
}

export default function AuditLog() {
  const { data, loading, error } = useApi(() => api.getAuditLogs(), [])
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([])
  const [filterType, setFilterType] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  useEffect(() => {
    if (data) {
      const items = Array.isArray(data) ? data : (data as any)?.data ?? []
      setAuditEntries(items as AuditEntry[])
    }
  }, [data])

  const filtered = auditEntries.filter(e => {
    if (filterType !== 'all' && e.type !== filterType) return false
    if (search && !e.user.toLowerCase().includes(search.toLowerCase()) && !e.action.toLowerCase().includes(search.toLowerCase()) && !e.details.toLowerCase().includes(search.toLowerCase())) return false
    if (dateFrom && e.date < dateFrom) return false
    if (dateTo && e.date > dateTo) return false
    return true
  })

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Journal d'audit</h1>
        <Button variant="outline"><Download className="mr-2 h-4 w-4" />Exporter</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle>Filtres</CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                className="border rounded-md px-3 py-2 text-sm"
                value={filterType}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterType(e.target.value)}
              >
                <option value="all">Tous les types</option>
                {ACTION_TYPES.map(t => (
                  <option key={t} value={t}>{ACTION_LABELS[t]}</option>
                ))}
              </select>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDateFrom(e.target.value)}
                className="w-40"
              />
              <Input
                type="date"
                value={dateTo}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDateTo(e.target.value)}
                className="w-40"
              />
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                className="w-60"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 font-medium">Date/Heure</th>
                <th className="pb-3 font-medium">Utilisateur</th>
                <th className="pb-3 font-medium">Rôle</th>
                <th className="pb-3 font-medium">Action</th>
                <th className="pb-3 font-medium">Type</th>
                <th className="pb-3 font-medium">Détails</th>
                <th className="pb-3 font-medium">IP</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="py-3 whitespace-nowrap">
                    {new Date(e.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    <br />
                    <span className="text-xs text-muted-foreground">{e.time}</span>
                  </td>
                  <td className="py-3">{e.user}</td>
                  <td className="py-3">{e.role}</td>
                  <td className="py-3">{e.action}</td>
                  <td className="py-3">
                    <Badge variant={TYPE_COLORS[e.type] || 'outline'}>
                      {ACTION_LABELS[e.type] || e.type}
                    </Badge>
                  </td>
                  <td className="py-3 max-w-xs truncate">{e.details}</td>
                  <td className="py-3 text-xs font-mono">{e.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
