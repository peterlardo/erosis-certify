import { useState } from 'react'
import { Award, Eye } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

export default function GenerateCertificate() {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [preview, setPreview] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [selectedSignatory, setSelectedSignatory] = useState('')
  const [generating, setGenerating] = useState(false)

  const { data: learnersData, loading: learnersLoading } = useApi(() => api.getLearners(), [])
  const { data: templatesData, loading: templatesLoading } = useApi(() => api.getTemplates(), [])
  const { data: signatoriesData } = useApi(() => api.getSignatories(), [])
  const { data: coursesData } = useApi(() => api.getCourses(), [])

  const loading = learnersLoading || templatesLoading

  const learners = Array.isArray(learnersData) ? learnersData : (learnersData as any)?.data ?? []
  const templates = Array.isArray(templatesData) ? templatesData : (templatesData as any)?.data ?? []
  const signatories = Array.isArray(signatoriesData) ? signatoriesData : (signatoriesData as any)?.data ?? []
  const courses = Array.isArray(coursesData) ? coursesData : (coursesData as any)?.data ?? []

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      await api.generateCertificate({
        learner_ids: Array.from(selected),
        template_id: selectedTemplate,
        signatory_id: selectedSignatory,
      })
      setSelected(new Set())
    } catch (err) {
      console.error('Generate error:', err)
    } finally {
      setGenerating(false)
    }
  }

  const getLearnerCourse = (learner: any) => {
    const courseId = learner.course_id || learner.courseId || learner.course
    if (!courseId) return ''
    const course = courses.find((c: any) => c.id === courseId || c._id === courseId)
    return course ? (course.title || course.name) : ''
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Génération de certificats</h2>
          <p className="text-sm text-gray-500 mt-1">Générer des certificats pour les apprenants</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreview(!preview)}>
            <Eye className="w-4 h-4 mr-2" /> {preview ? 'Masquer' : 'Aperçu'}
          </Button>
          <Button disabled={selected.size === 0 || generating} onClick={handleGenerate}>
            <Award className="w-4 h-4 mr-2" /> {generating ? 'Génération...' : `Générer (${selected.size})`}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Apprenants prêts pour la certification</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="w-12 px-4 py-3">
                      <input
                        type="checkbox"
                        onChange={() => {
                          if (selected.size === learners.length) setSelected(new Set())
                          else setSelected(new Set(learners.map((l: any) => l.id || l._id)))
                        }}
                        checked={selected.size === learners.length && learners.length > 0}
                        className="rounded"
                      />
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Apprenant</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Formation</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {learners.map((learner: any) => {
                    const lid = learner.id || learner._id
                    return (
                      <tr key={lid} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected.has(lid)}
                            onChange={() => toggleSelect(lid)}
                            className="rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">{learner.name || learner.first_name + ' ' + learner.last_name}</p>
                          <p className="text-xs text-gray-500">{learner.email}</p>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{getLearnerCourse(learner)}</td>
                        <td className="px-4 py-3">
                          <Badge variant="success">Prêt</Badge>
                        </td>
                      </tr>
                    )
                  })}
                  {learners.length === 0 && (
                    <tr><td colSpan={4} className="py-6 text-center text-sm text-gray-400">Aucun apprenant trouvé</td></tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Modèle</label>
                <select
                  className="w-full mt-1 h-9 rounded-md border border-gray-200 bg-white px-3 text-sm"
                  value={selectedTemplate}
                  onChange={e => setSelectedTemplate(e.target.value)}
                >
                  <option value="">Sélectionner un modèle</option>
                  {templates.map((t: any) => (
                    <option key={t.id || t._id} value={t.id || t._id}>
                      {t.name || t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Signataire</label>
                <select
                  className="w-full mt-1 h-9 rounded-md border border-gray-200 bg-white px-3 text-sm"
                  value={selectedSignatory}
                  onChange={e => setSelectedSignatory(e.target.value)}
                >
                  <option value="">Sélectionner un signataire</option>
                  {signatories.map((s: any) => (
                    <option key={s.id || s._id} value={s.id || s._id}>
                      {s.name} - {s.title || s.role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Masques de sécurité</label>
                <div className="mt-1 space-y-1">
                  {['Guilloché standard', 'Filigrane EROSIS', 'Microtexte bordures', 'QR code sécurisé'].map((m) => (
                    <label key={m} className="flex items-center gap-2 text-sm text-gray-600">
                      <input type="checkbox" defaultChecked className="rounded" />
                      {m}
                    </label>
                  ))}
                </div>
              </div>
              <Button className="w-full" disabled={selected.size === 0 || generating} onClick={handleGenerate}>
                <Award className="w-4 h-4 mr-2" /> {generating ? 'Génération...' : 'Générer les certificats'}
              </Button>
            </CardContent>
          </Card>

          {preview && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Aperçu</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-[1.414/1] bg-gradient-to-br from-[#1423A5] to-[#B0008F] rounded-lg flex flex-col items-center justify-center text-white p-6 text-center">
                  <Award className="w-12 h-12 mb-3" />
                  <p className="text-lg font-bold">EROSIS ACADEMY</p>
                  <p className="text-sm opacity-80">Certificat de formation</p>
                  <div className="mt-4 w-full h-0.5 bg-white/30" />
                  <p className="mt-4 text-sm">Jean Mbemba</p>
                  <p className="text-xs opacity-70">ISO/IEC 27001 Lead Implementer</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
