-- 915800.xyz · 排行榜（第 2 版：一个玩家一行）
-- 在 Supabase 后台 SQL Editor 里整段执行即可（可重复执行）。
--
-- 设计目标：省资源
--   * players 表：每个玩家只有一行，所有游戏的分数都在这一行的 s 字段里
--       s = {"slime":[分数, 时间戳秒], "jelly-match":[分数, 时间戳秒], ...}
--     用数组不用对象，每个游戏只占十几个字节；没分数的玩家不建行
--   * games 表：可上榜的游戏清单 + 防刷规则，最多 50 个；以后加游戏只要插一行
--   * 浏览器一次上报所有游戏的分数（submit_scores），一次拿到前 50 名 + 自己名次（get_board）
--   * 两张表都开 RLS 且不写策略 → 浏览器只能调用下面的函数，不能直接读写表
--   * 玩家 ID 是浏览器本地随机生成的 UUID，任何接口都不返回别人的 ID
--
-- 旧版 scores 表（每个游戏每个玩家一行）会自动搬进 players，旧表保留作备份。
-- 旧接口 submit_score / get_leaderboard / get_my_rank 暂时保留为“转接”，
-- 新前端上线一两天后可以执行文件最后被注释掉的清理语句。

-- ================================================================ 游戏清单
create table if not exists public.games (
  slug       text   primary key check (slug ~ '^[a-z0-9-]{1,32}$'),
  rate       real,                                   -- 累计类：每秒最多涨多少；null = 单局最高分，不限速
  cap        bigint not null default 100000000,      -- 分数上限
  first_cap  bigint not null default 2000            -- 累计类第一次上榜的上限
);

-- 最多 50 个游戏
create or replace function public.games_limit()
returns trigger
language plpgsql
as $$
begin
  if (select count(*) from public.games) >= 50 then
    raise exception '最多 50 个上榜游戏';
  end if;
  return new;
end;
$$;
drop trigger if exists games_limit on public.games;
create trigger games_limit before insert on public.games
  for each row execute function public.games_limit();

insert into public.games (slug, rate, cap) values
  ('jelly-match', null, 5000000),
  ('bubble-wrap', 30,   100000000),
  ('wooden-fish', 20,   100000000),
  ('slime',       6,    100000000)
on conflict (slug) do update set rate = excluded.rate, cap = excluded.cap;

-- ================================================================ 玩家（一人一行）
create table if not exists public.players (
  player      uuid        primary key,
  nick        text        not null check (char_length(nick) between 1 and 12),
  s           jsonb       not null default '{}' check (jsonb_typeof(s) = 'object'),
  region      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.games   enable row level security;
alter table public.players enable row level security;
revoke all on public.games   from anon, authenticated;
revoke all on public.players from anon, authenticated;

-- ================================================================ 地区
-- 国家代码 → 中文名（常见国家；其他直接显示代码）
create or replace function public.country_name(p_code text)
returns text
language sql
immutable
as $$
  select case upper(coalesce(p_code, ''))
    when '' then '未知' when 'XX' then '未知' when 'T1' then '未知'
    when 'CN' then '中国' when 'HK' then '中国香港' when 'MO' then '中国澳门' when 'TW' then '中国台湾'
    when 'US' then '美国' when 'CA' then '加拿大' when 'MX' then '墨西哥' when 'BR' then '巴西' when 'AR' then '阿根廷'
    when 'JP' then '日本' when 'KR' then '韩国' when 'SG' then '新加坡' when 'MY' then '马来西亚' when 'TH' then '泰国'
    when 'VN' then '越南' when 'PH' then '菲律宾' when 'ID' then '印度尼西亚' when 'IN' then '印度' when 'KH' then '柬埔寨'
    when 'MM' then '缅甸' when 'LA' then '老挝' when 'MN' then '蒙古' when 'KZ' then '哈萨克斯坦'
    when 'GB' then '英国' when 'IE' then '爱尔兰' when 'DE' then '德国' when 'FR' then '法国' when 'IT' then '意大利'
    when 'ES' then '西班牙' when 'PT' then '葡萄牙' when 'NL' then '荷兰' when 'BE' then '比利时' when 'CH' then '瑞士'
    when 'AT' then '奥地利' when 'SE' then '瑞典' when 'NO' then '挪威' when 'FI' then '芬兰' when 'DK' then '丹麦'
    when 'PL' then '波兰' when 'RU' then '俄罗斯' when 'UA' then '乌克兰' when 'TR' then '土耳其'
    when 'AE' then '阿联酋' when 'SA' then '沙特阿拉伯' when 'IL' then '以色列' when 'EG' then '埃及' when 'ZA' then '南非'
    when 'AU' then '澳大利亚' when 'NZ' then '新西兰'
    else upper(p_code)
  end;
$$;

-- 当前请求来自哪个国家（读不到就返回 null）
create or replace function public.request_country()
returns text
language sql
stable
as $$
  select case when h is null then null else public.country_name(h) end
  from (select nullif(current_setting('request.headers', true), '')::json ->> 'cf-ipcountry' as h) s;
$$;

-- ================================================================ 旧数据搬家（只搬一次，已搬过的玩家跳过）
do $$
begin
  if to_regclass('public.scores') is not null then
    insert into public.players (player, nick, s, region, updated_at)
    select o.player,
           (array_agg(o.nickname order by o.updated_at desc))[1],
           jsonb_object_agg(o.game, jsonb_build_array(o.score, extract(epoch from o.updated_at)::bigint)),
           (array_agg(o.region order by o.updated_at desc))[1],
           max(o.updated_at)
    from public.scores o
    group by o.player
    on conflict (player) do nothing;
  end if;
end;
$$;

-- ================================================================ 提交分数（一次提交所有游戏）
-- p_scores = {"slime": 120, "wooden-fish": 3300}
create or replace function public.submit_scores(p_player uuid, p_nick text, p_scores jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  cur     jsonb;
  is_new  boolean;
  changed boolean := false;
  g       record;
  k       text;
  v       jsonb;
  sc      bigint;
  prev    jsonb;
  nowe    bigint := extract(epoch from now())::bigint;
begin
  if p_player is null or jsonb_typeof(p_scores) is distinct from 'object' then
    raise exception 'bad request';
  end if;
  if (select count(*) from jsonb_object_keys(p_scores)) > 50 then
    raise exception 'too many games';
  end if;

  p_nick := left(btrim(coalesce(p_nick, '')), 12);
  if p_nick = '' then p_nick := '匿名玩家'; end if;

  select s into cur from players where player = p_player for update;
  is_new := not found;
  if is_new then cur := '{}'; end if;

  for k, v in select * from jsonb_each(p_scores) loop
    continue when jsonb_typeof(v) <> 'number';
    select * into g from games where slug = k;
    continue when not found;

    sc := least(floor(least((v #>> '{}')::numeric, 1e15))::bigint, g.cap);
    continue when sc <= 0;

    prev := cur -> k;
    if prev is null then
      -- 第一次上榜：累计类分数先封顶，之后按速度慢慢追上
      if g.rate is not null then sc := least(sc, g.first_cap); end if;
    else
      continue when sc <= (prev ->> 0)::bigint;   -- 分数只增不减
      if g.rate is not null then
        sc := least(sc, (prev ->> 0)::bigint
                        + floor(greatest(nowe - (prev ->> 1)::bigint, 1) * g.rate)::bigint + 50);
      end if;
    end if;

    cur := cur || jsonb_build_object(k, jsonb_build_array(sc, nowe));
    changed := true;
  end loop;

  if is_new then
    if changed then  -- 没分数的玩家不建行
      insert into players (player, nick, s, region) values (p_player, p_nick, cur, request_country())
      on conflict (player) do nothing;
    end if;
  elsif changed then
    update players set s = cur, nick = p_nick, updated_at = now() where player = p_player;
  else
    -- 分数没涨，只在昵称变了时更新
    update players set nick = p_nick where player = p_player and nick is distinct from p_nick;
  end if;
end;
$$;

-- ================================================================ 榜单：前 50 名 + 我的名次（一次请求）
-- 返回 {"top": [[昵称, 分数], ...], "me": [名次, 分数, 上榜总人数] 或 null}
-- 名次按 分数高→低、同分先达到的在前；me 名次 ≤ 50 时，top[名次-1] 就是自己
create or replace function public.get_board(p_game text, p_player uuid default null)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with b as (
    select player, nick, (s -> p_game ->> 0)::bigint as sc, (s -> p_game ->> 1)::bigint as t
    from players
    where s ? p_game
  ),
  m as (select sc, t from b where p_player is not null and player = p_player)
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(jsonb_build_array(x.nick, x.sc) order by x.sc desc, x.t)
                     from (select nick, sc, t from b order by sc desc, t limit 50) x), '[]'::jsonb),
    'me',  (select jsonb_build_array(
                     (select count(*) from b where b.sc > m.sc or (b.sc = m.sc and b.t < m.t)) + 1,
                     m.sc,
                     (select count(*) from b))
            from m)
  );
$$;

-- ================================================================ 我的所有分数（本地数据丢了时找回，主键查询，很轻）
-- 返回 {"slime":[分数, 时间], ...} 或 null
create or replace function public.get_me(p_player uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select s from players where player = p_player;
$$;

revoke all on function public.games_limit() from public;
revoke all on function public.country_name(text) from public;
revoke all on function public.request_country() from public;
revoke all on function public.submit_scores(uuid, text, jsonb) from public;
revoke all on function public.get_board(text, uuid) from public;
revoke all on function public.get_me(uuid) from public;
grant execute on function public.submit_scores(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.get_board(text, uuid) to anon, authenticated;
grant execute on function public.get_me(uuid) to anon, authenticated;

-- ================================================================ 旧接口转接（过渡用）
-- 执行完本文件到新前端上线之间，旧网页还在调用这三个函数，这里改成读写 players，分数不会丢。
create or replace function public.submit_score(p_game text, p_player uuid, p_nickname text, p_score bigint)
returns void
language sql
security definer
set search_path = public
as $$
  select public.submit_scores(p_player, p_nickname, jsonb_build_object(p_game, p_score));
$$;

create or replace function public.get_leaderboard(p_game text, p_player uuid default null, p_limit int default 20)
returns table (rank bigint, nickname text, score bigint, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  select row_number() over (order by (s -> p_game ->> 0)::bigint desc, (s -> p_game ->> 1)::bigint),
         nick, (s -> p_game ->> 0)::bigint, (p_player is not null and player = p_player)
  from players
  where s ? p_game
  order by (s -> p_game ->> 0)::bigint desc, (s -> p_game ->> 1)::bigint
  limit least(greatest(p_limit, 1), 50);
$$;

create or replace function public.get_my_rank(p_game text, p_player uuid)
returns table (rank bigint, score bigint, total bigint)
language sql
stable
security definer
set search_path = public
as $$
  select (x -> 'me' ->> 0)::bigint, (x -> 'me' ->> 1)::bigint, (x -> 'me' ->> 2)::bigint
  from (select public.get_board(p_game, p_player) as x) q
  where x -> 'me' is not null and x -> 'me' <> 'null'::jsonb;
$$;

-- ================================================================ 新前端上线后再执行（可选清理）
-- drop function if exists public.submit_score(text, uuid, text, bigint);
-- drop function if exists public.get_leaderboard(text, uuid, int);
-- drop function if exists public.get_my_rank(text, uuid);
-- drop trigger if exists scores_fill_extra on public.scores;
-- drop function if exists public.scores_fill_extra();
-- drop table if exists public.scores;   -- 确认 players 里数据都在之后再删
