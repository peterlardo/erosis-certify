import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Save, Shield, Mail, FileText, Settings2, Eye, EyeOff } from 'lucide-react'
import { api } from '@/lib/api'

type Tab = 'general' | 'securite' | 'email' | 'mentions'

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'general', label: 'Général', icon: <Settings2 className="h-4 w-4" /> },
  { key: 'securite', label: 'Sécurité', icon: <Shield className="h-4 w-4" /> },
  { key: 'email', label: 'Email', icon: <Mail className="h-4 w-4" /> },
  { key: 'mentions', label: 'Mentions légales', icon: <FileText className="h-4 w-4" /> },
]

export default function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>('general')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    center_name: '',
    company: '',
    slogan: '',
    logo_url: '',
    primary_color: '#1423A5',
    secondary_color: '#B0008F',
    email: '',
    website: '',
    timezone: 'Africa/Dakar',
    smtp_server: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_password: '',
    sender_email: '',
    sender_name: '',
    legal_name: '',
    legal_address: '',
    legal_siret: '',
    legal_director: '',
    legal_host: '',
    legal_text: '',
    privacy_policy: '',
    password_min_length: '8',
    password_expiry: '90',
    require_uppercase: true,
    require_digit: true,
    require_special: false,
    mfa_enabled: false,
    session_timeout: '60',
    current_password: '',
  })

  const update = (field: string, value: unknown) => setForm(prev => ({ ...prev, [field]: value }))

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.getCenter().catch(() => null),
      api.getSettings().catch(() => null),
    ]).then(([center, settings]) => {
      if (center) {
        const c = center as Record<string, unknown>
        update('center_name', c.name || c.center_name || '')
        update('company', c.company || '')
        update('slogan', c.slogan || '')
        update('logo_url', c.logo_url || c.logo || '')
        update('primary_color', c.primary_color || '#1423A5')
        update('secondary_color', c.secondary_color || '#B0008F')
        update('email', c.email || '')
        update('website', c.website || '')
        update('timezone', c.timezone || 'Africa/Dakar')
      }
      if (settings) {
        const s = settings as Record<string, unknown>
        update('smtp_server', s.smtp_server || '')
        update('smtp_port', String(s.smtp_port || '587'))
        update('smtp_user', s.smtp_user || '')
        update('smtp_password', s.smtp_password || '')
        update('sender_email', s.sender_email || '')
        update('sender_name', s.sender_name || '')
        update('legal_name', s.legal_name || '')
        update('legal_address', s.legal_address || '')
        update('legal_siret', s.legal_siret || '')
        update('legal_director', s.legal_director || '')
        update('legal_host', s.legal_host || '')
        update('legal_text', s.legal_text || '')
        update('privacy_policy', s.privacy_policy || '')
        update('password_min_length', String(s.password_min_length || '8'))
        update('password_expiry', String(s.password_expiry || '90'))
        update('require_uppercase', s.require_uppercase ?? true)
        update('require_digit', s.require_digit ?? true)
        update('require_special', s.require_special ?? false)
        update('mfa_enabled', s.mfa_enabled ?? false)
        update('session_timeout', String(s.session_timeout || '60'))
      }
    }).catch(() => setError('Erreur lors du chargement des paramètres'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = useCallback(async () => {
    setSaving(true)
    setError(null)
    try {
      await Promise.all([
        api.updateCenter({
          name: form.center_name,
          company: form.company,
          slogan: form.slogan,
          logo_url: form.logo_url,
          primary_color: form.primary_color,
          secondary_color: form.secondary_color,
          email: form.email,
          website: form.website,
          timezone: form.timezone,
        }),
        api.updateSettings({
          smtp_server: form.smtp_server,
          smtp_port: parseInt(form.smtp_port),
          smtp_user: form.smtp_user,
          smtp_password: form.smtp_password,
          sender_email: form.sender_email,
          sender_name: form.sender_name,
          legal_name: form.legal_name,
          legal_address: form.legal_address,
          legal_siret: form.legal_siret,
          legal_director: form.legal_director,
          legal_host: form.legal_host,
          legal_text: form.legal_text,
          privacy_policy: form.privacy_policy,
          password_min_length: parseInt(form.password_min_length),
          password_expiry: parseInt(form.password_expiry),
          require_uppercase: form.require_uppercase,
          require_digit: form.require_digit,
          require_special: form.require_special,
          mfa_enabled: form.mfa_enabled,
          session_timeout: form.session_timeout,
        }),
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }, [form])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>

  const tabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Informations générales</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Nom du centre</label>
                  <Input value={form.center_name} onChange={e => update('center_name', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Entreprise</label>
                  <Input value={form.company} onChange={e => update('company', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Slogan</label>
                  <Input value={form.slogan} onChange={e => update('slogan', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">URL du logo</label>
                  <Input value={form.logo_url} onChange={e => update('logo_url', e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Personnalisation</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Couleur principale</label>
                  <div className="flex gap-2 items-center">
                    <Input type="color" value={form.primary_color} onChange={e => update('primary_color', e.target.value)} className="w-12 h-10 p-1" />
                    <Input value={form.primary_color} onChange={e => update('primary_color', e.target.value)} className="flex-1" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Couleur secondaire</label>
                  <div className="flex gap-2 items-center">
                    <Input type="color" value={form.secondary_color} onChange={e => update('secondary_color', e.target.value)} className="w-12 h-10 p-1" />
                    <Input value={form.secondary_color} onChange={e => update('secondary_color', e.target.value)} className="flex-1" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input value={form.email} onChange={e => update('email', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Site web</label>
                  <Input value={form.website} onChange={e => update('website', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Fuseau horaire</label>
                  <select className="border rounded-md px-3 py-2 text-sm w-full" value={form.timezone} onChange={e => update('timezone', e.target.value)}>
                    <option value="Africa/Dakar">Afrique/Dakar (UTC+0)</option>
                    <option value="Africa/Abidjan">Afrique/Abidjan (UTC+0)</option>
                    <option value="Europe/Paris">Europe/Paris (UTC+1)</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'securite':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Politique de mot de passe</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Longueur minimale</label>
                    <Input type="number" value={form.password_min_length} onChange={e => update('password_min_length', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Expiration (jours)</label>
                    <Input type="number" value={form.password_expiry} onChange={e => update('password_expiry', e.target.value)} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="maj" checked={form.require_uppercase} onChange={e => update('require_uppercase', e.target.checked)} />
                  <label htmlFor="maj">Exiger une majuscule</label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="chiffre" checked={form.require_digit} onChange={e => update('require_digit', e.target.checked)} />
                  <label htmlFor="chiffre">Exiger un chiffre</label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="special" checked={form.require_special} onChange={e => update('require_special', e.target.checked)} />
                  <label htmlFor="special">Exiger un caractère spécial</label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Authentification</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Authentification multi-facteurs (MFA)</p>
                    <p className="text-sm text-muted-foreground">Renforcez la sécurité des comptes</p>
                  </div>
                  <div className="relative inline-flex cursor-pointer items-center">
                    <input type="checkbox" className="peer sr-only" id="mfa" checked={form.mfa_enabled} onChange={e => update('mfa_enabled', e.target.checked)} />
                    <div className="h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Délai d'expiration de session</p>
                    <p className="text-sm text-muted-foreground">Déconnexion automatique après inactivité</p>
                  </div>
                  <select className="border rounded-md px-3 py-2 text-sm" value={form.session_timeout} onChange={e => update('session_timeout', e.target.value)}>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 heure</option>
                    <option value="240">4 heures</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Mot de passe actuel</CardTitle></CardHeader>
              <CardContent>
                <div className="relative max-w-sm">
                  <Input type={showPassword ? 'text' : 'password'} value={form.current_password} onChange={e => update('current_password', e.target.value)} />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'email':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Configuration SMTP</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Serveur SMTP</label>
                  <Input value={form.smtp_server} onChange={e => update('smtp_server', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Port</label>
                  <Input type="number" value={form.smtp_port} onChange={e => update('smtp_port', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Nom d'utilisateur</label>
                  <Input value={form.smtp_user} onChange={e => update('smtp_user', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Mot de passe</label>
                  <Input type="password" value={form.smtp_password} onChange={e => update('smtp_password', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Email expéditeur</label>
                  <Input value={form.sender_email} onChange={e => update('sender_email', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Nom expéditeur</label>
                  <Input value={form.sender_name} onChange={e => update('sender_name', e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Modèles d'emails</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Personnalisez les modèles d'emails envoyés aux utilisateurs (certificats, notifications, etc.)</p>
                <div className="mt-3 space-y-2">
                  {['Certificat délivré', 'Réinitialisation mot de passe', 'Notification inscription', 'Rappel expiration'].map(tpl => (
                    <div key={tpl} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                      <span className="text-sm">{tpl}</span>
                      <Button variant="outline" size="sm">Modifier</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'mentions':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Mentions légales</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Raison sociale</label>
                  <Input value={form.legal_name} onChange={e => update('legal_name', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Adresse</label>
                  <Input value={form.legal_address} onChange={e => update('legal_address', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">SIRET / RC</label>
                  <Input value={form.legal_siret} onChange={e => update('legal_siret', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Directeur de publication</label>
                  <Input value={form.legal_director} onChange={e => update('legal_director', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Hébergeur</label>
                  <Input value={form.legal_host} onChange={e => update('legal_host', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Texte des mentions légales</label>
                  <textarea
                    className="border rounded-md p-3 text-sm w-full min-h-[120px]"
                    value={form.legal_text}
                    onChange={e => update('legal_text', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Politique de confidentialité</CardTitle></CardHeader>
              <CardContent>
                <textarea
                  className="border rounded-md p-3 text-sm w-full min-h-[120px]"
                  value={form.privacy_policy}
                  onChange={e => update('privacy_policy', e.target.value)}
                />
              </CardContent>
            </Card>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Paramètres</h1>
        <Button onClick={handleSave} disabled={saving} style={{ backgroundColor: '#1423A5' }}>
          <Save className="mr-2 h-4 w-4" />{saving ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </div>

      {error && <div className="text-red-600 p-3 bg-red-50 rounded-md text-sm">{error}</div>}

      <div className="flex gap-1 border-b">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-[#1423A5] text-[#1423A5]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {tabContent()}

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} style={{ backgroundColor: '#1423A5' }}>
          <Save className="mr-2 h-4 w-4" />{saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </Button>
      </div>
    </div>
  )
}
