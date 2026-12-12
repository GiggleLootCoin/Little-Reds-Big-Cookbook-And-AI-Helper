-- Only allow interactions with content that is actually visible to the visitor.
DROP POLICY IF EXISTS "Visitors can heart dishes" ON public.community_dish_hearts;
CREATE POLICY "Visitors can heart approved dishes"
ON public.community_dish_hearts
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(visitor_id) BETWEEN 8 AND 100
  AND EXISTS (
    SELECT 1 FROM public.community_dishes d
    WHERE d.id = community_dish_hearts.dish_id
      AND d.moderation_status = 'approved'
  )
);

DROP POLICY IF EXISTS "Visitors can heart testimonials" ON public.community_testimonial_hearts;
CREATE POLICY "Visitors can heart published testimonials"
ON public.community_testimonial_hearts
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(visitor_id) BETWEEN 8 AND 100
  AND EXISTS (
    SELECT 1 FROM public.community_testimonials t
    WHERE t.id = community_testimonial_hearts.testimonial_id
      AND t.status = 'published'
  )
);

DROP POLICY IF EXISTS "Visitors can report testimonials" ON public.community_testimonial_reports;
CREATE POLICY "Visitors can report published testimonials"
ON public.community_testimonial_reports
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(reason) BETWEEN 3 AND 240
  AND EXISTS (
    SELECT 1 FROM public.community_testimonials t
    WHERE t.id = community_testimonial_reports.testimonial_id
      AND t.status = 'published'
  )
);

DROP POLICY IF EXISTS "Visitors can heart kitchen posts" ON public.kitchen_post_hearts;
CREATE POLICY "Visitors can heart approved public kitchen posts"
ON public.kitchen_post_hearts
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(visitor_id) BETWEEN 8 AND 100
  AND EXISTS (
    SELECT 1 FROM public.kitchen_posts p
    WHERE p.id = kitchen_post_hearts.post_id
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
  )
);

DROP POLICY IF EXISTS "Signed-in users can comment on kitchen posts" ON public.kitchen_post_comments;
CREATE POLICY "Signed-in users can comment on approved public kitchen posts"
ON public.kitchen_post_comments
FOR INSERT TO authenticated
WITH CHECK (
  owner_user_id = (SELECT auth.uid())
  AND char_length(visitor_id) BETWEEN 8 AND 100
  AND char_length(btrim(author_name)) BETWEEN 1 AND 48
  AND char_length(btrim(body)) BETWEEN 1 AND 1200
  AND EXISTS (
    SELECT 1 FROM public.kitchen_posts p
    WHERE p.id = kitchen_post_comments.post_id
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
  )
);
