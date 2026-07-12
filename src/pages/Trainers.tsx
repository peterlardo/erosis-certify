import { Mail, Phone, BookOpen, Award } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const trainers = [
  { id: 'T01', name: 'Dr. Antoine Nkala', email: 'antoine.nkala@erosis-conseil.cg', phone: '+242 06 123 4567', specialty: 'Sécurité ISO', courses: 4, students: 120, status: 'active' as const },
  { id: 'T02', name: 'Mme. Céline Mbemba', email: 'celine.mbemba@erosis-conseil.cg', phone: '+242 05 234 5678', specialty: 'Management', courses: 3, students: 85, status: 'active' as const },
  { id: 'T03', name: 'Ing. Franck Moussavou', email: 'franck.moussavou@erosis-conseil.cg', phone: '+242 06 345 6789', specialty: 'Cybersécurité', courses: 3, students: 65, status: 'active' as const },
  { id: 'T04', name: 'M. Paul Dibakou', email: 'paul.dibakou@erosis-conseil.cg', phone: '+242 05 456 7890', specialty: 'Bureautique', courses: 2, students: 95, status: 'active' as const },
  { id: 'T05', name: 'Mme. Rachel Nzala', email: 'rachel.nzala@erosis-conseil.cg', phone: '+242 06 567 8901', specialty: 'Innovation / IA', courses: 3, students: 110, status: 'active' as const },
]

export default function Trainers() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Formateurs</h2>
          <p className="text-sm text-gray-500 mt-1">{trainers.length} formateurs</p>
        </div>
        <Button>Ajouter un formateur</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trainers.map((trainer) => (
          <Card key={trainer.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1423A5] to-[#B0008F] flex items-center justify-center text-white font-bold text-lg">
                  {trainer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{trainer.name}</h3>
                  <Badge variant="outline" className="mt-0.5">{trainer.specialty}</Badge>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {trainer.email}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {trainer.phone}
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <BookOpen className="w-4 h-4" />
                  {trainer.courses} formations
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Award className="w-4 h-4" />
                  {trainer.students} apprenants
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
