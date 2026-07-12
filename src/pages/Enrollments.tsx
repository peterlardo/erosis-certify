import { useState, useEffect } from 'react'
import { UserPlus, Check, X, Clock } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDateShort } from '@/lib/utils'

export default function Enrollments() {
  const { data, loading, error } = useApi(() => api.getEnrollments(), [])
  const [enrollments, setEnrollments] = useState<any[]>([])

  useEffect(() => {
    if (data) {
      const items = Array.isArray(data) ? data : (data as any)?.data ?? []
      setEnrollments(items)
    }
  }, [data])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Inscriptions</h2>
          <p className="text-sm text-gray-500 mt-1">{enrollments.length} inscriptions</p>
        </div>
        <Button>
          <UserPlus className="w-4 h-4 mr-2" /> Nouvelle inscription
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Apprenant</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Formation</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Session</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {enrollments.map((enrollment: any) => (
                <tr key={enrollment.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{enrollment.learner}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{enrollment.course}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{enrollment.session}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDateShort(enrollment.date)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={enrollment.status === 'confirmed' ? 'success' : enrollment.status === 'pending' ? 'warning' : 'destructive'}>
                      {enrollment.status === 'confirmed' ? 'Confirmée' : enrollment.status === 'pending' ? 'En attente' : 'Annulée'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {enrollment.status === 'pending' && (
                        <>
                          <button className="p-1.5 hover:bg-green-50 rounded text-green-600"><Check className="w-4 h-4" /></button>
                          <button className="p-1.5 hover:bg-red-50 rounded text-red-600"><X className="w-4 h-4" /></button>
                        </>
                      )}
                      <button className="p-1.5 hover:bg-gray-100 rounded text-gray-400"><Clock className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
