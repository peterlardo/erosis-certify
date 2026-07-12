import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, Users, UserCheck,
  ClipboardCheck, FileText, Edit, Shield, UserCog, Settings,
  LogOut, ChevronLeft, ChevronRight, Menu, Bell, Search,
  FileSpreadsheet, Mail, BookOpen, Award, ScanQrCode,
  History, UserPlus, FileInput, type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

interface NavItem {
  label: string
  icon: LucideIcon
  path: string
  badge?: number | string
  children?: NavItem[]
}

const navigation: NavItem[] = [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/' },
  {
    label: 'Formations', icon: BookOpen, path: '/courses',
    children: [
      { label: 'Toutes les formations', icon: BookOpen, path: '/courses' },
      { label: 'Catégories', icon: FileText, path: '/courses/categories' },
    ]
  },
  { label: 'Sessions', icon: Calendar, path: '/sessions' },
  { label: 'Calendrier', icon: Calendar, path: '/calendar' },
  {
    label: 'Apprenants', icon: Users, path: '/learners',
    children: [
      { label: 'Tous les apprenants', icon: Users, path: '/learners' },
      { label: 'Import', icon: FileInput, path: '/learners/import' },
    ]
  },
  { label: 'Formateurs', icon: UserCheck, path: '/trainers' },
  { label: 'Inscriptions', icon: UserPlus, path: '/enrollments' },
  { label: 'Présences', icon: ClipboardCheck, path: '/attendance' },
  { label: 'Évaluations', icon: Award, path: '/assessments' },
  {
    label: 'Certificats', icon: FileText, path: '/certificates',
    children: [
      { label: 'Tous les certificats', icon: FileText, path: '/certificates' },
      { label: 'Génération individuelle', icon: FileText, path: '/certificates/generate' },
      { label: 'Génération en masse', icon: FileSpreadsheet, path: '/certificates/mass-generate' },
      { label: 'Modèles', icon: Edit, path: '/certificates/templates' },
      { label: 'Masques de sécurité', icon: Shield, path: '/certificates/security-masks' },
      { label: 'Signataires', icon: UserCog, path: '/certificates/signatories' },
    ]
  },
  { label: 'Vérification publique', icon: ScanQrCode, path: '/verify' },
  { label: 'Imports / Exports', icon: FileInput, path: '/imports' },
  { label: 'Notifications', icon: Mail, path: '/notifications', badge: 3 },
  { label: 'Journal d\'audit', icon: History, path: '/audit' },
  { label: 'Paramètres', icon: Settings, path: '/settings' },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set())
  const location = useLocation()

  const toggleMenu = (label: string) => {
    setExpandedMenus(prev => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  return (
    <aside className={cn(
      'fixed left-0 top-0 z-40 h-screen bg-white border-r border-gray-200 transition-all duration-300 flex flex-col',
      collapsed ? 'w-16' : 'w-64'
    )}>
      <div className={cn(
        'flex items-center gap-3 px-4 h-16 border-b border-gray-200',
        collapsed && 'justify-center px-2'
      )}>
        {!collapsed && (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#1423A5] flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">EROSIS CERTIFY</p>
              <p className="text-xs text-gray-500 truncate">Gestion des certificats</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-[#1423A5] flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 flex-shrink-0',
            collapsed && 'ml-0'
          )}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5 scrollbar-thin">
        {navigation.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path))
          const isExpanded = expandedMenus.has(item.label)

          if (item.children) {
            return (
              <div key={item.label}>
                <button
                  onClick={() => toggleMenu(item.label)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                    isActive || isExpanded ? 'bg-[#1423A5]/10 text-[#1423A5] font-medium' : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      <ChevronLeft className={cn('w-4 h-4 transition-transform', isExpanded && '-rotate-90')} />
                    </>
                  )}
                </button>
                {isExpanded && !collapsed && (
                  <div className="ml-8 mt-0.5 space-y-0.5">
                    {item.children.map((child) => (
                      <Link
                        key={child.path}
                        to={child.path}
                        className={cn(
                          'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors',
                          location.pathname === child.path
                            ? 'bg-[#B0008F]/10 text-[#B0008F] font-medium'
                            : 'text-gray-500 hover:text-gray-700'
                        )}
                      >
                        <child.icon className="w-4 h-4" />
                        <span className="truncate">{child.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors group relative',
                isActive
                  ? 'bg-[#1423A5]/10 text-[#1423A5] font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <Badge variant="destructive" className="ml-auto">{item.badge}</Badge>
                  )}
                </>
              )}
              {collapsed && item.badge && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] flex items-center justify-center rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-2 border-t border-gray-200">
        <button className={cn(
          'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors',
          collapsed && 'justify-center'
        )}>
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  )
}

export function TopBar() {
  const location = useLocation()
  const currentPage = navigation.find(n => n.path === location.pathname ||
    (n.path !== '/' && location.pathname.startsWith(n.path)))

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <Menu className="w-5 h-5 text-gray-500 lg:hidden" />
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            {currentPage?.label || 'EROSIS CERTIFY'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[#1423A5]/20 focus:border-[#1423A5]"
          />
        </div>

        <button className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-[#1423A5] flex items-center justify-center text-white text-sm font-medium">
            A
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-900">Admin EROSIS</p>
            <p className="text-xs text-gray-500">Super administrateur</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F5F6FA]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <TopBar />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
