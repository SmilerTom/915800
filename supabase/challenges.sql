-- 915800.xyz · 挑战链接
-- 依赖 leaderboard.sql（games / players 表，clean_nick / budget_ok 函数），要在它之后执行。在 Supabase 后台 SQL Editor 里整段执行即可（可重复执行）。
--
-- 玩法：一局结束后点「发起挑战」→ 生成 /games/<slug>/?c=<id>，好友打开就看到「XX 拿了 N 分，来超过 TA」
--
-- 设计：
--   * 一条挑战一行，id 是 8 位随机字母数字（链接里用），不暴露玩家 ID
--   * 防伪造：挑战分数不能超过这个玩家在排行榜上的最高分（players.s），和排行榜同一套防刷规则
--   * 防刷：每个玩家每小时最多发 30 条；玩家 ID 能随便换，所以全站每小时再限总量（见 leaderboard.sql 的 budget_ok）
--   * 表开 RLS 且不写策略 → 浏览器只能通过下面两个函数读写
--   * plays / wins：有多少人接受了挑战、多少人赢了（以后可以给发起人看）

create table if not exists public.challenges (
  id          text        primary key check (id ~ '^[A-Za-z0-9]{8}$'),
  game        text        not null references public.games (slug) on delete cascade,
  player      uuid        not null,
  nick        text        not null check (char_length(nick) between 1 and 12),
  score       bigint      not null check (score > 0),
  plays       integer     not null default 0,
  wins        integer     not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists challenges_player_time on public.challenges (player, created_at desc);

alter table public.challenges enable row level security;
revoke all on public.challenges from anon, authenticated;

-- ================================================================ 发起挑战
-- 返回挑战 id；分数超过自己的榜单最高分时返回 null（客户端先 flush 分数再调）
create or replace function public.create_challenge(p_player uuid, p_nick text, p_game text, p_score bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  best   bigint;
  new_id text;
  abc    constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
begin
  if p_player is null or p_game is null or p_score is null or p_score <= 0 then
    raise exception 'bad request';
  end if;

  select (s -> p_game ->> 0)::bigint into best from players where player = p_player;
  if best is null or p_score > best then return null; end if;

  if (select count(*) from challenges
      where player = p_player and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'too many challenges';
  end if;
  -- 全站每小时最多 1000 条新挑战
  if not budget_ok('challenge', 1000) then return null; end if;

  p_nick := clean_nick(p_nick);

  loop
    new_id := (select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '')
               from generate_series(1, 8));
    begin
      insert into challenges (id, game, player, nick, score) values (new_id, p_game, p_player, p_nick, p_score);
      return new_id;
    exception when unique_violation then
      -- 极少见：id 撞了，换一个
    end;
  end loop;
end;
$$;

-- ================================================================ 读取挑战
-- 返回 {"game": slug, "nick": 昵称, "score": 分数, "mine": 是不是自己发的} 或 null
create or replace function public.get_challenge(p_id text, p_player uuid default null)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('game', game, 'nick', clean_nick(nick), 'score', score, 'mine', p_player is not null and player = p_player)
  from challenges where id = p_id;
$$;

-- ================================================================ 应战结果（每次好友打完一局调一次，只计数）
-- 全站每小时最多计 20000 次，防止有人用脚本把 plays / wins 刷得很大
create or replace function public.answer_challenge(p_id text, p_player uuid, p_score bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_id is null or p_player is null or p_score is null or p_score < 0 then return; end if;
  if not budget_ok('answer', 20000) then return; end if;
  update challenges
  set plays = plays + 1,
      wins  = wins + (case when p_score > score then 1 else 0 end)
  where id = p_id and player <> p_player;
end;
$$;

revoke all on function public.create_challenge(uuid, text, text, bigint) from public;
revoke all on function public.get_challenge(text, uuid) from public;
revoke all on function public.answer_challenge(text, uuid, bigint) from public;
grant execute on function public.create_challenge(uuid, text, text, bigint) to anon, authenticated;
grant execute on function public.get_challenge(text, uuid) to anon, authenticated;
grant execute on function public.answer_challenge(text, uuid, bigint) to anon, authenticated;
