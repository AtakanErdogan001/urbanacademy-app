/*
  # Add created_by to Materials

  1. Changes
    - Add created_by column to materials table to track who created the material
*/

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'materials' AND column_name = 'created_by'
  ) THEN
    ALTER TABLE materials ADD COLUMN created_by uuid REFERENCES profiles(id) ON DELETE SET NULL;
  END IF;
END $$;
