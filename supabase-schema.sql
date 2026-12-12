-- 열·약 수첩 · 가족 동기화 표 (Supabase SQL Editor 에 그대로 붙여 실행)
-- 기록은 (가족 코드, 키) 한 줄씩 저장되고, 더 새로운 ts 가 이깁니다.

create table if not exists public.bcl_sync (
  family text    not null,
  k      text    not null,
  v      jsonb,
  ts     bigint  not null,
  del    boolean not null default false,
  primary key (family, k)
);

-- anon 키로 표를 직접 읽고 쓰지 못하게 막습니다(정책 없음 = 거부).
alter table public.bcl_sync enable row level security;

-- 받기: 마지막으로 받은 시각 이후에 바뀐 줄만
create or replace function public.bcl_pull(p_code text, p_since bigint)
returns table (k text, v jsonb, ts bigint, del boolean)
language sql
security definer
set search_path = public
as $$
  select s.k, s.v, s.ts, s.del
  from public.bcl_sync s
  where s.family = p_code
    and s.ts >= coalesce(p_since, 0)
  order by s.ts asc
  limit 5000;
$$;

-- 보내기: 같은 키는 더 새로운 ts 일 때만 덮어씁니다.
create or replace function public.bcl_push(p_code text, p_rows jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
begin
  if p_code is null or length(p_code) < 6 then
    return;
  end if;
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    if coalesce(r->>'k', '') = '' then
      continue;
    end if;
    insert into public.bcl_sync (family, k, v, ts, del)
    values (
      p_code,
      r->>'k',
      r->'v',
      coalesce((r->>'ts')::bigint, 0),
      coalesce((r->>'del')::boolean, false)
    )
    on conflict (family, k) do update
      set v   = excluded.v,
          ts  = excluded.ts,
          del = excluded.del
      where public.bcl_sync.ts < excluded.ts;
  end loop;
end;
$$;

revoke all on public.bcl_sync from anon, authenticated;
grant execute on function public.bcl_pull(text, bigint) to anon, authenticated;
grant execute on function public.bcl_push(text, jsonb)   to anon, authenticated;
