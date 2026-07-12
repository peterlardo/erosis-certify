import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Edit, Shield, Calendar } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

export default function Signatories() {
  const { data: signatories, loading, error } = useApi(() => api.getSignatories(), [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Signataires et cachets</h1>
        <Button style={{ backgroundColor: '#1423A5' }}>+ Ajouter un signataire</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(signatories as any[])?.map((s: any) => (
          <Card key={s.id} className="overflow-hidden">
            <div
              className="h-2"
              style={{
                background: 'linear-gradient(90deg, #1423A5, #B0008F)',
              }}
            />
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{s.name}</h3>
                  <p className="text-sm text-muted-foreground">{s.function}</p>
                </div>
                <Shield className="h-8 w-8 opacity-30" style={{ color: '#1423A5' }} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Organisation:</span>
                  <span className="font-medium">{s.organization}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant={s.status === 'active' ? 'default' : 'secondary'}
                    className={s.status === 'active' ? '' : ''}
                    style={s.status === 'active' ? { backgroundColor: '#1423A5' } : undefined}
                  >
                    {s.status === 'active' ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(s.validFrom).toLocaleDateString('fr-FR')} -{' '}
                    {new Date(s.validUntil).toLocaleDateString('fr-FR')}
                  </span>
                </div>

                <Button variant="outline" size="sm" className="w-full">
                  <Edit className="mr-2 h-4 w-4" />Modifier
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
