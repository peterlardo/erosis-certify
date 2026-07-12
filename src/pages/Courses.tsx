import { useState } from 'react'
import { Plus, Search, Filter, MoreHorizontal, BookOpen, Clock, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const statusColors: Record<string, 'success' | 'outline' | 'warning' | 'destructive'> = {
  active: 'success',
  draft: 'outline',
  suspended: 'warning',
  archived: 'destructive',
}

const modeLabels: Record<string, string> = {
  'en ligne': 'En ligne',
  'présentiel': 'Présentiel',
  'hybride': 'Hybride',
}

export default function Courses() {
  const [search, setSearch] = useState('')
  const { data: rawData, loading, error } = useApi(() => api.getCourses(), [])
  const courses = (rawData as any)?.data ?? []
  const totalCourses = (rawData as any)?.pagination?.total ?? courses.length

  const filtered = courses.filter((c: any) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Formations</h2>
          <p className="text-sm text-gray-500 mt-1">{totalCourses} formations</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> Nouvelle formation
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Rechercher une formation..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" /> Filtres
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((course) => (
          <Card key={course.id} className="hover:shadow-md transition-shadow group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <Badge variant={statusColors[course.status]}>
                  {course.status === 'active' ? 'Active' : course.status}
                </Badge>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <MoreHorizontal className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{course.title}</h3>
              <p className="text-xs text-gray-500 mb-3">Code: {course.code}</p>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <BookOpen className="w-4 h-4 mr-2 text-gray-400" />
                  {course.category}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2 text-gray-400" />
                  {course.duration} {course.unit}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2 text-gray-400" />
                  {course.learners} apprenants
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                <Badge variant="outline">{modeLabels[course.mode]}</Badge>
                <span className="text-xs text-gray-400">{course.level}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
