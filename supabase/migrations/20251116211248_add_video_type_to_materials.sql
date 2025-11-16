/*
  # Add Video Type to Materials

  1. Changes
    - Update materials table type constraint to include 'video'
    - Allows materials to be of type: pdf, image, video, code, or link
*/

-- Drop existing constraint and add new one with video type
DO $$ 
BEGIN
  ALTER TABLE materials DROP CONSTRAINT IF EXISTS materials_type_check;
  ALTER TABLE materials ADD CONSTRAINT materials_type_check 
    CHECK (type IN ('pdf', 'image', 'video', 'code', 'link'));
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
