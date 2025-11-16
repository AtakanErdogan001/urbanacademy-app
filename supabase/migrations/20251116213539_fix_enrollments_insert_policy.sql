/*
  # Fix Enrollments Insert Policy

  1. Changes
    - Add policy to allow authenticated users to insert enrollments
    - This enables self-enrollment functionality for students
*/

-- Drop existing restrictive insert policy if it exists
DROP POLICY IF EXISTS "enrollments_insert_instructors" ON enrollments;

-- Add development-friendly insert policy for authenticated users
CREATE POLICY "enrollments_insert_authenticated" 
  ON enrollments 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (true);
