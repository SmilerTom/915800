-- 2026-12-16：把「晨星纪元」加进排行榜（在 Supabase 后台 SQL Editor 执行一次即可，可重复执行）
-- 成绩是角色战力：等级 × 30 + 身上装备的分数，满级满装大约 700
insert into public.games (slug, rate, cap) values
  ('dawnstar', null, 2000)
on conflict (slug) do update set rate = excluded.rate, cap = excluded.cap;
