import { Shield, Eye, Edit, ToggleLeft, ToggleRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const typeLabels: Record<string, string> = {
  guilloche: 'Guilloché',
  watermark: 'Filigrane',
  microtext: 'Microtexte',
  rosette: 'Rosace',
  anti_copy: 'Anti-copie',
  secure_background: 'Fond sécurisé',
  holographic: 'Holographique',
  digital_seal: 'Sceau numérique',
  border: 'Bordure',
}

export default function SecurityMasks() {
  const { data: masks, loading, error } = useApi(() => api.getSecurityMasks(), [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Masques de sécurité</h2>
          <p className="text-sm text-gray-500 mt-1">Bibliothèque d'éléments de sécurité graphique</p>
        </div>
        <Button>
          <Shield className="w-4 h-4 mr-2" /> Nouveau masque
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(masks as any[])?.map((mask: any) => (
          <Card key={mask.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#1423A5]/10 to-[#B0008F]/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-[#1423A5]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-gray-900">{mask.name}</h3>
                    <Badge variant="outline" className="mt-0.5 text-[10px] px-1.5 py-0">
                      {typeLabels[mask.type]}
                    </Badge>
                  </div>
                </div>
                <button
                  className={`p-1.5 rounded-lg transition-colors ${
                    mask.active ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-50'
                  }`}
                >
                  {mask.active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-gray-500 mb-3">{mask.description}</p>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className={`text-xs font-medium ${mask.active ? 'text-green-600' : 'text-gray-400'}`}>
                  {mask.active ? 'Actif' : 'Inactif'}
                </span>
                <div className="flex gap-1">
                  <button className="p-1 hover:bg-gray-100 rounded text-gray-400">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded text-gray-400">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
