import { useState, useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CheckCheck,
  Bell,
  Award,
  AlertCircle,
  Info,
  UserPlus,
  FileText,
  Shield,
  Clock,
} from 'lucide-react'

interface Notification {
  id: number
  icon: React.ReactNode
  title: string
  message: string
  time: string
  read: boolean
  dateGroup: 'today' | 'yesterday' | 'older'
}

function getNotificationIcon(title: string): React.ReactNode {
  if (title.includes('Certificat')) return <Award className="h-5 w-5 text-yellow-500" />
  if (title.includes('apprenant') || title.includes('formateur')) return <UserPlus className="h-5 w-5 text-blue-500" />
  if (title.includes('Session')) return <AlertCircle className="h-5 w-5 text-red-500" />
  if (title.includes('Rapport')) return <FileText className="h-5 w-5 text-purple-500" />
  if (title.includes('Connexion')) return <Shield className="h-5 w-5 text-green-500" />
  if (title.includes('Mise à jour')) return <Info className="h-5 w-5 text-blue-500" />
  return <Info className="h-5 w-5 text-blue-500" />
}

function computeDateGroup(time: string): 'today' | 'yesterday' | 'older' {
  if (time.includes(':')) return 'today'
  if (time.toLowerCase().includes('hier')) return 'yesterday'
  return 'older'
}

const GROUP_LABELS: Record<string, string> = {
  today: "Aujourd'hui",
  yesterday: 'Hier',
  older: 'Plus ancien',
}

export default function Notifications() {
  const { data, loading, error, refetch } = useApi(() => api.getNotifications(), [])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  useEffect(() => {
    if (data) {
      const items = (data as any[]).map((n: any) => ({
        ...n,
        icon: getNotificationIcon(n.title),
        dateGroup: n.dateGroup || computeDateGroup(n.time),
      }))
      setNotifications(items)
    }
  }, [data])

  const markAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    try {
      await api.markAllRead()
    } catch {
      refetch()
    }
  }

  const markRead = async (id: number) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
    try {
      await api.markNotificationRead(String(id))
    } catch {
      refetch()
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
  if (error) return <div className="text-red-600 p-4">Erreur de chargement : {error}</div>

  const filtered = notifications.filter(n => filter === 'unread' ? !n.read : true)
  const grouped = filtered.reduce<Record<string, Notification[]>>((acc, n) => {
    if (!acc[n.dateGroup]) acc[n.dateGroup] = []
    acc[n.dateGroup].push(n)
    return acc
  }, {})

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold" style={{ color: '#1423A5' }}>Notifications</h1>
          {unreadCount > 0 && (
            <Badge variant="default" style={{ backgroundColor: '#B0008F' }}>{unreadCount} non lue{unreadCount > 1 ? 's' : ''}</Badge>
          )}
        </div>
        <Button variant="outline" onClick={markAllRead}>
          <CheckCheck className="mr-2 h-4 w-4" />Marquer tout comme lu
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
              style={filter === 'all' ? { backgroundColor: '#1423A5' } : undefined}
            >
              Toutes
            </Button>
            <Button
              variant={filter === 'unread' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('unread')}
              style={filter === 'unread' ? { backgroundColor: '#1423A5' } : undefined}
            >
              Non lues
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {Object.entries(grouped).map(([group, items]) => (
            <div key={group} className="mb-6 last:mb-0">
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                {GROUP_LABELS[group]}
              </h3>
              <div className="space-y-1">
                {items.map(n => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-4 p-3 rounded-md cursor-pointer transition-colors hover:bg-gray-50 ${
                      !n.read ? 'bg-blue-50/50 border-l-2' : ''
                    }`}
                    style={!n.read ? { borderLeftColor: '#1423A5' } : undefined}
                    onClick={() => markRead(n.id)}
                  >
                    <div className="mt-0.5">{n.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm ${!n.read ? 'font-semibold' : ''}`}>{n.title}</p>
                        {!n.read && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#1423A5' }} />}
                      </div>
                      <p className="text-sm text-muted-foreground">{n.message}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
                      <Clock className="h-3 w-3" />
                      {n.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {Object.keys(grouped).length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="h-10 w-10 mx-auto mb-2" />
              <p>Aucune notification</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
