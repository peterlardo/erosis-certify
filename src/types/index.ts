export type UserRole = 'super_admin' | 'admin' | 'pedagogical' | 'trainer' | 'learner'

export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
  center_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TrainingCenter {
  id: string
  name: string
  company: string
  slogan: string
  logo_url: string
  primary_color: string
  secondary_color: string
  city: string
  country: string
  email: string
  training_email: string
  website: string
  timezone: string
  currency: string
  legal_notice: string
  favicon_url: string
  is_active: boolean
  created_at: string
}

export interface Course {
  id: string
  center_id: string
  code: string
  title: string
  category: string
  description: string
  objectives: string
  skills: string
  prerequisites: string
  duration: number
  duration_unit: string
  language: string
  mode: 'online' | 'presentiel' | 'hybride'
  level: string
  program: string
  pedagogical_manager_id: string
  main_trainer_id: string
  certificate_type: string
  pass_threshold: number
  attendance_threshold: number
  validity_duration: number | null
  status: 'draft' | 'active' | 'suspended' | 'archived'
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  center_id: string
  course_id: string
  reference: string
  start_date: string
  end_date: string
  schedule: string
  timezone: string
  trainer_id: string
  pedagogical_manager_id: string
  capacity: number
  enrolled_count: number
  visio_link: string
  platform: string
  location: string
  language: string
  status: 'planned' | 'open' | 'in_progress' | 'completed' | 'validating' | 'certificates_generated' | 'closed' | 'cancelled'
  default_template_id: string | null
  signatories: string[]
  expected_delivery_date: string | null
  created_at: string
  updated_at: string
}

export interface Learner {
  id: string
  center_id: string
  matricule: string
  civility: string
  first_name: string
  last_name: string
  full_name: string
  birth_date: string | null
  birth_place: string | null
  photo_url: string | null
  email: string
  phone: string
  country: string
  city: string
  organization: string
  function: string
  address: string
  preferred_language: string
  consent: boolean
  account_status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface Enrollment {
  id: string
  learner_id: string
  session_id: string
  status: 'pending' | 'confirmed' | 'cancelled'
  enrolled_at: string
}

export interface Attendance {
  id: string
  learner_id: string
  session_id: string
  date: string
  arrival_time: string | null
  departure_time: string | null
  status: 'present' | 'absent' | 'justified'
  created_at: string
}

export interface Assessment {
  id: string
  learner_id: string
  session_id: string
  theoretical_grade: number | null
  practical_grade: number | null
  average: number | null
  appreciation: string
  mention: string | null
  status: 'admitted' | 'non_admitted'
  trainer_observations: string
  pedagogical_validation: boolean
  validated_by: string | null
  validated_at: string | null
  created_at: string
  updated_at: string
}

export interface Signatory {
  id: string
  center_id: string
  name: string
  function: string
  organization: string
  photo_url: string | null
  signature_url: string
  stamp_url: string | null
  valid_from: string
  valid_until: string | null
  is_active: boolean
  created_at: string
}

export interface CertificateTemplate {
  id: string
  center_id: string
  name: string
  description: string
  orientation: 'landscape' | 'portrait'
  width: number
  height: number
  background_url: string | null
  background_color: string
  elements: TemplateElement[]
  is_default: boolean
  status: 'active' | 'archived'
  version: number
  created_at: string
  updated_at: string
}

export interface TemplateElement {
  id: string
  type: 'logo' | 'text' | 'dynamic' | 'qr_code' | 'image' | 'line' | 'shape' | 'signature' | 'stamp' | 'seal' | 'border' | 'security_mask'
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  locked: boolean
  visible: boolean
  z_index: number
  props: Record<string, unknown>
}

export interface SecurityMask {
  id: string
  center_id: string
  name: string
  type: 'guilloche' | 'watermark' | 'microtext' | 'rosette' | 'anti_copy' | 'secure_background' | 'holographic' | 'digital_seal' | 'border'
  settings: Record<string, unknown>
  is_active: boolean
  created_at: string
}

export interface Certificate {
  id: string
  center_id: string
  internal_id: string
  public_number: string
  short_code: string
  learner_id: string
  course_id: string
  session_id: string
  start_date: string
  end_date: string
  duration: number
  result: string
  mention: string
  issue_date: string
  expiration_date: string | null
  template_id: string
  signatories: string[]
  qr_code_url: string
  verification_url: string
  cryptographic_hash: string
  version: number
  status: 'draft' | 'preparing' | 'pending_validation' | 'rejected' | 'approved' | 'issued' | 'valid' | 'expired' | 'suspended' | 'revoked' | 'replaced' | 'archived'
  revocation_reason: string | null
  replaced_by: string | null
  replaces: string | null
  pdf_url: string | null
  created_at: string
  updated_at: string
}

export interface AuditLog {
  id: string
  user_id: string
  user_role: string
  action: string
  entity_type: string
  entity_id: string
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  ip_address: string
  user_agent: string
  result: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  message: string
  read: boolean
  link: string | null
  created_at: string
}

export interface SystemSetting {
  id: string
  center_id: string
  key: string
  value: string
  created_at: string
  updated_at: string
}
