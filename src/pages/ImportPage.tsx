import { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Upload, Download, FileSpreadsheet, FileType, ArrowRight, History } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const COLUMNS = ['Nom', 'Prénom', 'Email', 'Formation', 'Date début', 'Date fin']

export default function ImportPage() {
  const [dragOver, setDragOver] = useState(false)
  const [importFormat, setImportFormat] = useState('xlsx')
  const [exportFormat, setExportFormat] = useState('xlsx')
  const [exportData, setExportData] = useState('apprenants')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const { data: importsData, loading, refetch } = useApi(() => api.getImportJobs(), [])

  const importJobs = Array.isArray(importsData) ? importsData : (importsData as any)?.data ?? []

  const handleFileUpload = async () => {
    const file = fileRef.current?.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    formData.append('format', importFormat)
    setUploading(true)
    try {
      await api.uploadImport(formData)
      refetch()
    } catch (err) {
      console.error('Upload error:', err)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Import et export</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5" style={{ color: '#1423A5' }} />
              <CardTitle>Import</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
              }`}
              onDragOver={(e: React.DragEvent) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e: React.DragEvent) => { e.preventDefault(); setDragOver(false) }}
            >
              <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
              <p className="font-medium">Glissez-déposez votre fichier ici</p>
              <p className="text-sm text-muted-foreground mb-4">ou cliquez pour parcourir</p>
              <input type="file" className="hidden" id="file-upload" ref={fileRef} />
              <Button variant="outline" asChild>
                <label htmlFor="file-upload" className="cursor-pointer">Parcourir</label>
              </Button>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium">Format:</label>
              <select
                className="border rounded-md px-3 py-2 text-sm"
                value={importFormat}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setImportFormat(e.target.value)}
              >
                <option value="xlsx">XLSX</option>
                <option value="csv">CSV</option>
              </select>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Correspondance des colonnes</h4>
              <div className="bg-gray-50 rounded-md p-3 space-y-2 text-sm">
                {COLUMNS.map(col => (
                  <div key={col} className="flex items-center gap-2">
                    <span className="w-32">{col}</span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    <select className="border rounded px-2 py-1 text-xs flex-1">
                      <option value="">Sélectionner...</option>
                      <option value={col}>{col}</option>
                      <option value={`${col}_fichier`}>{col} (fichier)</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <Button className="w-full" disabled={uploading} onClick={handleFileUpload} style={{ backgroundColor: '#1423A5' }}>
              <Upload className="mr-2 h-4 w-4" />{uploading ? 'Importation...' : 'Importer'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Download className="h-5 w-5" style={{ color: '#B0008F' }} />
              <CardTitle>Export</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium">Format:</label>
              <select
                className="border rounded-md px-3 py-2 text-sm"
                value={exportFormat}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setExportFormat(e.target.value)}
              >
                <option value="xlsx">XLSX</option>
                <option value="csv">CSV</option>
                <option value="pdf">PDF</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium">Données:</label>
              <select
                className="border rounded-md px-3 py-2 text-sm"
                value={exportData}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setExportData(e.target.value)}
              >
                <option value="apprenants">Apprenants</option>
                <option value="certificats">Certificats</option>
                <option value="formateurs">Formateurs</option>
                <option value="presences">Présences</option>
              </select>
            </div>

            <div className="bg-blue-50 rounded-md p-3 text-sm text-blue-800">
              <p className="font-medium">Aperçu de l'export</p>
              <p className="text-blue-600">{exportData === 'apprenants' ? '45 apprenants' : exportData === 'certificats' ? '120 certificats' : exportData === 'formateurs' ? '12 formateurs' : '320 entrées'} seront exportés au format {exportFormat.toUpperCase()}</p>
            </div>

            <Button className="w-full" style={{ backgroundColor: '#B0008F' }}>
              <Download className="mr-2 h-4 w-4" />Exporter
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5" />
            <CardTitle>Historique des imports</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Fichier</th>
                  <th className="pb-3 font-medium">Lignes</th>
                  <th className="pb-3 font-medium">Statut</th>
                  <th className="pb-3 font-medium">Utilisateur</th>
                </tr>
              </thead>
              <tbody>
                {importJobs.map((imp: any, idx: number) => (
                  <tr key={imp.id || idx} className="border-b last:border-0">
                    <td className="py-3">{imp.date || imp.created_at || imp.createdAt}</td>
                    <td className="py-3 flex items-center gap-2">
                      {(imp.file || imp.filename || '').endsWith('.csv') ? <FileType className="h-4 w-4" /> : <FileSpreadsheet className="h-4 w-4" />}
                      {imp.file || imp.filename || ''}
                    </td>
                    <td className="py-3">{imp.lines || imp.rows || imp.count || 0}</td>
                    <td className="py-3">
                      <Badge variant={imp.status === 'success' || imp.status === 'completed' ? 'default' : 'destructive'}>
                        {imp.status === 'success' || imp.status === 'completed' ? 'Succès' : 'Erreur'}
                      </Badge>
                    </td>
                    <td className="py-3">{imp.user || imp.user_name || ''}</td>
                  </tr>
                ))}
                {importJobs.length === 0 && (
                  <tr><td colSpan={5} className="py-6 text-center text-sm text-gray-400">Aucun import effectué</td></tr>
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
