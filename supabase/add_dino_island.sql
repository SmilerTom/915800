-- 2026-12-09：把「恐龙岛」加进排行榜（在 Supabase 后台 SQL Editor 执行一次即可，可重复执行）
insert into public.games (slug, rate, cap) values
  ('dino-island', null, 100000000)
on conflict (slug) do update set rate = excluded.rate, cap = excluded.cap;
