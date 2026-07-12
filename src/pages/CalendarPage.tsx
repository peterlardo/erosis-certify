import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const generateCalendarDays = () => {
  const days_in_month = []
  for (let i = 1; i <= 31; i++) {
    days_in_month.push(i)
  }
  return days_in_month
}

const eventColors = {
  formation: 'bg-[#1423A5]',
  evaluation: 'bg-[#B0008F]',
  meeting: 'bg-yellow-500',
  certificate: 'bg-green-500',
}

export default function CalendarPage() {
  const [currentMonth, _setCurrentMonth] = useState('Juillet 2026')
  const { data: sessionsData, loading } = useApi(() => api.getSessions(), [])

  const sessions = useMemo(
    () => Array.isArray(sessionsData) ? sessionsData : (sessionsData as any)?.data ?? [],
    [sessionsData]
  )

  const events = useMemo(() => {
    return sessions.map((s: any) => {
      const startDate = s.start_date || s.date || s.startDate
      const day = startDate ? new Date(startDate).getDate() : 1
      const courseTitle = s.course_title || s.courseName || s.title || 'Session'
      return { date: day, title: courseTitle, type: 'formation' as const }
    })
  }, [sessions])

  const upcomingEvents = useMemo(() => {
    return sessions.slice(0, 4).map((s: any) => {
      const startDate = s.start_date || s.date || s.startDate
      const dateStr = startDate ? new Date(startDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : ''
      const timeStr = startDate ? new Date(startDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''
      const courseTitle = s.course_title || s.courseName || s.title || 'Session'
      return { date: dateStr, title: courseTitle, time: timeStr }
    })
  }, [sessions])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Calendrier</h2>
          <p className="text-sm text-gray-500 mt-1">Planning des sessions et événements</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <CalendarIcon className="w-4 h-4 mr-2" /> Aujourd'hui
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" /> Événement
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{currentMonth}</CardTitle>
                <div className="flex gap-1">
                  <button className="p-1.5 hover:bg-gray-100 rounded"><ChevronLeft className="w-4 h-4" /></button>
                  <button className="p-1.5 hover:bg-gray-100 rounded"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
                {days.map((day) => (
                  <div key={day} className="bg-gray-50 px-3 py-2 text-xs font-medium text-gray-500 text-center">
                    {day}
                  </div>
                ))}
                {[...Array(3)].map((_, i) => (
                  <div key={`empty-${i}`} className="bg-white px-3 py-6 min-h-[80px]" />
                ))}
                {generateCalendarDays().map((day) => {
                  const dayEvents = events.filter(e => e.date === day)
                  return (
                    <div
                      key={day}
                      className={`bg-white px-2 py-1 min-h-[80px] text-sm border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        day === 12 ? 'ring-2 ring-[#1423A5] ring-inset' : ''
                      }`}
                    >
                      <span className={`text-xs font-medium ${day === 12 ? 'text-[#1423A5]' : 'text-gray-700'}`}>{day}</span>
                      <div className="mt-1 space-y-0.5">
                        {dayEvents.map((event, i) => (
                          <div
                            key={i}
                            className={`${eventColors[event.type]} text-white text-[10px] px-1 py-0.5 rounded truncate`}
                          >
                            {event.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Événements à venir</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((event, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-[#1423A5]/10 flex items-center justify-center flex-shrink-0">
                    <CalendarIcon className="w-5 h-5 text-[#1423A5]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900">{event.title}</p>
                    <p className="text-xs text-gray-500">{event.date} à {event.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Légende</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { color: 'bg-[#1423A5]', label: 'Formation' },
                { color: 'bg-[#B0008F]', label: 'Évaluation' },
                { color: 'bg-yellow-500', label: 'Réunion' },
                { color: 'bg-green-500', label: 'Certificat' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <div className={`w-3 h-3 rounded ${item.color}`} />
                  {item.label}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
