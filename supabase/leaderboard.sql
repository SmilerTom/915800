-- 915800 游乐场 · 排行榜
-- 在 Supabase 后台 SQL Editor 里整段执行即可（可重复执行）。
--
-- 设计：
--   * scores 表开启 RLS 且不写任何策略 → 浏览器端（anon key）不能直接读写表
--   * 只能通过下面 3 个函数读写：提交分数 / 看榜单 / 查自己的名次
--   * 函数里做基本防刷：分数只增不减、累计类分数限制增长速度、上限检查
--   * 玩家 ID 是浏览器本地随机生成的 UUID，榜单接口不返回它

create table if not exists public.scores (
  game        text        not null check (game in ('jelly-match', 'bubble-wrap', 'wooden-fish', 'slime')),
  player      uuid        not null,
  nickname    text        not null check (char_length(nickname) between 1 and 12),
  score       bigint      not null check (score >= 0 and score <= 100000000),
  updated_at  timestamptz not null default now(),
  primary key (game, player)
);
create index if not exists scores_board_idx on public.scores (game, score desc, updated_at);

alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

-- ---------------------------------------------------------------- 提交分数
create or replace function public.submit_score(p_game text, p_player uuid, p_nickname text, p_score bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  -- 累计类游戏每秒最多涨多少（防脚本刷分）；消消乐是单局最高分，不限速
  rate numeric := case p_game
    when 'wooden-fish' then 20
    when 'bubble-wrap' then 30
    when 'slime' then 6
    else null
  end;
  prev record;
  allowed bigint;
begin
  if p_game not in ('jelly-match', 'bubble-wrap', 'wooden-fish', 'slime') then
    raise exception 'unknown game';
  end if;
  if p_score is null or p_score < 0 then
    raise exception 'bad score';
  end if;
  if p_game = 'jelly-match' and p_score > 5000000 then
    raise exception 'score too high';
  end if;

  p_nickname := left(btrim(coalesce(p_nickname, '')), 12);
  if p_nickname = '' then
    p_nickname := '匿名玩家';
  end if;

  select score, updated_at into prev from scores where game = p_game and player = p_player;

  if not found then
    -- 第一次上榜：累计类分数先封顶，之后再按速度慢慢追上
    if rate is not null then
      p_score := least(p_score, 2000);
    end if;
    insert into scores (game, player, nickname, score) values (p_game, p_player, p_nickname, least(p_score, 100000000));
    return;
  end if;

  if p_score <= prev.score then
    -- 分数没涨，只更新昵称
    update scores set nickname = p_nickname
      where game = p_game and player = p_player and nickname is distinct from p_nickname;
    return;
  end if;

  if rate is not null then
    allowed := prev.score + floor(greatest(extract(epoch from now() - prev.updated_at), 1) * rate)::bigint + 50;
    p_score := least(p_score, allowed);
  end if;

  update scores
    set score = least(p_score, 100000000), nickname = p_nickname, updated_at = now()
    where game = p_game and player = p_player;
end;
$$;

-- ---------------------------------------------------------------- 榜单前 N 名
create or replace function public.get_leaderboard(p_game text, p_player uuid default null, p_limit int default 20)
returns table (rank bigint, nickname text, score bigint, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  select rank() over (order by s.score desc, s.updated_at asc) as rank,
         s.nickname,
         s.score,
         (p_player is not null and s.player = p_player) as is_me
  from scores s
  where s.game = p_game
  order by s.score desc, s.updated_at asc
  limit least(greatest(p_limit, 1), 50);
$$;

-- ---------------------------------------------------------------- 我的名次
create or replace function public.get_my_rank(p_game text, p_player uuid)
returns table (rank bigint, score bigint, total bigint)
language sql
stable
security definer
set search_path = public
as $$
  select (select count(*) from scores o
            where o.game = s.game
              and (o.score > s.score or (o.score = s.score and o.updated_at < s.updated_at))) + 1,
         s.score,
         (select count(*) from scores t where t.game = s.game)
  from scores s
  where s.game = p_game and s.player = p_player;
$$;

revoke all on function public.submit_score(text, uuid, text, bigint) from public;
revoke all on function public.get_leaderboard(text, uuid, int) from public;
revoke all on function public.get_my_rank(text, uuid) from public;
grant execute on function public.submit_score(text, uuid, text, bigint) to anon, authenticated;
grant execute on function public.get_leaderboard(text, uuid, int) to anon, authenticated;
grant execute on function public.get_my_rank(text, uuid) to anon, authenticated;

-- ================================================================
-- 2026-11-29 新增：地区（国家）+ 东八区更新时间
--   region         来自 Supabase/Cloudflare 的 cf-ipcountry 请求头，只到国家，如「中国」
--   updated_at_cn  东八区时间文字，如「2026.10.12 18:20」，由触发器自动维护
-- 可重复执行。
-- ================================================================
alter table public.scores add column if not exists region text;
alter table public.scores add column if not exists updated_at_cn text;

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

-- 每次插入/更新，自动写东八区时间文字，并记录地区
create or replace function public.scores_fill_extra()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at_cn := to_char(new.updated_at at time zone 'Asia/Shanghai', 'YYYY.MM.DD HH24:MI');
  new.region := coalesce(public.request_country(), new.region);
  return new;
end;
$$;

drop trigger if exists scores_fill_extra on public.scores;
create trigger scores_fill_extra
  before insert or update on public.scores
  for each row execute function public.scores_fill_extra();

-- 已有数据补上东八区时间
update public.scores
  set updated_at_cn = to_char(updated_at at time zone 'Asia/Shanghai', 'YYYY.MM.DD HH24:MI')
  where updated_at_cn is null;

revoke all on function public.country_name(text) from public;
revoke all on function public.request_country() from public;
revoke all on function public.scores_fill_extra() from public;
