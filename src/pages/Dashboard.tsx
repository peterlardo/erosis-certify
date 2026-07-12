import { Link } from 'react-router-dom'
import {
  Users, FileText, Award, AlertTriangle, Clock,
  BookOpen, Calendar, UserCheck, Plus, Download, Search,
  Edit, TrendingUp, Activity, Shield, CheckCircle,
  ArrowRight, Sparkles, Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const monthlyData = [
  { month: 'Jan', certificats: 65, apprenants: 120 },
  { month: 'Fév', certificats: 78, apprenants: 135 },
  { month: 'Mar', certificats: 90, apprenants: 150 },
  { month: 'Avr', certificats: 85, apprenants: 140 },
  { month: 'Mai', certificats: 110, apprenants: 175 },
  { month: 'Juin', certificats: 130, apprenants: 190 },
  { month: 'Juil', certificats: 145, apprenants: 210 },
]

export default function Dashboard() {
  const { data: coursesData, loading: coursesLoading } = useApi(() => api.getCourses(), [])
  const { data: learnersData, loading: learnersLoading } = useApi(() => api.getLearners(), [])
  const { data: certsData, loading: certsLoading } = useApi(() => api.getCertificates(), [])
  const { data: auditData, loading: auditLoading } = useApi(() => api.getAuditLogs(), [])

  const loading = coursesLoading || learnersLoading || certsLoading || auditLoading

  const courses = Array.isArray(coursesData) ? coursesData : (coursesData as any)?.data ?? []
  const learners = Array.isArray(learnersData) ? learnersData : (learnersData as any)?.data ?? []
  const certificates = Array.isArray(certsData) ? certsData : (certsData as any)?.data ?? []
  const logs = Array.isArray(auditData) ? auditData : (auditData as any)?.data ?? []

  const totalCerts = certificates.length
  const validCerts = certificates.filter((c: any) => c.status === 'valid' || c.status === 'valide' || c.status === 'issued' || !c.status).length
  const revokedCerts = certificates.filter((c: any) => c.status === 'revoked' || c.status === 'révoqué').length
  const pendingCerts = certificates.filter((c: any) => c.status === 'pending' || c.status === 'en_attente' || c.status === 'draft').length
  const totalLearners = learners.length

  const statsCards = [
    { label: 'Certificats émis', value: totalCerts, icon: Award, color: 'from-erosis-blue to-blue-600', shadow: 'shadow-blue-500/20', trend: '+12%' },
    { label: 'Certificats valides', value: validCerts, icon: CheckCircle, color: 'from-emerald-500 to-green-600', shadow: 'shadow-green-500/20', trend: '+8%' },
    { label: 'En attente', value: pendingCerts, icon: Clock, color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20', trend: '-3%' },
    { label: 'Révoqués', value: revokedCerts, icon: Shield, color: 'from-rose-500 to-red-600', shadow: 'shadow-red-500/20', trend: '+1' },
    { label: 'Apprenants', value: totalLearners, icon: Users, color: 'from-violet-500 to-purple-600', shadow: 'shadow-purple-500/20', trend: '+15%' },
    { label: 'Formations', value: courses.length, icon: BookOpen, color: 'from-cyan-500 to-teal-600', shadow: 'shadow-teal-500/20', trend: '+2' },
  ]

  const statColors = ['#1423A5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

  const certificateByStatus = [
    { name: 'Valides', value: Math.max(validCerts, 1), color: '#10B981' },
    { name: 'En attente', value: Math.max(pendingCerts, 1), color: '#F59E0B' },
    { name: 'Expirés', value: 1, color: '#6B7280' },
    { name: 'Révoqués', value: Math.max(revokedCerts, 1), color: '#EF4444' },
  ]

  const expiringSoon = [
    { name: 'Alice Boukaka', cert: 'ISO 27001 Lead Auditor', expires: '15/07/2026', days: 3, progress: 97 },
    { name: 'Serge Moussavou', cert: 'PMP', expires: '18/07/2026', days: 6, progress: 94 },
    { name: 'Rachel Nzala', cert: 'Cybersécurité', expires: '25/07/2026', days: 13, progress: 87 },
  ]

  const recentActivity = logs.length > 0 ? logs.slice(0, 6).map((log: any) => ({
    action: log.action || log.event || 'Action',
    user: log.user || log.user_name || 'Système',
    target: log.target || log.details || '',
    time: log.created_at ? new Date(log.created_at).toLocaleDateString('fr-FR') : '',
    type: log.entity_type || 'info',
  })) : []

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="relative">
        <div className="w-12 h-12 border-4 border-erosis-blue/20 border-t-erosis-blue rounded-full animate-spin" />
        <div className="w-12 h-12 border-4 border-erosis-magenta/20 border-t-erosis-magenta rounded-full animate-spin absolute inset-0 opacity-50" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
      </div>
    </div>
  )

  return (
    <div className="space-y-8 relative">
      {/* Decorative background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-erosis-blue/5 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-erosis-magenta/5 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-erosis-blue/[0.02] rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-8 w-1 bg-gradient-to-b from-erosis-blue to-erosis-magenta rounded-full" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Tableau de bord</h1>
                <p className="text-sm text-gray-500 mt-0.5">Bienvenue sur <span className="font-semibold text-erosis-blue">EROSIS</span> <span className="font-semibold text-erosis-magenta">CERTIFY</span></p>
              </div>
            </div>
          </div>
          <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Button variant="outline" size="sm" className="border-gray-200 hover:border-erosis-blue/30 hover:bg-erosis-blue/5 transition-all duration-300">
              <Download className="w-4 h-4 mr-2" /> Exporter
            </Button>
            <Button size="sm" className="bg-gradient-to-r from-erosis-blue to-blue-700 hover:from-erosis-blue hover:to-blue-800 text-white shadow-lg shadow-erosis-blue/25 hover:shadow-xl hover:shadow-erosis-blue/30 transition-all duration-300">
              <Sparkles className="w-4 h-4 mr-2" /> Nouvelle formation
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        {statsCards.map((stat, i) => (
          <div
            key={stat.label}
            className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 overflow-hidden animate-fade-in-up"
            style={{ animationDelay: `${0.1 * (i + 1)}s` }}
          >
            {/* Gradient accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color}`} />

            {/* Hover glow */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${stat.color} opacity-[0.02]`} />

            <div className="p-5 relative">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg ${stat.shadow}`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  {stat.trend}
                </span>
              </div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <div className="flex items-end justify-between mt-1">
                <p className="text-2xl font-bold text-gray-900 tracking-tight">{stat.value.toLocaleString()}</p>
              </div>
              {/* Mini sparkline bar */}
              <div className="flex gap-[3px] mt-3 items-end h-6">
                {[35, 50, 45, 65, 55, 70, 85, 75, 90, 80, 95, stat.value % 100 || 100].map((h, j) => (
                  <div
                    key={j}
                    className="flex-1 rounded-sm transition-all duration-300 group-hover:opacity-80"
                    style={{
                      height: `${Math.max(h * 0.6, 4)}px`,
                      background: `linear-gradient(to top, ${statColors[i]}44, ${statColors[i]})`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Area Chart */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 animate-fade-in-up stagger-1">
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-erosis-blue to-blue-600 shadow-md shadow-erosis-blue/20">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Évolution des certificats</h3>
                  <p className="text-xs text-gray-500">Émissions mensuelles</p>
                </div>
              </div>
              <Badge variant="outline" className="text-erosis-blue border-erosis-blue/20 bg-erosis-blue/5">
                +18% vs mois dernier
              </Badge>
            </div>
          </div>
          <div className="p-4 pt-2">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorCert" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1423A5" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#1423A5" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="colorLearners" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#B0008F" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#B0008F" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  />
                  <Area type="monotone" dataKey="certificats" stroke="#1423A5" strokeWidth={2.5} fill="url(#colorCert)" />
                  <Area type="monotone" dataKey="apprenants" stroke="#B0008F" strokeWidth={2} fill="url(#colorLearners)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 animate-fade-in-up stagger-2">
          <div className="p-6 pb-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-md shadow-amber-500/20">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Répartition par statut</h3>
                <p className="text-xs text-gray-500">État des certificats</p>
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="relative h-56 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={certificateByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {certificateByStatus.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center pointer-events-none">
                <p className="text-2xl font-bold text-gray-900">{totalCerts.toLocaleString()}</p>
                <p className="text-xs text-gray-400 font-medium">Total</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {certificateByStatus.map((item) => (
                <div key={item.name} className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.value} certificat{item.value > 1 ? 's' : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Timeline */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 animate-fade-in-up stagger-3">
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-md shadow-purple-500/20">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Activité récente</h3>
                  <p className="text-xs text-gray-500">Dernières actions</p>
                </div>
              </div>
              <Link to="/audit" className="text-xs font-medium text-erosis-blue hover:text-erosis-magenta transition-colors">
                Voir tout
              </Link>
            </div>
          </div>
          <div className="p-6 pt-2">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <Activity className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Aucune activité récente</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100" />
                <div className="space-y-0">
                  {recentActivity.map((item, i) => (
                    <div key={i} className="relative flex items-start gap-4 py-3 animate-slide-in-right" style={{ animationDelay: `${0.1 * i}s` }}>
                      <div className={`relative z-10 w-[18px] h-[18px] rounded-full border-[3px] flex-shrink-0 mt-0.5 ${
                        item.type === 'certificate' ? 'border-emerald-500 bg-emerald-50' :
                        item.type === 'user' ? 'border-blue-500 bg-blue-50' :
                        item.type === 'session' ? 'border-amber-500 bg-amber-50' :
                        item.type === 'revocation' ? 'border-red-500 bg-red-50' :
                        'border-gray-400 bg-gray-50'
                      }`}>
                        <div className={`w-full h-full rounded-full ${
                          item.type === 'certificate' ? 'bg-emerald-500' :
                          item.type === 'user' ? 'bg-blue-500' :
                          item.type === 'session' ? 'bg-amber-500' :
                          item.type === 'revocation' ? 'bg-red-500' :
                          'bg-gray-400'
                        }`} style={{ transform: 'scale(0.5)' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900 truncate">{item.action}</span>
                          <span className="text-[10px] text-gray-400 whitespace-nowrap">{item.time}</span>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          <span className="font-medium text-gray-600">{item.user}</span>
                          {item.target && <span> &middot; {item.target}</span>}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 animate-fade-in-up stagger-4">
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 shadow-md shadow-red-500/20">
                  <AlertTriangle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Arrivant à expiration</h3>
                  <p className="text-xs text-gray-500">Certificats proches de l'échéance</p>
                </div>
              </div>
              <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                {expiringSoon.length} alerte{expiringSoon.length > 1 ? 's' : ''}
              </Badge>
            </div>
          </div>
          <div className="p-6 pt-2">
            <div className="space-y-3">
              {expiringSoon.map((item, i) => (
                <div key={i} className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-rose-50/80 to-amber-50/80 border border-rose-100/60 hover:border-rose-200 transition-all duration-300 animate-slide-in-right" style={{ animationDelay: `${0.15 * i}s` }}>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                        <p className="text-xs text-gray-500 truncate">{item.cert}</p>
                      </div>
                      <div className="flex-shrink-0 ml-3">
                        <div className="relative w-14 h-14">
                          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="2.5" />
                            <circle cx="18" cy="18" r="15.5" fill="none" stroke={item.days <= 5 ? '#EF4444' : '#F59E0B'} strokeWidth="2.5" strokeDasharray={`${item.progress} ${100 - item.progress}`} strokeLinecap="round" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[10px] font-bold" style={{ color: item.days <= 5 ? '#EF4444' : '#F59E0B' }}>J-{item.days}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">Expire le {item.expires}</span>
                      <div className="flex items-center gap-1">
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${item.days <= 5 ? 'bg-red-500 animate-pulse' : 'bg-amber-400'}`} />
                        <span className={`font-medium ${item.days <= 5 ? 'text-red-600' : 'text-amber-600'}`}>
                          {item.days <= 5 ? 'Urgent' : 'Bientôt'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {expiringSoon.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Aucun certificat proche de l'expiration</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 animate-fade-in-up stagger-5">
        <div className="p-6 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-erosis-blue to-erosis-magenta shadow-md shadow-erosis-blue/20">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Actions rapides</h3>
              <p className="text-xs text-gray-500">Accédez aux fonctionnalités principales</p>
            </div>
          </div>
        </div>
        <div className="p-6 pt-2">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { to: '/courses', icon: Plus, label: 'Créer une formation', desc: 'Nouveau programme', color: 'from-erosis-blue to-blue-600', shadow: 'shadow-erosis-blue/20' },
              { to: '/sessions', icon: Calendar, label: 'Créer une session', desc: 'Planifier une session', color: 'from-violet-500 to-purple-600', shadow: 'shadow-purple-500/20' },
              { to: '/learners', icon: UserCheck, label: 'Ajouter un apprenant', desc: 'Inscrire un participant', color: 'from-emerald-500 to-green-600', shadow: 'shadow-green-500/20' },
              { to: '/learners/import', icon: Users, label: 'Importer', desc: 'Import en masse', color: 'from-cyan-500 to-teal-600', shadow: 'shadow-teal-500/20' },
              { to: '/certificates/templates', icon: Edit, label: 'Créer un modèle', desc: 'Nouveau design', color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
              { to: '/certificates/generate', icon: Award, label: 'Générer', desc: 'Émettre des certificats', color: 'from-rose-500 to-red-600', shadow: 'shadow-red-500/20' },
              { to: '/verify', icon: Search, label: 'Vérifier', desc: 'Vérifier un certificat', color: 'from-erosis-magenta to-pink-600', shadow: 'shadow-pink-500/20' },
              { to: '/certificates', icon: FileText, label: 'Tous les certificats', desc: 'Gérer le stock', color: 'from-gray-600 to-gray-800', shadow: 'shadow-gray-500/20' },
            ].map((action, i) => (
              <Link
                key={action.to}
                to={action.to}
                className="group relative overflow-hidden rounded-xl border border-gray-100 bg-white hover:border-gray-200 hover:shadow-lg transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${0.05 * i}s` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                <div className="p-4 relative">
                  <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${action.color} shadow-md ${action.shadow} mb-3 transition-transform duration-300 group-hover:scale-110`}>
                    <action.icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-erosis-blue transition-colors">{action.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{action.desc}</p>
                </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className="w-4 h-4 text-gray-300" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
