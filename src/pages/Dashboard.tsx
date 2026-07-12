import { Link } from 'react-router-dom'
import {
  Users, FileText, Award, AlertTriangle, Clock,
  BookOpen, Calendar, UserCheck, Plus, Download, Search,
  Edit, TrendingUp, Activity, Shield, CheckCircle,
  ArrowRight, Sparkles, Zap, Bell, ChevronDown,
  GraduationCap, BarChart3, Globe, RefreshCw,
  Mail, Phone, MapPin, Filter, MoreHorizontal,
  ExternalLink, Eye, Printer, Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  RadialBarChart, RadialBar
} from 'recharts'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const monthlyData = [
  { month: 'Jan', certificats: 65, apprenants: 120, revenus: 45 },
  { month: 'Fév', certificats: 78, apprenants: 135, revenus: 52 },
  { month: 'Mar', certificats: 90, apprenants: 150, revenus: 58 },
  { month: 'Avr', certificats: 85, apprenants: 140, revenus: 55 },
  { month: 'Mai', certificats: 110, apprenants: 175, revenus: 68 },
  { month: 'Juin', certificats: 130, apprenants: 190, revenus: 75 },
  { month: 'Juil', certificats: 145, apprenants: 210, revenus: 82 },
]

const weeklyActivity = [
  { day: 'Lun', présences: 42, absences: 3 },
  { day: 'Mar', présences: 38, absences: 5 },
  { day: 'Mer', présences: 45, absences: 2 },
  { day: 'Jeu', présences: 40, absences: 4 },
  { day: 'Ven', présences: 35, absences: 6 },
  { day: 'Sam', présences: 20, absences: 1 },
]

const topCourses = [
  { name: 'ISO 27001 Lead Implementer', learners: 48, sessions: 6, rate: 94, color: '#1423A5' },
  { name: 'Cybersécurité avancée', learners: 36, sessions: 4, rate: 88, color: '#B0008F' },
  { name: 'Management de projet PMP', learners: 32, sessions: 5, rate: 91, color: '#059669' },
  { name: 'Excel Avancé & Power BI', learners: 28, sessions: 3, rate: 85, color: '#D97706' },
  { name: 'RGPD & Protection données', learners: 22, sessions: 3, rate: 90, color: '#7C3AED' },
]

const trainers = [
  { name: 'Dr. Antoine Nkala', role: 'Formateur principal', avatar: 'AN', color: 'from-erosis-blue to-blue-600', courses: 4, rating: 4.9 },
  { name: 'Mme. Céline Mbemba', role: 'Responsable pédagogique', avatar: 'CM', color: 'from-erosis-magenta to-pink-600', courses: 3, rating: 4.8 },
  { name: 'M. Franck Moussavou', role: 'Coordinateur', avatar: 'FM', color: 'from-emerald-500 to-green-600', courses: 5, rating: 4.7 },
  { name: 'Mme. Rachel Nzala', role: 'Formatrice', avatar: 'RN', color: 'from-amber-500 to-orange-600', courses: 2, rating: 4.9 },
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
  const completionRate = totalCerts > 0 ? Math.round((validCerts / totalCerts) * 100) : 0
  const activeCourses = courses.filter((c: any) => c.status === 'active').length

  const recentActivity = logs.length > 0 ? logs.slice(0, 5).map((log: any) => ({
    action: log.action || log.event || 'Action',
    user: log.user || log.user_name || 'Système',
    target: log.target || log.details || '',
    time: log.created_at ? new Date(log.created_at).toLocaleDateString('fr-FR') : '',
    type: log.entity_type || 'info',
  })) : []

  if (loading) return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="relative">
        <div className="w-16 h-16 border-[3px] border-erosis-blue/20 border-t-erosis-blue rounded-full animate-spin" />
        <div className="w-16 h-16 border-[3px] border-erosis-magenta/20 border-t-erosis-magenta rounded-full animate-spin absolute inset-0" style={{ animationDirection: 'reverse', animationDuration: '0.6s' }} />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* ===== TOP HEADER ===== */}
      <div className="relative mb-8">
        {/* Decorative background */}
        <div className="absolute inset-0 bg-gradient-to-r from-erosis-blue/5 via-erosis-magenta/5 to-erosis-blue/5 rounded-3xl -mx-6 -mt-6 p-6" />
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-erosis-blue/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-erosis-magenta/10 rounded-full blur-3xl" />

        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-1.5 bg-gradient-to-b from-erosis-blue via-erosis-magenta to-erosis-blue rounded-full" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Tableau de bord</h1>
                <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-gradient-to-r from-erosis-blue to-erosis-magenta text-white rounded-full">Live</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>Bienvenue sur <span className="font-semibold text-erosis-blue">EROSIS</span> <span className="font-semibold text-erosis-magenta">CERTIFY</span></span>
                <span className="w-1 h-1 rounded-full bg-gray-300" />
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-erosis-blue/20 focus:border-erosis-blue/40 w-56 transition-all duration-300"
              />
            </div>

            {/* Notification */}
            <button className="relative p-2.5 bg-white border border-gray-200 rounded-xl hover:border-erosis-blue/30 hover:shadow-md transition-all duration-300 group">
              <Bell className="w-4 h-4 text-gray-500 group-hover:text-erosis-blue transition-colors" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-erosis-magenta rounded-full" />
            </button>

            {/* Avatar */}
            <div className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5 hover:border-erosis-blue/30 hover:shadow-md transition-all duration-300 cursor-pointer group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-erosis-blue to-erosis-magenta flex items-center justify-center text-white text-xs font-bold shadow-md shadow-erosis-blue/20">
                AD
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900 group-hover:text-erosis-blue transition-colors">Admin</p>
                <p className="text-[10px] text-gray-400">Super Admin</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-erosis-blue transition-colors" />
            </div>

            <Button size="sm" className="hidden md:flex bg-gradient-to-r from-erosis-blue to-blue-700 hover:from-erosis-blue hover:to-blue-800 text-white shadow-lg shadow-erosis-blue/25 hover:shadow-xl hover:shadow-erosis-blue/30 transition-all duration-300 rounded-xl">
              <Sparkles className="w-4 h-4 mr-2" /> Nouvelle formation
            </Button>
          </div>
        </div>
      </div>

      {/* ===== STATS ROW ===== */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {[
          { label: 'Certificats émis', value: totalCerts.toLocaleString(), icon: Award, color: 'from-erosis-blue to-blue-600', shadow: 'shadow-erosis-blue/20', change: '+12%', up: true },
          { label: 'Taux de réussite', value: `${completionRate}%`, icon: CheckCircle, color: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-500/20', change: '+8%', up: true },
          { label: 'En attente', value: pendingCerts.toLocaleString(), icon: Clock, color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20', change: '-3%', up: false },
          { label: 'Formations actives', value: activeCourses.toLocaleString(), icon: BookOpen, color: 'from-cyan-500 to-teal-600', shadow: 'shadow-cyan-500/20', change: '+2', up: true },
          { label: 'Apprenants', value: totalLearners.toLocaleString(), icon: Users, color: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20', change: '+15%', up: true },
          { label: 'Révoqués', value: revokedCerts.toLocaleString(), icon: Shield, color: 'from-rose-500 to-red-600', shadow: 'shadow-rose-500/20', change: '+1', up: false },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className="group relative bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 overflow-hidden animate-fade-in-up"
            style={{ animationDelay: `${0.1 * i}s` }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500`} />
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${stat.color}`} />
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg ${stat.shadow}`}>
                  <stat.icon className="w-4 h-4 text-white" />
                </div>
                <div className={`flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full ${stat.up ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {stat.up ? '↑' : '↓'} {stat.change}
                </div>
              </div>
              <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ===== MAIN GRID ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Area Chart - 7 cols */}
        <div className="lg:col-span-7 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300">
          <div className="p-5 pb-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-erosis-blue to-blue-600 shadow-md shadow-erosis-blue/20">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Évolution annuelle</h3>
                  <p className="text-xs text-gray-400">Certificats émis par mois</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-erosis-blue" />
                  <span className="text-xs text-gray-500">Certificats</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-erosis-magenta" />
                  <span className="text-xs text-gray-500">Apprenants</span>
                </div>
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorCertV2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1423A5" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#1423A5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorLearnersV2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#B0008F" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#B0008F" stopOpacity={0} />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#D1D5DB" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#D1D5DB" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                      background: 'rgba(255,255,255,0.95)',
                      backdropFilter: 'blur(8px)',
                    }}
                  />
                  <Area type="monotone" dataKey="certificats" stroke="#1423A5" strokeWidth={2.5} fill="url(#colorCertV2)" dot={{ r: 3, fill: '#1423A5', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 5, fill: '#1423A5', strokeWidth: 2, stroke: '#fff' }} />
                  <Area type="monotone" dataKey="apprenants" stroke="#B0008F" strokeWidth={2} fill="url(#colorLearnersV2)" dot={{ r: 3, fill: '#B0008F', strokeWidth: 2, stroke: '#fff' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Radial + Stats - 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Completion Rate Ring */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-md shadow-emerald-500/20">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Taux de complétion</h3>
                  <p className="text-xs text-gray-400">Global des formations</p>
                </div>
              </div>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">{completionRate}%</Badge>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-28 h-28 flex-shrink-0">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="2.5" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#completionGrad)" strokeWidth="2.5" strokeDasharray={`${completionRate} ${100 - completionRate}`} strokeLinecap="round" />
                  <defs>
                    <linearGradient id="completionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#1423A5" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-xl font-bold text-gray-900">{completionRate}%</span>
                  <span className="text-[10px] text-gray-400">taux</span>
                </div>
              </div>
              <div className="flex-1 space-y-2.5">
                {[
                  { label: 'Certifiés', value: validCerts, total: totalCerts || 1, color: '#10B981' },
                  { label: 'En cours', value: pendingCerts, total: totalCerts || 1, color: '#F59E0B' },
                  { label: 'Révoqués', value: revokedCerts, total: totalCerts || 1, color: '#EF4444' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-gray-500 flex-1">{item.label}</span>
                    <span className="text-xs font-medium text-gray-900">{item.value}</span>
                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${(item.value / item.total) * 100}%`, backgroundColor: item.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly Activity */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-md shadow-violet-500/20">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Assiduité hebdo</h3>
                  <p className="text-xs text-gray-400">Présences / Absences</p>
                </div>
              </div>
            </div>
            <div className="h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyActivity} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="day" stroke="#D1D5DB" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                  <Bar dataKey="présences" fill="#1423A5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="absences" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ===== BOTTOM ROW ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Top Courses */}
        <div className="lg:col-span-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-md shadow-amber-500/20">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Top formations</h3>
                <p className="text-xs text-gray-400">Les plus populaires</p>
              </div>
            </div>
            <Link to="/courses" className="text-xs font-medium text-erosis-blue hover:text-erosis-magenta transition-colors">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {topCourses.map((course, i) => (
              <div key={course.name} className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50/80 transition-all duration-200 cursor-pointer">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center text-white text-xs font-bold shadow-sm`} style={{ background: `linear-gradient(135deg, ${course.color}88, ${course.color})` }}>
                  {course.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate group-hover:text-erosis-blue transition-colors">{course.name}</p>
                  <p className="text-xs text-gray-400">{course.learners} apprenants · {course.sessions} sessions</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold" style={{ color: course.color }}>{course.rate}%</p>
                  <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden mt-0.5">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${course.rate}%`, backgroundColor: course.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div className="lg:col-span-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 shadow-md shadow-rose-500/20">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Activité récente</h3>
                <p className="text-xs text-gray-400">Dernières actions</p>
              </div>
            </div>
            <Link to="/audit" className="text-xs font-medium text-erosis-blue hover:text-erosis-magenta transition-colors">Voir tout</Link>
          </div>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">Aucune activité récente</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-[11px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-erosis-blue via-erosis-magenta to-transparent" />
              <div className="space-y-0">
                {recentActivity.map((item, i) => (
                  <div key={i} className="relative flex items-start gap-4 py-2.5 group hover:bg-gray-50/50 rounded-lg -mx-2 px-2 transition-colors">
                    <div className={`relative z-10 w-[26px] h-[26px] rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 border-2 border-white shadow-sm ${
                      i === 0 ? 'bg-erosis-blue' :
                      i === 1 ? 'bg-emerald-500' :
                      i === 2 ? 'bg-amber-500' :
                      i === 3 ? 'bg-violet-500' : 'bg-gray-400'
                    }`}>
                      <span className="text-[10px] text-white font-bold">{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.action}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                        <span className="font-medium text-gray-500">{item.user}</span>
                        {item.target && <><span>·</span><span className="truncate">{item.target}</span></>}
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap mt-0.5">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Trainers */}
        <div className="lg:col-span-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 shadow-md shadow-cyan-500/20">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Formateurs</h3>
                <p className="text-xs text-gray-400">Équipe pédagogique</p>
              </div>
            </div>
            <Link to="/trainers" className="text-xs font-medium text-erosis-blue hover:text-erosis-magenta transition-colors">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {trainers.map((trainer, i) => (
              <div key={trainer.name} className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50/80 transition-all duration-200 cursor-pointer">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${trainer.color} flex items-center justify-center text-white text-sm font-bold shadow-md`}>
                  {trainer.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 group-hover:text-erosis-blue transition-colors">{trainer.name}</p>
                  <p className="text-xs text-gray-400">{trainer.role} · {trainer.courses} formations</p>
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  <span className="text-sm font-bold text-gray-900">{trainer.rating}</span>
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== QUICK ACTIONS ===== */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-erosis-blue to-erosis-magenta shadow-md shadow-erosis-blue/20">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Actions rapides</h3>
              <p className="text-xs text-gray-400">Accédez aux fonctionnalités principales</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <RefreshCw className="w-3 h-3" />
            <span>Mis à jour en temps réel</span>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { to: '/courses', icon: Plus, label: 'Formation', color: 'from-erosis-blue to-blue-600', shadow: 'shadow-erosis-blue/20' },
            { to: '/sessions', icon: Calendar, label: 'Session', color: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
            { to: '/learners', icon: UserCheck, label: 'Apprenant', color: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-500/20' },
            { to: '/learners/import', icon: Users, label: 'Import', color: 'from-cyan-500 to-teal-600', shadow: 'shadow-cyan-500/20' },
            { to: '/certificates/templates', icon: Edit, label: 'Modèle', color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
            { to: '/certificates/generate', icon: Award, label: 'Générer', color: 'from-rose-500 to-red-600', shadow: 'shadow-rose-500/20' },
            { to: '/verify', icon: Search, label: 'Vérifier', color: 'from-erosis-magenta to-pink-600', shadow: 'shadow-erosis-magenta/20' },
            { to: '/certificates', icon: FileText, label: 'Certificats', color: 'from-gray-600 to-gray-800', shadow: 'shadow-gray-500/20' },
          ].map((action, i) => (
            <Link
              key={action.to}
              to={action.to}
              className="group relative overflow-hidden rounded-xl border border-gray-100 bg-white hover:border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
              <div className="p-3.5 flex flex-col items-center text-center relative">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} shadow-md ${action.shadow} mb-2 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  <action.icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-xs font-semibold text-gray-700 group-hover:text-erosis-blue transition-colors">{action.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-4">
          <span>© 2026 EROSIS CONSEIL</span>
          <span className="w-1 h-1 rounded-full bg-gray-300" />
          <span>Tous droits réservés</span>
          <span className="w-1 h-1 rounded-full bg-gray-300" />
          <span>Version 1.0.0</span>
        </div>
        <div className="flex items-center gap-3">
          <Globe className="w-3 h-3" />
          <span>Africa/Brazzaville</span>
        </div>
      </div>
    </div>
  )
}
