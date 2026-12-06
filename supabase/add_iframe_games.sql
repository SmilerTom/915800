-- 2026-12-06：把 7 款 iframe 游戏加进排行榜（在 Supabase 后台 SQL Editor 执行一次即可，可重复执行）
insert into public.games (slug, rate, cap) values
  ('angry-pig',   null, 5000000),
  ('big-fish',    null, 100000000),
  ('plane-war',   null, 10000000),
  ('port-strike', null, 1000000),
  ('moto-brawl',  null, 1000000),
  ('pitch-duel',  0.05, 1000000),
  ('city-lord',   0.05, 1000)
on conflict (slug) do update set rate = excluded.rate, cap = excluded.cap;
