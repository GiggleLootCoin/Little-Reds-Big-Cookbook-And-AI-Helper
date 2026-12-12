ALTER TABLE public.community_testimonials
  DROP CONSTRAINT IF EXISTS community_testimonials_status_check;
ALTER TABLE public.community_testimonials
  ADD CONSTRAINT community_testimonials_status_check
  CHECK (status IN ('pending','published','hidden','removed'));
