import { Link } from 'react-router-dom'
import {
  Users, FileText, Award, AlertTriangle, Clock,
  BookOpen, Calendar, UserCheck, Plus, Download, Search,
  Edit, TrendingUp, Activity, Shield, CheckCircle,
  ArrowRight, Sparkles, Bell, ChevronDown,
  GraduationCap, BarChart3, RefreshCw,
  ChevronRight, Dot, CircleDashed,
  ArrowUpRight, ArrowDownRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const monthly = [
  { month: 'Jan', certificats: 65, apprenants: 120 },
  { month: 'Fév', certificats: 78, apprenants: 135 },
  { month: 'Mar', certificats: 90, apprenants: 150 },
  { month: 'Avr', certificats: 85, apprenants: 140 },
  { month: 'Mai', certificats: 110, apprenants: 175 },
  { month: 'Juin', certificats: 130, apprenants: 190 },
  { month: 'Juil', certificats: 145, apprenants: 210 },
]

const weekly = [
  { day: 'Lun', taux: 93 }, { day: 'Mar', taux: 88 },
  { day: 'Mer', taux: 96 }, { day: 'Jeu', taux: 91 },
  { day: 'Ven', taux: 85 }, { day: 'Sam', taux: 78 },
]

const formations = [
  { name: 'ISO 27001 Lead Implementer', apprenants: 48, progression: 94, color: '#1423A5' },
  { name: 'Cybersécurité avancée', apprenants: 36, progression: 88, color: '#B0008F' },
  { name: 'Management de projet PMP', apprenants: 32, progression: 91, color: '#059669' },
  { name: 'Excel Avancé & Power BI', apprenants: 28, progression: 85, color: '#D97706' },
  { name: 'RGPD & Protection données', apprenants: 22, progression: 90, color: '#7C3AED' },
]

const equipe = [
  { nom: 'Dr. Antoine Nkala', role: 'Formateur principal', initiales: 'AN', couleur: 'from-[#1423A5] to-[#1E3A8A]', formations: 4, note: 4.9 },
  { nom: 'Mme. Céline Mbemba', role: 'Responsable pédagogique', initiales: 'CM', couleur: 'from-[#B0008F] to-[#831843]', formations: 3, note: 4.8 },
  { nom: 'M. Franck Moussavou', role: 'Coordinateur', initiales: 'FM', couleur: 'from-[#059669] to-[#047857]', formations: 5, note: 4.7 },
  { nom: 'Mme. Rachel Nzala', role: 'Formatrice', initiales: 'RN', couleur: 'from-[#D97706] to-[#B45309]', formations: 2, note: 4.9 },
]

const actions = [
  { to: '/courses', icon: Plus, label: 'Nouvelle formation', desc: 'Créer un programme', couleur: 'from-[#1423A5] to-[#1E3A8A]' },
  { to: '/sessions', icon: Calendar, label: 'Nouvelle session', desc: 'Planifier', couleur: 'from-[#7C3AED] to-[#5B21B6]' },
  { to: '/learners', icon: UserCheck, label: 'Ajouter un apprenant', desc: 'Inscription', couleur: 'from-[#059669] to-[#047857]' },
  { to: '/certificates/generate', icon: Award, label: 'Générer certificats', desc: 'Émission', couleur: 'from-[#B0008F] to-[#831843]' },
  { to: '/certificates', icon: FileText, label: 'Tous les certificats', desc: 'Gestion', couleur: 'from-[#4B5563] to-[#374151]' },
]

function TooltipRecharts({ active, payload, label }: any) {
  if (!active || !payload) return null
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-xl border border-gray-100 shadow-lg px-4 py-3 text-sm">
      <p className="text-gray-500 font-medium mb-1.5">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-gray-600">{p.name}:</span>
          <span className="font-semibold text-gray-900">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { data: coursesData, loading: cLoad } = useApi(() => api.getCourses(), [])
  const { data: learnersData, loading: lLoad } = useApi(() => api.getLearners(), [])
  const { data: certsData, loading: certLoad } = useApi(() => api.getCertificates(), [])
  const { data: auditData, loading: aLoad } = useApi(() => api.getAuditLogs(), [])

  const busy = cLoad || lLoad || certLoad || aLoad

  const courses = Array.isArray(coursesData) ? coursesData : (coursesData as any)?.data ?? []
  const learners = Array.isArray(learnersData) ? learnersData : (learnersData as any)?.data ?? []
  const certs = Array.isArray(certsData) ? certsData : (certsData as any)?.data ?? []
  const logs = Array.isArray(auditData) ? auditData : (auditData as any)?.data ?? []

  const totalCerts = certs.length
  const valides = certs.filter((c: any) => c.status === 'valid' || c.status === 'valide' || c.status === 'issued' || !c.status).length
  const revoques = certs.filter((c: any) => c.status === 'revoked').length
  const enAttente = certs.filter((c: any) => c.status === 'pending' || c.status === 'draft').length
  const totalApprenants = learners.length
  const actives = courses.filter((c: any) => c.status === 'active').length
  const taux = totalCerts > 0 ? Math.round((valides / totalCerts) * 100) : 0

  const stats = [
    { label: 'Certificats émis', valeur: totalCerts, icon: Award, couleur: '#1423A5', bg: 'from-[#1423A5] to-[#1E3A8A]', hausse: true, pct: '+12%' },
    { label: 'Taux de réussite', valeur: `${taux}%`, icon: CheckCircle, couleur: '#059669', bg: 'from-[#059669] to-[#047857]', hausse: true, pct: '+8%' },
    { label: 'En attente', valeur: enAttente, icon: CircleDashed, couleur: '#D97706', bg: 'from-[#D97706] to-[#B45309]', hausse: false, pct: '-3%' },
    { label: 'Formations actives', valeur: actives, icon: BookOpen, couleur: '#06B6D4', bg: 'from-[#06B6D4] to-[#0891B2]', hausse: true, pct: '+2' },
    { label: 'Apprenants', valeur: totalApprenants, icon: Users, couleur: '#7C3AED', bg: 'from-[#7C3AED] to-[#5B21B6]', hausse: true, pct: '+15%' },
    { label: 'Révoqués', valeur: revoques, icon: Shield, couleur: '#EF4444', bg: 'from-[#EF4444] to-[#DC2626]', hausse: false, pct: '+1' },
  ]

  const recent = logs.length > 0 ? logs.slice(0, 4).map((l: any) => ({
    action: l.action || 'Action',
    user: l.user || 'Système',
    target: l.details || '',
    time: l.created_at ? new Date(l.created_at).toLocaleDateString('fr-FR') : '',
    type: l.entity_type || '',
  })) : []

  if (busy) return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-[3px] border-gray-100 rounded-full" />
        <div className="absolute inset-0 border-[3px] border-[#1423A5] rounded-full border-t-transparent animate-spin" />
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      {/* ===== HEADER ===== */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#1423A5]/[0.03] via-transparent to-[#B0008F]/[0.03] rounded-3xl -m-6 p-6 pointer-events-none" />
        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1 h-10 rounded-full bg-gradient-to-b from-[#1423A5] to-[#B0008F]" />
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Tableau de bord</h1>
                  <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] bg-[#1423A5] text-white rounded-md">Live</span>
                </div>
                <p className="text-sm text-gray-400 mt-0.5">
                  <span className="text-gray-800 font-medium">EROSIS CERTIFY</span>
                  <Dot className="w-3 h-3 inline text-gray-300" />
                  <span>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300" />
              <input type="text" placeholder="Rechercher..." className="pl-9 pr-3.5 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1423A5]/10 focus:border-[#1423A5]/30 w-48 placeholder:text-gray-300 transition-all" />
            </div>
            <button className="relative p-2 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
              <Bell className="w-3.5 h-3.5 text-gray-500" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#B0008F] rounded-full ring-2 ring-white" />
            </button>
            <div className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5 cursor-pointer hover:border-gray-300 transition-colors">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1423A5] to-[#B0008F] flex items-center justify-center text-white text-[10px] font-bold">AD</div>
              <div className="hidden sm:block">
                <p className="text-xs font-medium text-gray-900 leading-tight">Admin</p>
                <p className="text-[10px] text-gray-400 leading-tight">Super Admin</p>
              </div>
              <ChevronDown className="w-3 h-3 text-gray-300" />
            </div>
            <Button className="hidden md:flex bg-[#1423A5] hover:bg-[#1423A5]/90 text-white rounded-xl shadow-sm text-xs h-9">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Nouveau
            </Button>
          </div>
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {stats.map((s, i) => (
          <div key={s.label} className="group bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_-4px_rgba(0,0,0,0.04)] transition-all duration-500 animate-fade-in-up" style={{ animationDelay: `${0.06 * i}s` }}>
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.bg} flex items-center justify-center shadow-sm`}>
                  <s.icon className="w-3.5 h-3.5 text-white" />
                </div>
                <div className={`flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-md ${s.hausse ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                  {s.hausse ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                  {s.pct}
                </div>
              </div>
              <p className="text-[11px] text-gray-400 font-medium tracking-wide">{s.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5 tabular-nums">{typeof s.valeur === 'number' ? s.valeur.toLocaleString() : s.valeur}</p>
            </div>
            <div className="mx-4 h-[2px] bg-gray-50 rounded-full overflow-hidden">
              <div className="h-full w-0 group-hover:w-full transition-all duration-1000 ease-out rounded-full" style={{ backgroundColor: s.couleur }} />
            </div>
          </div>
        ))}
      </div>

      {/* ===== CHARTS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Évolution */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#1423A5] flex items-center justify-center shadow-sm">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Évolution annuelle</h3>
                <p className="text-[11px] text-gray-400">Certificats et apprenants par mois</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {[
                { label: 'Certificats', color: '#1423A5' },
                { label: 'Apprenants', color: '#B0008F' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                  <span className="text-[11px] text-gray-400">{l.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1423A5" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#1423A5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gMagenta" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B0008F" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#B0008F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} dx={-4} />
                <Tooltip content={<TooltipRecharts />} />
                <Area type="monotone" dataKey="certificats" stroke="#1423A5" strokeWidth={2} fill="url(#gBlue)" dot={false} activeDot={{ r: 4, fill: '#1423A5', stroke: '#fff', strokeWidth: 2 }} />
                <Area type="monotone" dataKey="apprenants" stroke="#B0008F" strokeWidth={2} fill="url(#gMagenta)" dot={false} activeDot={{ r: 4, fill: '#B0008F', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Anneau + Barres */}
        <div className="lg:col-span-5 space-y-6">
          {/* Taux */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#059669] to-[#047857] flex items-center justify-center shadow-sm">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Taux de complétion</h3>
                  <p className="text-[11px] text-gray-400">Global des formations</p>
                </div>
              </div>
              <span className="text-lg font-bold text-[#059669] tabular-nums">{taux}%</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#F3F4F6" strokeWidth="2.5" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#cGrad)" strokeWidth="2.5" strokeDasharray={`${taux} ${100 - taux}`} strokeLinecap="round" className="transition-all duration-1000" />
                  <defs>
                    <linearGradient id="cGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#1423A5" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-lg font-bold text-gray-900">{taux}%</span>
                </div>
              </div>
              <div className="flex-1 space-y-2.5">
                {[
                  { label: 'Certifiés', valeur: valides, total: totalCerts || 1, color: '#059669' },
                  { label: 'En attente', valeur: enAttente, total: totalCerts || 1, color: '#D97706' },
                  { label: 'Révoqués', valeur: revoques, total: totalCerts || 1, color: '#EF4444' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[11px] text-gray-400 flex-1">{item.label}</span>
                    <span className="text-[11px] font-semibold text-gray-700 tabular-nums">{item.valeur}</span>
                    <div className="w-12 h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(item.valeur / item.total) * 100}%`, backgroundColor: item.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Assiduité */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] flex items-center justify-center shadow-sm">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Assiduité hebdomadaire</h3>
                <p className="text-[11px] text-gray-400">Taux de présence</p>
              </div>
            </div>
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly} barSize={24}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} dy={6} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip content={<TooltipRecharts />} />
                  <Bar dataKey="taux" radius={[4, 4, 0, 0]}>
                    {weekly.map((_, i) => (
                      <Cell key={i} fill={i === 2 ? '#1423A5' : '#1423A5'} fillOpacity={0.7 - i * 0.06} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ===== BOTTOM ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top formations */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D97706] to-[#B45309] flex items-center justify-center shadow-sm">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Top formations</h3>
                <p className="text-[11px] text-gray-400">Les plus actives</p>
              </div>
            </div>
            <Link to="/courses" className="text-[11px] font-medium text-[#1423A5] hover:text-[#B0008F] transition-colors">Voir tout →</Link>
          </div>
          <div className="space-y-2">
            {formations.map((f, i) => (
              <div key={f.name} className="group flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                <div className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-bold shadow-sm" style={{ backgroundColor: f.color }}>
                  {f.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">{f.name}</p>
                  <p className="text-[10px] text-gray-400">{f.apprenants} apprenants</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-bold tabular-nums" style={{ color: f.color }}>{f.progression}%</p>
                  <div className="w-14 h-1 bg-gray-100 rounded-full overflow-hidden mt-0.5">
                    <div className="h-full rounded-full" style={{ width: `${f.progression}%`, backgroundColor: f.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activité */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#B0008F] to-[#831843] flex items-center justify-center shadow-sm">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Activité récente</h3>
                <p className="text-[11px] text-gray-400">Dernières actions</p>
              </div>
            </div>
            <Link to="/audit" className="text-[11px] font-medium text-[#1423A5] hover:text-[#B0008F] transition-colors">Voir tout →</Link>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Aucune activité récente</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-[7px] top-2 bottom-2 w-[1px] bg-gradient-to-b from-[#1423A5] via-[#B0008F] to-transparent" />
              <div className="space-y-0">
                {recent.map((item, i) => (
                  <div key={i} className="relative flex items-start gap-3 py-2.5 group hover:bg-gray-50 rounded-lg -mx-2 px-2 transition-colors">
                    <div className="relative z-10 w-[15px] h-[15px] rounded-full border-2 border-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm" style={{ backgroundColor: i === 0 ? '#1423A5' : i === 1 ? '#059669' : i === 2 ? '#D97706' : '#7C3AED' }}>
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{item.action}</p>
                      <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5">
                        <span className="text-gray-500 font-medium">{item.user}</span>
                        {item.target && <><span>·</span><span className="truncate">{item.target}</span></>}
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-300 whitespace-nowrap mt-0.5">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Équipe */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#06B6D4] to-[#0891B2] flex items-center justify-center shadow-sm">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Équipe pédagogique</h3>
                <p className="text-[11px] text-gray-400">Formateurs actifs</p>
              </div>
            </div>
            <Link to="/trainers" className="text-[11px] font-medium text-[#1423A5] hover:text-[#B0008F] transition-colors">Voir tout →</Link>
          </div>
          <div className="space-y-2">
            {equipe.map(m => (
              <div key={m.nom} className="group flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${m.couleur} flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                  {m.initiales}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900">{m.nom}</p>
                  <p className="text-[10px] text-gray-400">{m.role} · {m.formations} formations</p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-gray-700 tabular-nums">{m.note}</span>
                  <svg className="w-3 h-3 fill-[#F59E0B]" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== QUICK ACTIONS ===== */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] p-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1423A5] to-[#B0008F] flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Actions rapides</h3>
              <p className="text-[11px] text-gray-400">Fonctionnalités principales</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <RefreshCw className="w-3 h-3" />
            <span>Temps réel</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {actions.map((a, i) => (
            <Link key={a.to} to={a.to} className="group relative overflow-hidden rounded-lg border border-gray-100 bg-white hover:border-gray-200 hover:shadow-md transition-all duration-300">
              <div className={`absolute inset-0 bg-gradient-to-br ${a.couleur} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-300`} />
              <div className="p-3.5 flex items-center gap-3 relative">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${a.couleur} flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110`}>
                  <a.icon className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900 group-hover:text-[#1423A5] transition-colors">{a.label}</p>
                  <p className="text-[10px] text-gray-400">{a.desc}</p>
                </div>
                <ChevronRight className="w-3 h-3 text-gray-200 ml-auto group-hover:text-gray-400 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="pt-6 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
        <div className="flex items-center gap-3">
          <span>© 2026 EROSIS CONSEIL</span>
          <span className="w-1 h-1 rounded-full bg-gray-300" />
          <span>Tous droits réservés</span>
        </div>
        <span>Version 1.0.0 · Africa/Brazzaville</span>
      </div>
    </div>
  )
}
