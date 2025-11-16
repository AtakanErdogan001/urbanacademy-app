/*
  # Urban Data & GIS Academy Platform - Complete Database Schema

  ## Overview
  This migration creates a comprehensive learning management system with portfolio showcase,
  course management, assignment tracking, and notification system.

  ## New Tables

  ### 1. User Profiles & Roles
    - `profiles` - Extended user information with roles

  ### 2. Portfolio
    - `portfolio_items` - GitHub projects, LinkedIn posts, articles, projects

  ### 3. Course Structure
    - `courses` - Main course definitions
    - `course_modules` - Course sections/modules
    - `lessons` - Individual class sessions
    - `materials` - Learning resources per lesson
    - `enrollments` - Student-course relationships

  ### 4. Assignments & Grading
    - `assignments` - Homework/projects with rubrics
    - `submissions` - Student work submissions
    - `grades` - Instructor evaluations

  ### 5. Notifications & Activity
    - `notifications` - User notifications
    - `activity_logs` - System activity tracking

  ## Security
    - RLS enabled on all tables
    - Role-based access control
    - Students access own data
    - Instructors manage their courses
    - Admin has full access

  ## Notes
    - JSONB used for flexible rubric structures
    - Indexes optimize common queries
    - Foreign keys ensure data integrity
*/

-- Create enum types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'instructor', 'student');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  bio text DEFAULT '',
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- 2. Portfolio items
CREATE TABLE IF NOT EXISTS portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('github', 'linkedin', 'article', 'project')),
  title text NOT NULL,
  description text DEFAULT '',
  url text NOT NULL,
  date date DEFAULT CURRENT_DATE,
  tags jsonb DEFAULT '[]'::jsonb,
  is_featured boolean DEFAULT false,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 3. Courses
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  level text DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  is_public boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- 4. Course modules
CREATE TABLE IF NOT EXISTS course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 5. Lessons
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  module_id uuid REFERENCES course_modules(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  start_at timestamptz,
  end_at timestamptz,
  zoom_link text,
  recording_url text,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- 6. Materials
CREATE TABLE IF NOT EXISTS materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('pdf', 'image', 'code', 'link')),
  title text NOT NULL,
  url text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- 7. Enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  role_in_course text DEFAULT 'student' CHECK (role_in_course IN ('student', 'assistant')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- 8. Assignments
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES lessons(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  due_at timestamptz,
  rubric jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- 9. Submissions
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  submitted_at timestamptz DEFAULT now(),
  file_url text,
  repo_link text,
  self_checklist jsonb DEFAULT '{}'::jsonb,
  comment text DEFAULT '',
  UNIQUE(assignment_id, student_id)
);

-- 10. Grades
CREATE TABLE IF NOT EXISTS grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  graded_by uuid NOT NULL REFERENCES profiles(id) ON DELETE SET NULL,
  graded_at timestamptz DEFAULT now(),
  total_score numeric(5,2) DEFAULT 0,
  teacher_checklist jsonb DEFAULT '{}'::jsonb,
  feedback_text text DEFAULT '',
  UNIQUE(submission_id)
);

-- 11. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('class_reminder', 'new_assignment', 'assignment_due_soon', 'graded')),
  payload jsonb DEFAULT '{}'::jsonb,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 12. Activity logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  timestamp timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_authenticated" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Portfolio policies
CREATE POLICY "portfolio_select_all" ON portfolio_items FOR SELECT USING (true);
CREATE POLICY "portfolio_admin_all" ON portfolio_items FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Courses policies
CREATE POLICY "courses_select_public" ON courses FOR SELECT USING (is_public = true);
CREATE POLICY "courses_select_enrolled" ON courses FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM enrollments WHERE enrollments.course_id = courses.id AND enrollments.user_id = auth.uid()));
CREATE POLICY "courses_all_instructors" ON courses FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Modules policies
CREATE POLICY "modules_select_enrolled" ON course_modules FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM enrollments WHERE enrollments.course_id = course_modules.course_id AND enrollments.user_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "modules_all_instructors" ON course_modules FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Lessons policies
CREATE POLICY "lessons_select_enrolled" ON lessons FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM enrollments WHERE enrollments.course_id = lessons.course_id AND enrollments.user_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "lessons_all_instructors" ON lessons FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Materials policies
CREATE POLICY "materials_select_enrolled" ON materials FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM lessons JOIN enrollments ON enrollments.course_id = lessons.course_id WHERE lessons.id = materials.lesson_id AND enrollments.user_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "materials_all_instructors" ON materials FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Enrollments policies
CREATE POLICY "enrollments_select_own" ON enrollments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "enrollments_select_instructors" ON enrollments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "enrollments_insert_instructors" ON enrollments FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "enrollments_update_instructors" ON enrollments FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "enrollments_delete_instructors" ON enrollments FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Assignments policies
CREATE POLICY "assignments_select_enrolled" ON assignments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM enrollments WHERE enrollments.course_id = assignments.course_id AND enrollments.user_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "assignments_all_instructors" ON assignments FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Submissions policies
CREATE POLICY "submissions_select_own" ON submissions FOR SELECT TO authenticated USING (student_id = auth.uid());
CREATE POLICY "submissions_select_instructors" ON submissions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "submissions_insert_own" ON submissions FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid());
CREATE POLICY "submissions_update_own" ON submissions FOR UPDATE TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

-- Grades policies
CREATE POLICY "grades_select_own" ON grades FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM submissions WHERE submissions.id = grades.submission_id AND submissions.student_id = auth.uid()));
CREATE POLICY "grades_select_instructors" ON grades FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));
CREATE POLICY "grades_all_instructors" ON grades FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'instructor')));

-- Notifications policies
CREATE POLICY "notifications_select_own" ON notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "notifications_insert_system" ON notifications FOR INSERT TO authenticated WITH CHECK (true);

-- Activity logs policies
CREATE POLICY "activity_logs_select_admin" ON activity_logs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "activity_logs_insert_system" ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_start_at ON lessons(start_at);
CREATE INDEX IF NOT EXISTS idx_assignments_course ON assignments(course_id);
CREATE INDEX IF NOT EXISTS idx_assignments_due_at ON assignments(due_at);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp);