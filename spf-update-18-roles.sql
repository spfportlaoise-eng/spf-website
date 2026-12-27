-- SPF update 18: roles match "What each role can do"
--   Member:    notices, events, prayer, directory, own family's giving, accounts once released
--   Committee: as members, plus posting notices and events
--   Pastor:    as committee, plus prayer requests sent to Pastor only (and writes the quiz)
--   Secretary: as committee, plus giving people access (and approving working details)
--   Treasurer: everything, including the accounts
-- So the full accounts, receipts, bank checks, questions, the Varghese archive and every family's
-- private details are now the treasurer's only. Safe to run more than once.

-- money: the treasurer sees everything; everyone else their own family plus what's released
drop policy if exists t_read on tx;
create policy t_read on tx for select using (
  coalesce(is_treasurer(),false) or fam = my_family()
  or (is_member() and d <= coalesce((select (data->>'release')::date from settings where id='main'), '1900-01-01')));

-- family details: own family, or the treasurer (dues need them)
drop policy if exists p_read on profiles;        create policy p_read on profiles for select using (coalesce(is_treasurer(),false) or family_id = my_family());
drop policy if exists fp_read on family_private; create policy fp_read on family_private for select using (coalesce(is_treasurer(),false));
-- working-detail requests: own family, or treasurer/secretary who approve them
drop policy if exists pc_read on profile_changes; create policy pc_read on profile_changes for select using (family_id = my_family() or coalesce(is_admin(),false));
-- who can sign in: yourself, or treasurer/secretary on the Access page
drop policy if exists m_self on members; create policy m_self on members for select using (email = lower(auth.jwt() ->> 'email') or coalesce(is_admin(),false));
-- questions to the treasurer
drop policy if exists q_read on questions; create policy q_read on questions for select using (coalesce(is_treasurer(),false) or asked_by = lower(auth.jwt() ->> 'email'));
-- treasurer's books
drop policy if exists ck_read on checks;         create policy ck_read on checks for select using (coalesce(is_treasurer(),false));
drop policy if exists aq_read on acct_questions; create policy aq_read on acct_questions for select using (coalesce(is_treasurer(),false));
drop policy if exists ar_read on acct_archive;   create policy ar_read on acct_archive for select using (coalesce(is_treasurer(),false));
drop policy if exists receipts_read on storage.objects;
create policy receipts_read on storage.objects for select using (bucket_id = 'receipts' and coalesce(is_treasurer(),false));

create or replace function staff_families() returns table(
  id text, name text, type text, active boolean, joined text, left_in text, workers jsonb, special jsonb,
  sort_order int, waive jsonb, notes text)
language sql stable security definer set search_path = public as $$
  select f.id, f.name, f.type, f.active, f.joined, f.left_in, coalesce(f.workers,'[]'::jsonb), f.special, f.sort_order,
         coalesce(p.waive,'{}'::jsonb), p.notes
  from families f left join family_private p on p.family_id = f.id
  where coalesce(is_treasurer(), false)
$$;

-- church reports: names, and unreleased months, for the treasurer only
create or replace function acct_report(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = public as $f$
declare
  s jsonb; od date; rel date; f date; named boolean;
  ob numeric; oc numeric; pb numeric; pc numeric; cb numeric; cc numeric;
  inc jsonb; outc jsonb; spend jsonb; gifts jsonb; mon jsonb; nfam int; famtot numeric;
begin
  if not (is_member() or is_staff()) then raise exception 'Members only'; end if;
  select data into s from settings where id = 'main'; s := coalesce(s, '{}'::jsonb);
  if not coalesce(is_treasurer(),false) and coalesce(s->>'release','') = '' then raise exception 'The treasurer has not released the accounts'; end if;
  od  := coalesce(nullif(s->>'openDate','')::date, '1900-01-01');
  rel := coalesce(nullif(s->>'release','')::date, '1900-01-01');
  ob  := coalesce(nullif(s->>'openBank','')::numeric, 0);
  oc  := coalesce(nullif(s->>'openCash','')::numeric, 0);
  f   := greatest(p_from, od);
  named := coalesce(is_treasurer(),false) or p_to <= rel;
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
  select coalesce(jsonb_agg(jsonb_build_object('m',m,'in',i,'out',o) order by m), '[]')
    into mon from (select to_char(d,'YYYY-MM') m, coalesce(sum(amt) filter (where kind='in'),0) i, coalesce(sum(amt) filter (where kind='out'),0) o
                   from tx where kind in ('in','out') and d between f and p_to group by 1) x;
  select count(distinct fam), coalesce(sum(amt),0) into nfam, famtot
    from tx where kind='in' and fam is not null and coalesce(cat,'')<>'Passed on' and d between f and p_to;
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
end $f$;

-- check: should say 0 (no accounts rule left that lets committee, pastor or secretary in)
select count(*) as left_over from pg_policies
 where tablename in ('tx','checks','acct_questions','acct_archive','family_private','profiles') and qual like '%is_staff%';
