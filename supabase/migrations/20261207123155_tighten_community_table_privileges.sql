revoke all on table public.developer_messages from public,anon,authenticated;
grant insert on table public.developer_messages to anon,authenticated;
grant select,update on table public.developer_messages to authenticated;

revoke all on table public.community_testimonials from public,anon,authenticated;
grant select,insert on table public.community_testimonials to anon,authenticated;
grant update,delete on table public.community_testimonials to authenticated;

revoke all on table public.community_testimonial_hearts from public,anon,authenticated;
grant select,insert on table public.community_testimonial_hearts to anon,authenticated;

revoke all on table public.community_testimonial_reports from public,anon,authenticated;
grant insert on table public.community_testimonial_reports to anon,authenticated;
grant select,update on table public.community_testimonial_reports to authenticated;

revoke all on table public.community_moderators from public,anon,authenticated;
grant select on table public.community_moderators to authenticated;

revoke all on table public.community_moderation_log from public,anon,authenticated;
grant select,insert on table public.community_moderation_log to authenticated;
