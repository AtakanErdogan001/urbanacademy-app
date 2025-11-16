/*
  # Fix Grades Policies for Instructors

  1. Problem
    - Grades table policies may be too restrictive for instructor workflow
    
  2. Solution
    - Ensure instructors can view all grades
    - Ensure instructors can insert and update grades
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "grades_select_own" ON grades;
DROP POLICY IF EXISTS "grades_select_instructors" ON grades;
DROP POLICY IF EXISTS "grades_all_instructors" ON grades;

-- Allow students to see grades for their own submissions
CREATE POLICY "grades_select_own" 
  ON grades 
  FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM submissions 
      WHERE submissions.id = grades.submission_id 
      AND submissions.student_id = auth.uid()
    )
  );

-- Allow instructors to view all grades
CREATE POLICY "grades_select_instructors" 
  ON grades 
  FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'instructor')
    )
  );

-- Allow instructors to insert grades
CREATE POLICY "grades_insert_instructors" 
  ON grades 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'instructor')
    )
  );

-- Allow instructors to update grades
CREATE POLICY "grades_update_instructors" 
  ON grades 
  FOR UPDATE 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'instructor')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'instructor')
    )
  );

-- Allow instructors to delete grades (if needed for corrections)
CREATE POLICY "grades_delete_instructors" 
  ON grades 
  FOR DELETE 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'instructor')
    )
  );
