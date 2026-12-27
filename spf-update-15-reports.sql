-- SPF update 15: printable accounts reports, with year-at-a-glance figures
-- Members get the church's money in as category totals (no names), money out item by item,
-- and the opening and closing balances. Names only appear for a period the treasurer has
-- released, or when the person asking is staff. Safe to run more than once.

create or replace function acct_report(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  s jsonb; od date; rel date; f date; named boolean;
  ob numeric; oc numeric; pb numeric; pc numeric; cb numeric; cc numeric;
  inc jsonb; outc jsonb; spend jsonb; gifts jsonb; mon jsonb; nfam int; famtot numeric;
begin
  if not (is_member() or is_staff()) then raise exception 'Members only'; end if;
  select data into s from settings where id = 'main'; s := coalesce(s, '{}'::jsonb);
  od  := coalesce(nullif(s->>'openDate','')::date, '1900-01-01');
  rel := coalesce(nullif(s->>'release','')::date, '1900-01-01');
  ob  := coalesce(nullif(s->>'openBank','')::numeric, 0);
  oc  := coalesce(nullif(s->>'openCash','')::numeric, 0);
  f   := greatest(p_from, od);
  named := is_staff() or p_to <= rel;

  -- bank and cash: what changed before the period, and during it
  select
    coalesce(sum(case when kind='move' then case when move_from='bank' then -amt else amt end
                      when via='bank' then case when kind='in' then amt else -amt end else 0 end) filter (where d < f), 0),
    coalesce(sum(case when kind='move' then case when move_from='bank' then amt else -amt end
                      when coalesce(via,'')<>'bank' then case when kind='in' then amt else -amt end else 0 end) filter (where d < f), 0),
    coalesce(sum(case when kind='move' then case when move_from='bank' then -amt else amt end
                      when via='bank' then case when kind='in' then amt else -amt end else 0 end), 0),
    coalesce(sum(case when kind='move' then case when move_from='bank' then amt else -amt end
                      when coalesce(via,'')<>'bank' then case when kind='in' then amt else -amt end else 0 end), 0)
  into pb, pc, cb, cc
  from tx where d >= od and d <= p_to;

  select coalesce(jsonb_agg(jsonb_build_object('cat',cat,'n',n,'total',total) order by total desc), '[]')
    into inc from (select coalesce(nullif(cat,''),'Other') cat, count(*) n, sum(amt) total
                   from tx where kind='in' and d between f and p_to group by 1) x;
  select coalesce(jsonb_agg(jsonb_build_object('cat',cat,'n',n,'total',total) order by total desc), '[]')
    into outc from (select coalesce(nullif(cat,''),'Other') cat, count(*) n, sum(amt) total
                    from tx where kind='out' and d between f and p_to group by 1) x;
  select coalesce(jsonb_agg(jsonb_build_object('d',d,'cat',cat,'note',note,'via',via,'amt',amt) order by d, id), '[]')
    into spend from tx where kind='out' and d between f and p_to;
  -- month by month, and how many families gave (for fair year-on-year comparisons)
  select coalesce(jsonb_agg(jsonb_build_object('m',m,'in',i,'out',o) order by m), '[]')
    into mon from (select to_char(d,'YYYY-MM') m, coalesce(sum(amt) filter (where kind='in'),0) i, coalesce(sum(amt) filter (where kind='out'),0) o
                   from tx where kind in ('in','out') and d between f and p_to group by 1) x;
  select count(distinct fam), coalesce(sum(amt),0) into nfam, famtot
    from tx where kind='in' and fam is not null and d between f and p_to;
  if named then
    select coalesce(jsonb_agg(jsonb_build_object('d',t.d,'who',fm.name,'cat',t.cat,'note',t.note,'via',t.via,'amt',t.amt) order by t.d, t.id), '[]')
      into gifts from tx t left join families fm on fm.id = t.fam where t.kind='in' and t.d between f and p_to;
  end if;

  return jsonb_build_object(
    'from', f, 'to', p_to, 'start', od, 'release', rel, 'named', named,
    'open',  jsonb_build_object('bank', ob+pb, 'cash', oc+pc),
    'close', jsonb_build_object('bank', ob+cb, 'cash', oc+cc),
    'inc', inc, 'outc', outc, 'out', spend, 'gifts', gifts,
    'months', mon, 'families', nfam, 'fam_total', famtot);
end $$;

revoke all on function acct_report(date, date) from public, anon;
grant execute on function acct_report(date, date) to authenticated;

-- check: should say acct_report
select proname from pg_proc where proname = 'acct_report';
