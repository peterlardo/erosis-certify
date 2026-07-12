import { useState, useMemo } from 'react'
import { Plus, Search, Upload, ChevronLeft, ChevronRight, Filter, Mail, Phone, MapPin, Building, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

interface LearnerData {
  id: string
  matricule: string
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone: string
  organization: string
  city: string
  country: string
  account_status: 'active' | 'inactive'
  enrolled_courses: number
}

const ITEMS_PER_PAGE = 5

export default function Learners() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const { data: rawData, loading, error } = useApi(() => api.getLearners(), [])
  const learners: LearnerData[] = (rawData as any)?.data ?? []
  const totalLearners = (rawData as any)?.pagination?.total ?? learners.length

  const filtered = useMemo(() => {
    return learners.filter(l => {
      const q = search.toLowerCase()
      const matchesSearch =
        l.matricule.toLowerCase().includes(q) ||
        l.full_name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.organization.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.phone.includes(q)
      const matchesStatus = statusFilter === 'all' || l.account_status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter, learners])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Apprenants</h2>
          <p className="text-sm text-gray-500 mt-1">{totalLearners} apprenants inscrits</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="w-4 h-4 mr-2" /> Import
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" /> Ajouter un apprenant
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[280px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher par matricule, nom, email, organisation..."
                value={search}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setCurrentPage(1) }}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <div className="flex gap-1">
                {(['all', 'active', 'inactive'] as const).map(s => (
                  <Button
                    key={s}
                    variant={statusFilter === s ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => { setStatusFilter(s); setCurrentPage(1) }}
                  >
                    {s === 'all' ? 'Tous' : s === 'active' ? 'Actifs' : 'Inactifs'}
                  </Button>
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-400 ml-auto">
              {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Matricule', 'Nom complet', 'Email', 'Téléphone', 'Organisation', 'Ville', 'Statut'].map(heading => (
                    <th key={heading} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                      {heading}
                    </th>
                  ))}
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                      Aucun apprenant trouvé
                    </td>
                  </tr>
                ) : (
                  paginated.map(learner => (
                    <tr key={learner.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-sm font-mono text-[#1423A5]">{learner.matricule}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1423A5] to-[#B0008F] flex items-center justify-center text-white text-xs font-semibold">
                            {learner.first_name[0]}{learner.last_name[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{learner.full_name}</p>
                            <p className="text-xs text-gray-400">{learner.enrolled_courses} formation{learner.enrolled_courses !== 1 ? 's' : ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-gray-300" />
                          <span className="text-sm text-gray-700">{learner.email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-gray-300" />
                          <span className="text-sm text-gray-700">{learner.phone}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5 text-gray-300" />
                          <span className="text-sm text-gray-700">{learner.organization}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-gray-300" />
                          <span className="text-sm text-gray-700">{learner.city}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={learner.account_status === 'active' ? 'success' : 'destructive'}>
                          {learner.account_status === 'active' ? 'Actif' : 'Inactif'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                          <User className="w-4 h-4 text-gray-300" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          Page {safePage} sur {totalPages}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <Button
              key={p}
              variant={safePage === p ? 'default' : 'outline'}
              size="sm"
              className="min-w-[36px]"
              onClick={() => setCurrentPage(p)}
            >
              {p}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
