import { Link } from 'react-router-dom'
import {
  Users, FileText, Award, AlertTriangle, Clock,
  BookOpen, Calendar, UserCheck, Plus, Download, Search,
  TrendingUp, Activity, Shield, CheckCircle,
  ArrowRight, Sparkles, Bell, ChevronDown,
  BarChart3, Eye, MousePointerClick, Globe,
  ArrowUp, ArrowDown, DollarSign,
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
  { month: 'Jan', sessions: 1245, apprenants: 120 },
  { month: 'Fév', sessions: 1532, apprenants: 135 },
  { month: 'Mar', sessions: 1890, apprenants: 150 },
  { month: 'Avr', sessions: 1654, apprenants: 140 },
  { month: 'Mai', sessions: 2100, apprenants: 175 },
  { month: 'Juin', sessions: 2430, apprenants: 190 },
  { month: 'Juil', sessions: 2780, apprenants: 210 },
]

const weeklyPresence = [
  { day: 'Lun', present: 93, absent: 7 },
  { day: 'Mar', present: 88, absent: 12 },
  { day: 'Mer', present: 96, absent: 4 },
  { day: 'Jeu', present: 91, absent: 9 },
  { day: 'Ven', present: 85, absent: 15 },
  { day: 'Sam', present: 78, absent: 22 },
]

const topCourses = [
  { name: 'ISO 27001 Lead Implementer', learners: 48, rate: 94, color: '#214FA6' },
  { name: 'Cybersécurité avancée', learners: 36, rate: 88, color: '#B0008F' },
  { name: 'Management de projet PMP', learners: 32, rate: 91, color: '#059669' },
  { name: 'Excel Avancé & Power BI', learners: 28, rate: 85, color: '#D97706' },
  { name: 'RGPD & Protection données', learners: 22, rate: 90, color: '#7C3AED' },
]

const trainers = [
  { name: 'Dr. Antoine Nkala', role: 'Formateur principal', avatar: 'AN', courses: 4, rating: 4.9, color: '#214FA6' },
  { name: 'Mme. Céline Mbemba', role: 'Responsable pédagogique', avatar: 'CM', courses: 3, rating: 4.8, color: '#B0008F' },
  { name: 'M. Franck Moussavou', role: 'Coordinateur', avatar: 'FM', courses: 5, rating: 4.7, color: '#059669' },
  { name: 'Mme. Rachel Nzala', role: 'Formatrice', avatar: 'RN', courses: 2, rating: 4.9, color: '#D97706' },
]

const quickActions = [
  { to: '/courses', icon: Plus, label: 'Nouvelle formation', desc: 'Créer un programme', color: '#214FA6', bg: 'bg-blue-50' },
  { to: '/sessions', icon: Calendar, label: 'Nouvelle session', desc: 'Planifier', color: '#7C3AED', bg: 'bg-purple-50' },
  { to: '/learners', icon: UserCheck, label: 'Ajouter apprenant', desc: 'Inscription', color: '#059669', bg: 'bg-emerald-50' },
  { to: '/certificates/generate', icon: Award, label: 'Générer certificats', desc: 'Émission', color: '#B0008F', bg: 'bg-pink-50' },
  { to: '/learners/import', icon: Download, label: 'Import masse', desc: 'Fichier CSV', color: '#D97706', bg: 'bg-amber-50' },
]

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-lg px-4 py-3">
      <p className="text-xs font-medium text-gray-500 mb-2">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-xs py-0.5">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-gray-500">{p.name}:</span>
          <span className="font-semibold text-gray-900">{p.value.toLocaleString()}</span>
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

  const loading = cLoad || lLoad || certLoad || aLoad
  if (loading) return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="w-10 h-10 border-[3px] border-gray-100 border-t-[#214FA6] rounded-full animate-spin" />
    </div>
  )

  const courses = Array.isArray(coursesData) ? coursesData : (coursesData as any)?.data ?? []
  const learners = Array.isArray(learnersData) ? learnersData : (learnersData as any)?.data ?? []
  const certs = Array.isArray(certsData) ? certsData : (certsData as any)?.data ?? []
  const logs = Array.isArray(auditData) ? auditData : (auditData as any)?.data ?? []

  const totalCerts = certs.length
  const valides = certs.filter((c: any) => c.status === 'valid' || c.status === 'valide' || c.status === 'issued' || !c.status).length
  const revoques = certs.filter((c: any) => c.status === 'revoked').length
  const enAttente = certs.filter((c: any) => c.status === 'pending' || c.status === 'draft').length
  const actives = courses.filter((c: any) => c.status === 'active').length
  const taux = totalCerts > 0 ? Math.round((valides / totalCerts) * 100) : 0

  const stats = [
    { label: 'Revenus', value: `${(totalCerts * 150).toLocaleString()} XAF`, icon: DollarSign, color: '#214FA6', change: '+23%', up: true },
    { label: 'Certificats', value: totalCerts.toLocaleString(), icon: Award, color: '#059669', change: '+12%', up: true },
    { label: 'Taux réussite', value: `${taux}%`, icon: CheckCircle, color: '#214FA6', change: '+8%', up: true },
    { label: 'Apprenants', value: learners.length.toLocaleString(), icon: Users, color: '#7C3AED', change: '+15%', up: true },
    { label: 'En attente', value: enAttente.toLocaleString(), icon: Clock, color: '#D97706', change: '-3%', up: false },
    { label: 'Révoqués', value: revoques.toLocaleString(), icon: Shield, color: '#EF4444', change: '+1', up: false },
  ]

  const recentActivity = logs.length > 0 ? logs.slice(0, 5).map((l: any) => ({
    action: l.action || 'Action',
    user: l.user || 'Système',
    time: l.created_at ? new Date(l.created_at).toLocaleDateString('fr-FR') : '',
    type: l.entity_type || '',
  })) : []

  const pieData = [
    { name: 'Valides', value: Math.max(valides, 10), color: '#059669' },
    { name: 'En attente', value: Math.max(enAttente, 5), color: '#D97706' },
    { name: 'Révoqués', value: Math.max(revoques, 3), color: '#EF4444' },
    { name: 'Expirés', value: 5, color: '#6B7280' },
  ]

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300" />
            <input type="text" placeholder="Rechercher..." className="pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#214FA6]/10 focus:border-[#214FA6]/30 w-44 placeholder:text-gray-300" />
          </div>
          <button className="relative p-2 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
            <Bell className="w-3.5 h-3.5 text-gray-500" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#B0008F] rounded-full ring-2 ring-white" />
          </button>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
            <div className="w-7 h-7 rounded-md bg-[#214FA6] flex items-center justify-center text-white text-[10px] font-bold">AD</div>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-gray-900">Admin</p>
              <p className="text-[10px] text-gray-400">Super Admin</p>
            </div>
            <ChevronDown className="w-3 h-3 text-gray-300" />
          </div>
        </div>
      </div>

      {/* ===== STATS ROW ===== */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((s, i) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${s.color}15` }}>
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <div className={`flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded ${s.up ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                {s.up ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />}
                {s.change}
              </div>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">{s.label}</p>
            <p className="text-lg font-bold text-gray-900 mt-0.5 tabular-nums tracking-tight">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart - 2 cols */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Visiteurs & Apprenants</h3>
              <p className="text-[11px] text-gray-400">Trafic mensuel</p>
            </div>
            <div className="flex items-center gap-4">
              {[
                { label: 'Sessions', color: '#214FA6' },
                { label: 'Apprenants', color: '#059669' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                  <span className="text-[10px] text-gray-400">{l.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#214FA6" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#214FA6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity={0.08} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} dy={6} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} dx={-4} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="sessions" stroke="#214FA6" strokeWidth={2} fill="url(#gBlue)" dot={false} activeDot={{ r: 4, fill: '#214FA6', stroke: '#fff', strokeWidth: 2 }} />
                <Area type="monotone" dataKey="apprenants" stroke="#059669" strokeWidth={2} fill="url(#gGreen)" dot={false} activeDot={{ r: 4, fill: '#059669', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Donut */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Répartition</h3>
            <div className="flex items-center gap-4">
              <div className="relative w-28 h-28 flex-shrink-0">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                  {pieData.map((d, i) => {
                    const total = pieData.reduce((a, b) => a + b.value, 0)
                    const offset = pieData.slice(0, i).reduce((a, b) => a + b.value, 0)
                    const dashArray = (d.value / total) * 100
                    const dashOffset = -(offset / total) * 100
                    return (
                      <circle key={d.name} cx="18" cy="18" r="14" fill="none" stroke={d.color} strokeWidth="3.5"
                        strokeDasharray={`${dashArray} ${100 - dashArray}`} strokeDashoffset={dashOffset} strokeLinecap="round" />
                    )
                  })}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{totalCerts}</p>
                    <p className="text-[9px] text-gray-400">Total</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-[10px] text-gray-500 flex-1">{d.name}</span>
                    <span className="text-[10px] font-semibold text-gray-700">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly presence */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Présence hebdo</h3>
            <div className="h-20">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyPresence}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#9CA3AF' }} dy={4} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="present" radius={[3, 3, 0, 0]} barSize={18} fill="#214FA6" fillOpacity={0.7} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ===== BOTTOM ROW ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Top courses */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Top formations</h3>
            <Link to="/courses" className="text-[10px] font-medium text-[#214FA6]">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {topCourses.map((c, i) => (
              <div key={c.name} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0" style={{ backgroundColor: c.color }}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-gray-900 truncate">{c.name}</p>
                  <p className="text-[9px] text-gray-400">{c.learners} apprenants</p>
                </div>
                <span className="text-[11px] font-bold tabular-nums" style={{ color: c.color }}>{c.rate}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Activité récente</h3>
            <Link to="/audit" className="text-[10px] font-medium text-[#214FA6]">Voir tout</Link>
          </div>
          {recentActivity.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">Aucune activité récente</p>
          ) : (
            <div className="space-y-1">
              {recentActivity.map((item, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `#214FA6${10 + i * 5}` }}>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#214FA6]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700">{item.action}</p>
                    <p className="text-[10px] text-gray-400">{item.user}</p>
                  </div>
                  <span className="text-[9px] text-gray-300 whitespace-nowrap">{item.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Trainers */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Formateurs</h3>
            <Link to="/trainers" className="text-[10px] font-medium text-[#214FA6]">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {trainers.map(t => (
              <div key={t.name} className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0" style={{ backgroundColor: t.color }}>
                  {t.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-gray-900 truncate">{t.name}</p>
                  <p className="text-[9px] text-gray-400">{t.formations} formations</p>
                </div>
                <span className="text-[10px] font-bold text-gray-500">{t.rating}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== QUICK ACTIONS ===== */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Actions rapides</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {quickActions.map(a => (
            <Link key={a.to} to={a.to} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all">
              <div className={`w-8 h-8 rounded-lg ${a.bg} flex items-center justify-center`}>
                <a.icon className="w-4 h-4" style={{ color: a.color }} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900">{a.label}</p>
                <p className="text-[9px] text-gray-400">{a.desc}</p>
              </div>
              <ArrowRight className="w-3 h-3 text-gray-200 ml-auto" />
            </Link>
          ))}
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2">
        <span>© 2026 EROSIS CONSEIL · Tous droits réservés</span>
        <span>Version 1.0.0</span>
      </div>
    </div>
  )
}
