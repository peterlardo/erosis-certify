import { useState, useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Plus, Search, Download, Eye, MoreHorizontal, Award, User, BookOpen, Calendar, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { formatDateShort } from '@/lib/utils'

const statusConfig: Record<string, { label: string, variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  draft: { label: 'Brouillon', variant: 'outline' },
  preparing: { label: 'En préparation', variant: 'outline' },
  pending_validation: { label: 'En attente', variant: 'warning' },
  rejected: { label: 'Rejeté', variant: 'destructive' },
  approved: { label: 'Approuvé', variant: 'success' },
  issued: { label: 'Émis', variant: 'success' },
  valid: { label: 'Valide', variant: 'success' },
  expired: { label: 'Expiré', variant: 'outline' },
  suspended: { label: 'Suspendu', variant: 'warning' },
  revoked: { label: 'Révoqué', variant: 'destructive' },
  replaced: { label: 'Remplacé', variant: 'warning' },
  archived: { label: 'Archivé', variant: 'outline' },
}

export default function Certificates() {
  const { data, loading, error } = useApi(() => api.getCertificates(), [])
  const [certificates, setCertificates] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    if (data) {
      const items = Array.isArray(data) ? data : (data as any)?.data ?? []
      setCertificates(items)
    }
  }, [data])

  const filtered = certificates.filter(c => {
    const matchesSearch = c.number.toLowerCase().includes(search.toLowerCase()) ||
      c.learner.toLowerCase().includes(search.toLowerCase()) ||
      c.course.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const statuses = ['all', 'valid', 'issued', 'pending_validation', 'expired', 'revoked', 'replaced']
  const statusLabels: Record<string, string> = {
    all: 'Tous',
    valid: 'Valides',
    issued: 'Émis',
    pending_validation: 'En attente',
    expired: 'Expirés',
    revoked: 'Révoqués',
    replaced: 'Remplacés',
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Certificats</h2>
          <p className="text-sm text-gray-500 mt-1">{certificates.length} certificats</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" /> Exporter
          </Button>
          <Button asChild>
            <a href="/certificates/generate"><Plus className="w-4 h-4 mr-2" /> Générer</a>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Rechercher un certificat..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-1">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                statusFilter === s
                  ? 'bg-[#1423A5] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {statusLabels[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">N° Certificat</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Apprenant</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Formation</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Dates</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Mention</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((cert: any) => (
              <tr key={cert.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#B0008F]" />
                    <span className="text-sm font-medium text-gray-900">{cert.number}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{cert.learner}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{cert.course}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{formatDateShort(cert.date)}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-700">{cert.mention}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusConfig[cert.status]?.variant}>
                    {statusConfig[cert.status]?.label}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button className="p-1.5 hover:bg-gray-100 rounded text-gray-400" title="Voir">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 hover:bg-gray-100 rounded text-gray-400" title="QR Code">
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 hover:bg-gray-100 rounded text-gray-400" title="Télécharger">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 hover:bg-gray-100 rounded text-gray-400" title="Plus">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
