drop trigger if exists guard_blocked_testimonial_hearts on public.community_testimonial_hearts;
create trigger guard_blocked_testimonial_hearts
before insert or update on public.community_testimonial_hearts
for each row execute function private.guard_community_member_writes();
