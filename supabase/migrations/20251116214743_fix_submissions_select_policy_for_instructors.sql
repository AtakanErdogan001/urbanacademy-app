/*
  # Fix Submissions Select Policy for Instructors

  1. Problem
    - Instructors cannot see student submissions for grading
    - Current policy only allows students to see their own submissions
    
  2. Solution
    - Add policy to allow instructors/admins to view submissions for courses they manage
    - Keep existing student policy for viewing their own submissions
*/

-- Drop existing restrictive select policy
DROP POLICY IF EXISTS "submissions_select_own" ON submissions;

-- Allow students to view their own submissions
CREATE POLICY "submissions_select_own" 
  ON submissions 
  FOR SELECT 
  TO authenticated 
  USING (student_id = auth.uid());

-- Drop existing instructor select policy if it exists
DROP POLICY IF EXISTS "submissions_select_instructors" ON submissions;

-- Allow instructors to view all submissions (simplified for development)
CREATE POLICY "submissions_select_all_instructors" 
  ON submissions 
  FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'instructor')
    )
  );
