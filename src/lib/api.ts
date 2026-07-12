const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

let authToken: string | null = localStorage.getItem('erosis_token')

export function setToken(token: string | null) {
  authToken = token
  if (token) localStorage.setItem('erosis_token', token)
  else localStorage.removeItem('erosis_token')
}

export function getToken() {
  return authToken
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  if (options.body instanceof FormData) {
    delete headers['Content-Type']
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Erreur réseau' }))
    throw new Error(error.error || `HTTP ${res.status}`)
  }

  return res.json()
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ user: unknown; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: Record<string, unknown>) =>
    request<{ user: unknown }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () => request<unknown>('/auth/me'),

  // Courses
  getCourses: (params?: Record<string, string>) =>
    request<unknown[]>(`/courses?${new URLSearchParams(params || {})}`),
  getCourse: (id: string) => request<unknown>(`/courses/${id}`),
  createCourse: (data: Record<string, unknown>) =>
    request<unknown>('/courses', { method: 'POST', body: JSON.stringify(data) }),
  updateCourse: (id: string, data: Record<string, unknown>) =>
    request<unknown>(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCourse: (id: string) =>
    request<unknown>(`/courses/${id}`, { method: 'DELETE' }),

  // Sessions
  getSessions: (params?: Record<string, string>) =>
    request<unknown[]>(`/sessions?${new URLSearchParams(params || {})}`),
  getSession: (id: string) => request<unknown>(`/sessions/${id}`),
  createSession: (data: Record<string, unknown>) =>
    request<unknown>('/sessions', { method: 'POST', body: JSON.stringify(data) }),
  updateSession: (id: string, data: Record<string, unknown>) =>
    request<unknown>(`/sessions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Learners
  getLearners: (params?: Record<string, string>) =>
    request<unknown[]>(`/learners?${new URLSearchParams(params || {})}`),
  getLearner: (id: string) => request<unknown>(`/learners/${id}`),
  createLearner: (data: Record<string, unknown>) =>
    request<unknown>('/learners', { method: 'POST', body: JSON.stringify(data) }),
  updateLearner: (id: string, data: Record<string, unknown>) =>
    request<unknown>(`/learners/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Enrollments
  getEnrollments: (params?: Record<string, string>) =>
    request<unknown[]>(`/enrollments?${new URLSearchParams(params || {})}`),
  createEnrollment: (data: Record<string, unknown>) =>
    request<unknown>('/enrollments', { method: 'POST', body: JSON.stringify(data) }),

  // Attendance
  getAttendance: (sessionId: string) =>
    request<unknown[]>(`/attendance?session_id=${sessionId}`),
  markAttendance: (data: Record<string, unknown> | Record<string, unknown>[]) =>
    request<unknown>('/attendance', { method: 'POST', body: JSON.stringify(data) }),

  // Assessments
  getAssessments: (sessionId: string) =>
    request<unknown[]>(`/assessments?session_id=${sessionId}`),
  createAssessment: (data: Record<string, unknown>) =>
    request<unknown>('/assessments', { method: 'POST', body: JSON.stringify(data) }),

  // Certificates
  getCertificates: (params?: Record<string, string>) =>
    request<unknown[]>(`/certificates?${new URLSearchParams(params || {})}`),
  generateCertificate: (data: Record<string, unknown>) =>
    request<unknown>('/certificates/generate', { method: 'POST', body: JSON.stringify(data) }),
  massGenerate: (data: Record<string, unknown>) =>
    request<unknown>('/certificates/mass-generate', { method: 'POST', body: JSON.stringify(data) }),
  revokeCertificate: (id: string, data: Record<string, unknown>) =>
    request<unknown>(`/certificates/${id}/revoke`, { method: 'POST', body: JSON.stringify(data) }),
  replaceCertificate: (id: string, data: Record<string, unknown>) =>
    request<unknown>(`/certificates/${id}/replace`, { method: 'POST', body: JSON.stringify(data) }),

  // Public verification
  verifyCertificate: (code: string) =>
    request<unknown>(`/certificates/verify/${encodeURIComponent(code)}`),

  // Templates
  getTemplates: () => request<unknown[]>('/templates'),
  getTemplate: (id: string) => request<unknown>(`/templates/${id}`),
  createTemplate: (data: Record<string, unknown>) =>
    request<unknown>('/templates', { method: 'POST', body: JSON.stringify(data) }),
  updateTemplate: (id: string, data: Record<string, unknown>) =>
    request<unknown>(`/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Signatories
  getSignatories: () => request<unknown[]>('/signatories'),
  createSignatory: (data: Record<string, unknown>) =>
    request<unknown>('/signatories', { method: 'POST', body: JSON.stringify(data) }),

  // Security masks
  getSecurityMasks: () => request<unknown[]>('/security-masks'),
  createSecurityMask: (data: Record<string, unknown>) =>
    request<unknown>('/security-masks', { method: 'POST', body: JSON.stringify(data) }),

  // Settings
  getSettings: () => request<unknown>('/settings'),
  updateSettings: (data: Record<string, unknown>) =>
    request<unknown>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
  getCenter: () => request<unknown>('/settings/center'),
  updateCenter: (data: Record<string, unknown>) =>
    request<unknown>('/settings/center', { method: 'PUT', body: JSON.stringify(data) }),

  // Audit logs
  getAuditLogs: (params?: Record<string, string>) =>
    request<unknown[]>(`/audit-logs?${new URLSearchParams(params || {})}`),

  // Notifications
  getNotifications: () => request<unknown[]>('/notifications'),
  markNotificationRead: (id: string) =>
    request<unknown>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () =>
    request<unknown>('/notifications/read-all', { method: 'POST' }),

  // Import/Export
  uploadImport: (formData: FormData) =>
    request<unknown>('/import/upload', { method: 'POST', body: formData }),
  getImportJobs: () => request<unknown[]>('/import/jobs'),
}
