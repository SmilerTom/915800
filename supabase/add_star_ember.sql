-- 2026-12-16：把「星烬裂空」加进排行榜（在 Supabase 后台 SQL Editor 执行一次即可，可重复执行）
-- 成绩是抵达的最远波次
insert into public.games (slug, rate, cap) values
  ('star-ember', null, 1000)
on conflict (slug) do update set rate = excluded.rate, cap = excluded.cap;
