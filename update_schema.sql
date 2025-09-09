-- This script updates the job_applications table to the required schema.
-- It is safe to run this script multiple times.

-- Add columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='user_id') THEN
    ALTER TABLE public.job_applications ADD COLUMN user_id uuid NOT NULL DEFAULT auth.uid();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='title') THEN
    ALTER TABLE public.job_applications ADD COLUMN title text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='company') THEN
    ALTER TABLE public.job_applications ADD COLUMN company text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='location') THEN
    ALTER TABLE public.job_applications ADD COLUMN location text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='description') THEN
    ALTER TABLE public.job_applications ADD COLUMN description text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='platform') THEN
    ALTER TABLE public.job_applications ADD COLUMN platform text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='status') THEN
    ALTER TABLE public.job_applications ADD COLUMN status text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='salary') THEN
    ALTER TABLE public.job_applications ADD COLUMN salary numeric NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='hr_contact') THEN
    ALTER TABLE public.job_applications ADD COLUMN hr_contact text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='referral') THEN
    ALTER TABLE public.job_applications ADD COLUMN referral text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='date_applied') THEN
    ALTER TABLE public.job_applications ADD COLUMN date_applied date NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='follow_up') THEN
    ALTER TABLE public.job_applications ADD COLUMN follow_up date NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='notes') THEN
    ALTER TABLE public.job_applications ADD COLUMN notes text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='type') THEN
    ALTER TABLE public.job_applications ADD COLUMN type text NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='is_remote') THEN
    ALTER TABLE public.job_applications ADD COLUMN is_remote boolean NULL DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='is_archive') THEN
    ALTER TABLE public.job_applications ADD COLUMN is_archive boolean NULL DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='job_applications' AND column_name='updated_at') THEN
    ALTER TABLE public.job_applications ADD COLUMN updated_at timestamp with time zone NULL;
  END IF;
END;
$$;

-- Add foreign key constraint if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'job_applications_user_id_fkey'
  ) THEN
    ALTER TABLE public.job_applications
      ADD CONSTRAINT job_applications_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE;
  END IF;
END;
$$;

-- Add a trigger to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop the trigger if it exists, then create it
DROP TRIGGER IF EXISTS on_job_applications_updated ON public.job_applications;
CREATE TRIGGER on_job_applications_updated
  BEFORE UPDATE ON public.job_applications
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_updated_at();

-- Enable Row Level Security (RLS) for the table
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy
    WHERE polname = 'Enable read access for own users'
    AND polrelid = 'public.job_applications'::regclass
  ) THEN
    CREATE POLICY "Enable read access for own users" ON public.job_applications
      FOR SELECT USING (auth.uid() = user_id);
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy
    WHERE polname = 'Enable insert for own users'
    AND polrelid = 'public.job_applications'::regclass
  ) THEN
    CREATE POLICY "Enable insert for own users" ON public.job_applications
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy
    WHERE polname = 'Enable update for own users'
    AND polrelid = 'public.job_applications'::regclass
  ) THEN
    CREATE POLICY "Enable update for own users" ON public.job_applications
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy
    WHERE polname = 'Enable delete for own users'
    AND polrelid = 'public.job_applications'::regclass
  ) THEN
    CREATE POLICY "Enable delete for own users" ON public.job_applications
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END;
$$;
