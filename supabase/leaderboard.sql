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
--   * ranks 表：榜单索引（每个玩家每个游戏一行，只有分数和时间），由 submit_scores 同步维护。
--     get_board 走索引只读前 50 行、按名次范围计数，不再扫全部玩家（第 3 版，2026-11-29）
--
-- 旧版 scores 表如果还在，会自动搬进 players。
-- 2026-11-29 已执行 cleanup_v1.sql：旧表和旧接口都已删除。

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
  ('slime',       6,    100000000),
  ('football-bounce', null, 5000000),
  ('greedy-dragon',   null, 5000000),
  ('sichuan-mahjong', null, 100000000),
  ('texas-holdem',    null, 1000000000),
  -- 2026-12-06：iframe 游戏也上榜
  ('angry-pig',   null, 5000000),
  ('big-fish',    null, 100000000),
  ('plane-war',   null, 10000000),
  ('port-strike', null, 1000000),
  ('moto-brawl',  null, 1000000),
  ('pitch-duel',  0.05, 1000000),     -- 累计胜场：一场 150 秒
  ('city-lord',   0.05, 1000),        -- 已平定关卡数
  ('dino-island', null, 100000000),   -- 2026-12-09：恐龙岛最高分
  ('star-ember',  null, 1000),        -- 2026-12-16：星烬裂空最远波次
  ('dawnstar',    null, 2000)         -- 2026-12-16：晨星纪元最高战力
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

-- ================================================================ 榜单索引（第 3 版）
-- players.s 是 jsonb，没法按某个游戏的分数建普通索引，以前 get_board 每次都要扫全部玩家再排序。
-- 这里把分数拆成一行一个 (玩家, 游戏)，配一个 (game, score desc, t) 索引：
--   前 50 名 = 索引顺序读 50 行；我的名次 = 索引范围计数（只读索引，不回表）
-- 以 players.s 为准，ranks 只是它的副本；对不上时重跑本文件即可从 players 重建。
create table if not exists public.ranks (
  player  uuid   not null references public.players (player) on delete cascade,
  game    text   not null references public.games (slug) on delete cascade,
  score   bigint not null,
  t       bigint not null,               -- 达到这个分数的时间（秒），同分先达到的排前面
  primary key (player, game)
);
create index if not exists ranks_board on public.ranks (game, score desc, t);

alter table public.ranks enable row level security;
revoke all on public.ranks from anon, authenticated;

-- 从 players.s 补齐 / 校正（可重复执行）
insert into public.ranks (player, game, score, t)
select p.player, e.key, (e.value ->> 0)::bigint, coalesce((e.value ->> 1)::bigint, 0)
from public.players p
cross join lateral jsonb_each(p.s) e
where exists (select 1 from public.games g where g.slug = e.key)
  and jsonb_typeof(e.value) = 'array' and (e.value ->> 0) ~ '^[0-9]+$'
on conflict (player, game) do update set score = excluded.score, t = excluded.t
  where (ranks.score, ranks.t) is distinct from (excluded.score, excluded.t);

-- ================================================================ 安全加固（2026-12-16）
-- 昵称清洗：去掉控制字符、零宽字符和文字方向控制符（RLO 之类能把昵称显示成倒着的、伪装成别人），
-- 再去掉首尾空白、截到 12 个字；清完是空的就叫“匿名玩家”
create or replace function public.clean_nick(p text)
returns text
language sql
immutable
as $$
  select coalesce(nullif(left(btrim(regexp_replace(coalesce(p, ''),
    '[\x01-\x1F\x7F\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g')), 12), ''), '匿名玩家');
$$;

-- 全站总量上限：玩家 ID 是浏览器自己生成的，换个 ID 就能绕过“每个玩家”的限制。
-- 这里不看 IP（隐私政策承诺不记录 IP），只限制全站每小时一共能新建多少行，刷子再怎么换 ID，
-- 数据库也只能按这个速度增长。正常流量远到不了；超过时本小时内新的写入会被安静地跳过。
-- 只存（类别, 小时, 次数），不含任何玩家信息
create table if not exists public.write_budget (
  kind    text        not null,
  bucket  timestamptz not null,
  n       integer     not null default 0,
  primary key (kind, bucket)
);
alter table public.write_budget enable row level security;
revoke all on public.write_budget from anon, authenticated;

-- 记一次，返回本小时还在不在上限内
create or replace function public.budget_ok(p_kind text, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  cnt integer;
begin
  insert into write_budget (kind, bucket, n) values (p_kind, date_trunc('hour', now()), 1)
  on conflict (kind, bucket) do update set n = write_budget.n + 1
  returning n into cnt;
  if random() < 0.01 then delete from write_budget where bucket < now() - interval '1 day'; end if;
  return cnt <= p_limit;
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
  ch      text[] := '{}';                        -- 这次涨了分的游戏
begin
  if p_player is null or jsonb_typeof(p_scores) is distinct from 'object' then
    raise exception 'bad request';
  end if;
  if (select count(*) from jsonb_object_keys(p_scores)) > 50 then
    raise exception 'too many games';
  end if;

  p_nick := clean_nick(p_nick);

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
    ch := ch || k;
    changed := true;
  end loop;

  if is_new then
    -- 全站每小时最多新建 2000 个玩家（防刷子换 ID 无限建行）
    if changed and not budget_ok('new-player', 2000) then changed := false; end if;
    if changed then  -- 没分数的玩家不建行
      insert into players (player, nick, s, region) values (p_player, p_nick, cur, request_country())
      on conflict (player) do nothing;
      -- 极少见：同一玩家的两个请求同时建行，别人先建了 → 这次的分数没写进 players，也别写 ranks
      if not found then changed := false; end if;
    end if;
  elsif changed then
    update players set s = cur, nick = p_nick, updated_at = now() where player = p_player;
  else
    -- 分数没涨，只在昵称变了时更新
    update players set nick = p_nick where player = p_player and nick is distinct from p_nick;
  end if;

  -- 同步榜单索引（players 那一行已经存在，外键没问题）
  if changed then
    insert into ranks (player, game, score, t)
    select p_player, e.key, (e.value ->> 0)::bigint, (e.value ->> 1)::bigint
    from jsonb_each(cur) e
    where e.key = any (ch)
    on conflict (player, game) do update set score = excluded.score, t = excluded.t;
  end if;
end;
$$;

-- ================================================================ 榜单：前 50 名 + 我的名次（一次请求）
-- 返回 {"top": [[昵称, 分数], ...], "me": [名次, 分数, 上榜总人数] 或 null}
-- 名次按 分数高→低、同分先达到的在前；me 名次 ≤ 50 时，top[名次-1] 就是自己
-- 第 3 版：全部走 ranks_board 索引。开销 ≈ 50 行 + 我前面的人数（只读索引）+ 总人数计数（只读索引）
create or replace function public.get_board(p_game text, p_player uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  top    jsonb;
  total  bigint;
  my_sc  bigint;
  my_t   bigint;
  my_rk  bigint;
begin
  -- 昵称输出时再清洗一遍：加固之前存进来的旧昵称也不会带控制符
  select coalesce(jsonb_agg(jsonb_build_array(clean_nick(p.nick), x.score) order by x.score desc, x.t), '[]'::jsonb)
  into top
  from (select player, score, t from ranks where game = p_game order by score desc, t limit 50) x
  join players p on p.player = x.player;

  if p_player is not null then
    select score, t into my_sc, my_t from ranks where player = p_player and game = p_game;
    if found then
      -- 拆成两个范围计数，各自都能直接走索引
      my_rk := (select count(*) from ranks where game = p_game and score > my_sc)
             + (select count(*) from ranks where game = p_game and score = my_sc and t < my_t)
             + 1;
      total := (select count(*) from ranks where game = p_game);
    end if;
  end if;

  return jsonb_build_object(
    'top', top,
    'me',  case when my_rk is null then null else jsonb_build_array(my_rk, my_sc, total) end
  );
end;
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

-- Supabase 默认把新函数的执行权限直接授给 anon / authenticated，只 revoke from public 收不回来：
-- 内部函数要对这两个角色也显式收回，浏览器只能调用下面 grant 的三个
revoke all on function public.games_limit() from public, anon, authenticated;
revoke all on function public.country_name(text) from public, anon, authenticated;
revoke all on function public.request_country() from public, anon, authenticated;
revoke all on function public.clean_nick(text) from public, anon, authenticated;
revoke all on function public.budget_ok(text, integer) from public, anon, authenticated;
revoke all on function public.submit_scores(uuid, text, jsonb) from public;
revoke all on function public.get_board(text, uuid) from public;
revoke all on function public.get_me(uuid) from public;
grant execute on function public.submit_scores(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.get_board(text, uuid) to anon, authenticated;
grant execute on function public.get_me(uuid) to anon, authenticated;
