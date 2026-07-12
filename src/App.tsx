import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { AppLayout } from '@/components/layout/AppLayout'
import Dashboard from '@/pages/Dashboard'
import Courses from '@/pages/Courses'
import Sessions from '@/pages/Sessions'
import Learners from '@/pages/Learners'
import Trainers from '@/pages/Trainers'
import Enrollments from '@/pages/Enrollments'
import Attendance from '@/pages/Attendance'
import Assessments from '@/pages/Assessments'
import Certificates from '@/pages/Certificates'
import GenerateCertificate from '@/pages/GenerateCertificate'
import CertificateTemplates from '@/pages/CertificateTemplates'
import SecurityMasks from '@/pages/SecurityMasks'
import Signatories from '@/pages/Signatories'
import PublicVerification from '@/pages/PublicVerification'
import ImportPage from '@/pages/ImportPage'
import Notifications from '@/pages/Notifications'
import AuditLog from '@/pages/AuditLog'
import Settings from '@/pages/Settings'
import LearnerPortal from '@/pages/LearnerPortal'
import CalendarPage from '@/pages/CalendarPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/verify" element={<PublicVerification />} />
          <Route path="/portal" element={
            <AppLayout><LearnerPortal /></AppLayout>
          } />
          <Route path="/*" element={
            <AppLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/categories" element={<Courses />} />
                <Route path="/sessions" element={<Sessions />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/learners" element={<Learners />} />
                <Route path="/learners/import" element={<ImportPage />} />
                <Route path="/trainers" element={<Trainers />} />
                <Route path="/enrollments" element={<Enrollments />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/assessments" element={<Assessments />} />
                <Route path="/certificates" element={<Certificates />} />
                <Route path="/certificates/generate" element={<GenerateCertificate />} />
                <Route path="/certificates/mass-generate" element={<GenerateCertificate />} />
                <Route path="/certificates/templates" element={<CertificateTemplates />} />
                <Route path="/certificates/security-masks" element={<SecurityMasks />} />
                <Route path="/certificates/signatories" element={<Signatories />} />
                <Route path="/imports" element={<ImportPage />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/audit" element={<AuditLog />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/login" element={<Dashboard />} />
              </Routes>
            </AppLayout>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
