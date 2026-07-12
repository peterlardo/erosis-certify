import { Plus, Edit, Copy, Trash2, Eye, FileText, Layout } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

export default function CertificateTemplates() {
  const { data: templates, loading, error } = useApi(() => api.getTemplates(), [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Modèles de certificats</h2>
          <p className="text-sm text-gray-500 mt-1">{(templates as any[])?.length ?? 0} modèles</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Layout className="w-4 h-4 mr-2" /> Éditeur visuel
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" /> Nouveau modèle
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(templates as any[])?.map((template: any) => (
          <Card key={template.id} className="hover:shadow-md transition-shadow group overflow-hidden">
            <div className={`h-32 ${template.status === 'active' ? 'bg-gradient-to-br from-[#1423A5] to-[#B0008F]' : 'bg-gradient-to-br from-gray-300 to-gray-400'} flex items-center justify-center relative`}>
              <FileText className="w-12 h-12 text-white/60" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                <Button variant="secondary" size="sm" className="text-white border-white">
                  <Eye className="w-4 h-4 mr-1" /> Aperçu
                </Button>
              </div>
              <div className="absolute top-2 right-2">
                <Badge variant={template.status === 'active' ? 'success' : 'outline'}>
                  {template.status === 'active' ? 'Actif' : 'Brouillon'}
                </Badge>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-1">{template.name}</h3>
              <p className="text-xs text-gray-500 mb-3">{template.description}</p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{template.orientation}</span>
                <span>{template.elements} éléments</span>
              </div>
              <div className="flex gap-1 mt-3 pt-3 border-t border-gray-100">
                <Button variant="ghost" size="sm" className="flex-1">
                  <Edit className="w-3.5 h-3.5 mr-1" /> Modifier
                </Button>
                <Button variant="ghost" size="sm">
                  <Copy className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
