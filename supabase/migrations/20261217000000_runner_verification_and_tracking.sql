-- =====================================================================
-- Runner verification + errand live tracking
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. RUNNER VERIFICATION
-- ---------------------------------------------------------------------
CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE public.runner_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  national_id TEXT NOT NULL,
  area TEXT NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'on_foot',
  about TEXT,
  id_document_path TEXT,
  status public.verification_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.runner_verifications ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_runner_verifications_updated_at
  BEFORE UPDATE ON public.runner_verifications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Runner can read their own application
CREATE POLICY "Runners can view own verification"
  ON public.runner_verifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Runner can submit ONE application, always starting as pending
CREATE POLICY "Runners can submit verification"
  ON public.runner_verifications FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND reviewed_by IS NULL
    AND public.has_role(auth.uid(), 'runner')
  );

-- Runner can only edit & resubmit after a rejection (cannot self-approve)
CREATE POLICY "Runners can resubmit rejected verification"
  ON public.runner_verifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'rejected')
  WITH CHECK (auth.uid() = user_id AND status = 'pending' AND reviewed_by IS NULL);

-- Admin can see and decide on everything
CREATE POLICY "Admins can manage verifications"
  ON public.runner_verifications FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Helper used by RLS (and callable from the client)
CREATE OR REPLACE FUNCTION public.is_verified_runner(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.runner_verifications
    WHERE user_id = _user_id AND status = 'approved'
  )
$$;

-- Only VERIFIED runners may accept pending errands (replaces old policy)
DROP POLICY IF EXISTS "Runners can accept pending errands" ON public.errands;
CREATE POLICY "Verified runners can accept pending errands"
  ON public.errands FOR UPDATE TO authenticated
  USING (status = 'pending' AND runner_id IS NULL AND public.is_verified_runner(auth.uid()))
  WITH CHECK (status = 'accepted' AND runner_id = auth.uid());

-- ---------------------------------------------------------------------
-- 2. PRIVATE STORAGE FOR ID DOCUMENTS  (path: <user_id>/<filename>)
-- ---------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('runner-documents', 'runner-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Runners upload own documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'runner-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Runners read own documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'runner-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Admins read all runner documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'runner-documents' AND public.has_role(auth.uid(), 'admin'));

-- ---------------------------------------------------------------------
-- 3. ERRAND LIVE TRACKING
-- ---------------------------------------------------------------------
CREATE TYPE public.tracking_stage AS ENUM
  ('not_started', 'started', 'on_the_way', 'almost_there', 'arrived');

ALTER TABLE public.errands
  ADD COLUMN tracking_stage public.tracking_stage NOT NULL DEFAULT 'not_started',
  ADD COLUMN stage_updated_at TIMESTAMP WITH TIME ZONE;

CREATE OR REPLACE FUNCTION public.set_stage_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.tracking_stage IS DISTINCT FROM OLD.tracking_stage THEN
    NEW.stage_updated_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER errands_stage_updated_at
  BEFORE UPDATE ON public.errands
  FOR EACH ROW EXECUTE FUNCTION public.set_stage_updated_at();

-- Realtime: lets the customer's screen update the moment the runner changes stage
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'errands'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.errands;
  END IF;
END $$;

-- ---------------------------------------------------------------------
-- OPTIONAL: grandfather runners who already signed up before this feature.
-- Uncomment and run ONCE if you don't want them locked out until reviewed.
-- ---------------------------------------------------------------------
-- INSERT INTO public.runner_verifications (user_id, full_name, phone, national_id, area, status, reviewed_at)
-- SELECT p.user_id, p.full_name, COALESCE(p.phone, 'n/a'), COALESCE(p.gov_id, 'n/a'), 'n/a', 'approved', now()
-- FROM public.profiles p
-- JOIN public.user_roles r ON r.user_id = p.user_id AND r.role = 'runner'
-- ON CONFLICT (user_id) DO NOTHING;
