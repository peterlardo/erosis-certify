-- EROSIS CERTIFY - Full Database Schema
-- PostgreSQL migration

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TRAINING CENTERS
-- ============================================================
CREATE TABLE training_centers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  slogan TEXT,
  logo_url TEXT,
  favicon_url TEXT,
  primary_color VARCHAR(7) DEFAULT '#1423A5',
  secondary_color VARCHAR(7) DEFAULT '#B0008F',
  city VARCHAR(255),
  country VARCHAR(255),
  email VARCHAR(255),
  training_email VARCHAR(255),
  website VARCHAR(255),
  timezone VARCHAR(50) DEFAULT 'Africa/Brazzaville',
  currency VARCHAR(10) DEFAULT 'FCFA',
  legal_notice TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- USERS & AUTH
-- ============================================================
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO roles (name, description, is_system) VALUES
  ('super_admin', 'Super administrateur', true),
  ('admin', 'Administrateur du centre', true),
  ('pedagogical', 'Responsable pédagogique', true),
  ('trainer', 'Formateur', true),
  ('learner', 'Apprenant', true);

CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(100) NOT NULL UNIQUE,
  label VARCHAR(255) NOT NULL,
  module VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role_id UUID REFERENCES roles(id),
  center_id UUID REFERENCES training_centers(id),
  is_active BOOLEAN DEFAULT true,
  mfa_enabled BOOLEAN DEFAULT false,
  mfa_secret VARCHAR(255),
  last_login_at TIMESTAMPTZ,
  password_changed_at TIMESTAMPTZ DEFAULT NOW(),
  failed_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- COURSES
-- ============================================================
CREATE TABLE course_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  code VARCHAR(50) NOT NULL,
  title VARCHAR(500) NOT NULL,
  category_id UUID REFERENCES course_categories(id),
  description TEXT,
  objectives TEXT,
  skills TEXT,
  prerequisites TEXT,
  duration INTEGER NOT NULL,
  duration_unit VARCHAR(20) DEFAULT 'heures',
  language VARCHAR(50) DEFAULT 'Français',
  mode VARCHAR(20) CHECK (mode IN ('online', 'presentiel', 'hybride')) DEFAULT 'online',
  level VARCHAR(50),
  program TEXT,
  pedagogical_manager_id UUID REFERENCES users(id),
  main_trainer_id UUID REFERENCES users(id),
  certificate_type VARCHAR(100),
  pass_threshold DECIMAL(5,2) DEFAULT 70.00,
  attendance_threshold DECIMAL(5,2) DEFAULT 80.00,
  validity_duration INTEGER,
  status VARCHAR(20) CHECK (status IN ('draft', 'active', 'suspended', 'archived')) DEFAULT 'draft',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(center_id, code)
);

-- ============================================================
-- SESSIONS
-- ============================================================
CREATE TABLE course_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  course_id UUID REFERENCES courses(id) NOT NULL,
  reference VARCHAR(100) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  schedule TEXT,
  timezone VARCHAR(50) DEFAULT 'Africa/Brazzaville',
  trainer_id UUID REFERENCES users(id),
  pedagogical_manager_id UUID REFERENCES users(id),
  capacity INTEGER DEFAULT 20,
  enrolled_count INTEGER DEFAULT 0,
  visio_link TEXT,
  platform VARCHAR(100),
  location VARCHAR(255),
  language VARCHAR(50) DEFAULT 'Français',
  status VARCHAR(30) CHECK (status IN ('planned', 'open', 'in_progress', 'completed', 'validating', 'certificates_generated', 'closed', 'cancelled')) DEFAULT 'planned',
  default_template_id UUID,
  signatories UUID[],
  expected_delivery_date DATE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- LEARNERS
-- ============================================================
CREATE TABLE learners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  matricule VARCHAR(50) NOT NULL,
  civility VARCHAR(20),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  full_name VARCHAR(255) GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
  birth_date DATE,
  birth_place VARCHAR(255),
  photo_url TEXT,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  country VARCHAR(100),
  city VARCHAR(100),
  organization VARCHAR(255),
  function VARCHAR(255),
  address TEXT,
  preferred_language VARCHAR(10) DEFAULT 'Français',
  consent BOOLEAN DEFAULT false,
  account_status VARCHAR(20) DEFAULT 'active',
  user_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(center_id, matricule),
  UNIQUE(center_id, email)
);

-- ============================================================
-- ENROLLMENTS
-- ============================================================
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  learner_id UUID REFERENCES learners(id) NOT NULL,
  session_id UUID REFERENCES course_sessions(id) NOT NULL,
  status VARCHAR(20) CHECK (status IN ('pending', 'confirmed', 'cancelled')) DEFAULT 'pending',
  enrolled_by UUID REFERENCES users(id),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(learner_id, session_id)
);

-- ============================================================
-- ATTENDANCE
-- ============================================================
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  learner_id UUID REFERENCES learners(id) NOT NULL,
  session_id UUID REFERENCES course_sessions(id) NOT NULL,
  date DATE NOT NULL,
  arrival_time TIME,
  departure_time TIME,
  status VARCHAR(20) CHECK (status IN ('present', 'absent', 'justified')) DEFAULT 'absent',
  marked_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(learner_id, session_id, date)
);

-- ============================================================
-- ASSESSMENTS
-- ============================================================
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  learner_id UUID REFERENCES learners(id) NOT NULL,
  session_id UUID REFERENCES course_sessions(id) NOT NULL,
  theoretical_grade DECIMAL(5,2),
  practical_grade DECIMAL(5,2),
  average DECIMAL(5,2) GENERATED ALWAYS AS (
    ROUND((COALESCE(theoretical_grade, 0) + COALESCE(practical_grade, 0)) / NULLIF(
      CASE WHEN theoretical_grade IS NOT NULL THEN 1 ELSE 0 END +
      CASE WHEN practical_grade IS NOT NULL THEN 1 ELSE 0 END, 0
    ), 2)
  ) STORED,
  appreciation TEXT,
  mention VARCHAR(50),
  status VARCHAR(20) CHECK (status IN ('admitted', 'non_admitted')),
  trainer_observations TEXT,
  pedagogical_validation BOOLEAN DEFAULT false,
  validated_by UUID REFERENCES users(id),
  validated_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(learner_id, session_id)
);

-- ============================================================
-- SIGNATORIES
-- ============================================================
CREATE TABLE signatories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  name VARCHAR(255) NOT NULL,
  function VARCHAR(255),
  organization VARCHAR(255),
  photo_url TEXT,
  signature_url TEXT NOT NULL,
  stamp_url TEXT,
  valid_from DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CERTIFICATE TEMPLATES
-- ============================================================
CREATE TABLE certificate_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  orientation VARCHAR(20) CHECK (orientation IN ('landscape', 'portrait')) DEFAULT 'landscape',
  width INTEGER DEFAULT 1120,
  height INTEGER DEFAULT 792,
  background_url TEXT,
  background_color VARCHAR(7) DEFAULT '#FFFFFF',
  elements JSONB DEFAULT '[]'::jsonb,
  is_default BOOLEAN DEFAULT false,
  status VARCHAR(20) CHECK (status IN ('active', 'draft', 'archived')) DEFAULT 'draft',
  version INTEGER DEFAULT 1,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE template_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID REFERENCES certificate_templates(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  elements JSONB,
  snapshot JSONB,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- SECURITY MASKS
-- ============================================================
CREATE TABLE security_masks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) CHECK (type IN ('guilloche', 'watermark', 'microtext', 'rosette', 'anti_copy', 'secure_background', 'holographic', 'digital_seal', 'border')),
  settings JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CERTIFICATES
-- ============================================================
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  internal_id VARCHAR(64) NOT NULL UNIQUE,
  public_number VARCHAR(100) NOT NULL UNIQUE,
  short_code VARCHAR(20) NOT NULL UNIQUE,
  learner_id UUID REFERENCES learners(id) NOT NULL,
  course_id UUID REFERENCES courses(id) NOT NULL,
  session_id UUID REFERENCES course_sessions(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  duration INTEGER,
  result VARCHAR(50),
  mention VARCHAR(50),
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiration_date DATE,
  template_id UUID REFERENCES certificate_templates(id),
  signatories UUID[],
  qr_code_url TEXT,
  verification_url TEXT,
  cryptographic_hash VARCHAR(64),
  version INTEGER DEFAULT 1,
  status VARCHAR(20) CHECK (status IN ('draft', 'preparing', 'pending_validation', 'rejected', 'approved', 'issued', 'valid', 'expired', 'suspended', 'revoked', 'replaced', 'archived')) DEFAULT 'draft',
  revocation_reason TEXT,
  revoked_by UUID REFERENCES users(id),
  revoked_at TIMESTAMPTZ,
  replaced_by UUID REFERENCES certificates(id),
  replaces UUID REFERENCES certificates(id),
  pdf_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  generated_by UUID REFERENCES users(id),
  generated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- AUDIT LOG
-- ============================================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  user_role VARCHAR(50),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  result VARCHAR(20) DEFAULT 'success',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  code VARCHAR(100) NOT NULL,
  subject VARCHAR(500) NOT NULL,
  body TEXT NOT NULL,
  variables TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(center_id, code)
);

-- ============================================================
-- PASSWORD RESET TOKENS
-- ============================================================
CREATE TABLE password_reset_tokens (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(128) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- SYSTEM SETTINGS
-- ============================================================
CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  key VARCHAR(255) NOT NULL,
  value TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(center_id, key)
);

-- ============================================================
-- IMPORT JOBS
-- ============================================================
CREATE TABLE import_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID REFERENCES training_centers(id),
  type VARCHAR(50) NOT NULL,
  filename VARCHAR(255),
  total_rows INTEGER DEFAULT 0,
  success_rows INTEGER DEFAULT 0,
  error_rows INTEGER DEFAULT 0,
  errors JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(20) CHECK (status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_center ON users(center_id);
CREATE INDEX idx_courses_center ON courses(center_id);
CREATE INDEX idx_sessions_center ON course_sessions(center_id);
CREATE INDEX idx_sessions_course ON course_sessions(course_id);
CREATE INDEX idx_sessions_status ON course_sessions(status);
CREATE INDEX idx_learners_center ON learners(center_id);
CREATE INDEX idx_learners_email ON learners(email);
CREATE INDEX idx_enrollments_learner ON enrollments(learner_id);
CREATE INDEX idx_enrollments_session ON enrollments(session_id);
CREATE INDEX idx_attendance_learner ON attendance(learner_id);
CREATE INDEX idx_attendance_session ON attendance(session_id);
CREATE INDEX idx_certificates_center ON certificates(center_id);
CREATE INDEX idx_certificates_learner ON certificates(learner_id);
CREATE INDEX idx_certificates_number ON certificates(public_number);
CREATE INDEX idx_certificates_short_code ON certificates(short_code);
CREATE INDEX idx_certificates_status ON certificates(status);
CREATE INDEX idx_certificates_internal ON certificates(internal_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
