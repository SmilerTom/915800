-- 915800.xyz · 清理第 1 版排行榜的历史数据（只需执行一次）
-- 执行前提：supabase/leaderboard.sql（第 2 版）已执行，新网站已上线。
--
-- 会永久删除：
--   * 旧表 public.scores（每个游戏每个玩家一行的旧数据）
--   * 旧接口 submit_score / get_leaderboard / get_my_rank
--   * 旧触发器函数 scores_fill_extra
--
-- 保险：先检查旧表里每条分数是否都已在 players 里（分数不低于旧值），
-- 只要有一条对不上就报错中止，整个脚本什么都不删。

do $$
declare
  missing int;
begin
  if to_regclass('public.scores') is null then
    raise notice '旧表已经不存在，跳过检查';
    return;
  end if;
  select count(*) into missing
  from public.scores o
  left join public.players p on p.player = o.player
  where p.player is null
     or not (p.s ? o.game)
     or (p.s -> o.game ->> 0)::bigint < o.score;
  if missing > 0 then
    raise exception '有 % 条旧分数不在新表里，已中止，什么都没删', missing;
  end if;
end;
$$;

drop function if exists public.submit_score(text, uuid, text, bigint);
drop function if exists public.get_leaderboard(text, uuid, int);
drop function if exists public.get_my_rank(text, uuid);
drop table if exists public.scores;            -- 触发器随表一起删除
drop function if exists public.scores_fill_extra();

select 'cleanup ok' as result, (select count(*) from public.players) as players;
