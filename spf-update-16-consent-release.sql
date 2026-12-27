-- SPF update 16: under-16s can't give directory consent; accounts closed to members while the release is withdrawn
-- Safe to run more than once.

create or replace function save_my_profile(info jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare fam text := my_family(); me text := lower(auth.jwt() ->> 'email'); minor boolean; oldc jsonb; old jsonb; ppl jsonb := '[]'::jsonb; x jsonb; o jsonb; keep jsonb; oldw jsonb; neww jsonb; pid text;
begin
  if fam is null then raise exception 'Your email is not linked to a family yet'; end if;
  select coalesce(people,'[]'::jsonb) into old from profiles where family_id = fam;
  old := coalesce(old,'[]'::jsonb);
  for x in select * from jsonb_array_elements(coalesce(info->'people','[]'::jsonb)) loop
    if coalesce(trim(x->>'name'),'') = '' then continue; end if;
    o := null;
    select e into o from jsonb_array_elements(old) e where e->>'pid' = x->>'pid' limit 1;
    keep := coalesce(o, jsonb_build_object('pid', substr(md5(random()::text),1,7), 'working', false));
    pid := keep->>'pid';
    -- someone under 16 can't change their own date of birth (so they can't get round the consent rule)
    if o is not null and lower(coalesce(o->>'email','')) = me and o->>'dob' ~ '^\d{4}-\d{2}-\d{2}$'
       and (o->>'dob')::date > current_date - interval '16 years' then
      x := x || jsonb_build_object('dob', o->>'dob');
    end if;
    keep := keep || jsonb_build_object(
      'name', left(trim(x->>'name'),80), 'role', left(coalesce(x->>'role',''),30),
      'dob', case when x->>'dob' ~ '^\d{4}-\d{2}-\d{2}$' then x->>'dob' else '' end,
      'phone', left(coalesce(x->>'phone',''),25), 'email', lower(left(coalesce(x->>'email',''),120)),
      'lives', left(coalesce(x->>'lives','Ireland'),40), 'gender', left(coalesce(x->>'gender',''),10));
    ppl := ppl || jsonb_build_array(keep);
    -- working details are only requested here, never applied directly
    if x ? 'working' then
      oldw := jsonb_build_object('working', coalesce((keep->>'working')::boolean,false), 'wsince', coalesce(keep->>'wsince',''), 'wuntil', coalesce(keep->>'wuntil',''));
      neww := jsonb_build_object('working', coalesce((x->>'working')::boolean,false),
        'wsince', case when x->>'wsince' ~ '^\d{4}-\d{2}$' then x->>'wsince' else '' end,
        'wuntil', case when x->>'wuntil' ~ '^\d{4}-\d{2}$' then x->>'wuntil' else '' end);
      if neww <> oldw then
        update profile_changes set status='withdrawn', decided_at=now(), decided_by='replaced by a newer request'
          where family_id=fam and person_pid=pid and status='pending' and new_value <> neww;
        if not exists (select 1 from profile_changes where family_id=fam and person_pid=pid and status='pending') then
          insert into profile_changes(family_id, person_pid, person_name, old_value, new_value, requested_by)
          values (fam, pid, keep->>'name', oldw, neww, lower(auth.jwt() ->> 'email'));
        end if;
      else
        update profile_changes set status='withdrawn', decided_at=now(), decided_by='changed back by family'
          where family_id=fam and person_pid=pid and status='pending';
      end if;
    end if;
  end loop;
  -- under 16s can update details but can't give or withdraw consent: the family's existing choice stays
  select exists (select 1 from jsonb_array_elements(old || ppl) e
                 where lower(coalesce(e->>'email','')) = me and e->>'dob' ~ '^\d{4}-\d{2}-\d{2}$'
                   and (e->>'dob')::date > current_date - interval '16 years') into minor;
  select consent into oldc from profiles where family_id = fam;
  insert into profiles (family_id, contact, phone, email, eircode, address, anniv, consent, people)
  values (fam, left(info->>'contact',80), left(info->>'phone',25), lower(left(info->>'email',120)), upper(left(info->>'eircode',10)),
          left(info->>'address',200), nullif(info->>'anniv','')::date,
          case when minor then coalesce(oldc, jsonb_build_object('given', false))
               else jsonb_build_object('given', coalesce((info->>'consent')::boolean,false), 'at', now(), 'by', me) end, ppl)
  on conflict (family_id) do update set contact=excluded.contact, phone=excluded.phone, email=excluded.email, eircode=excluded.eircode,
    address=excluded.address, anniv=excluded.anniv, consent=excluded.consent, people=excluded.people;
end $$;

create or replace function acct_report(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  s jsonb; od date; rel date; f date; named boolean;
  ob numeric; oc numeric; pb numeric; pc numeric; cb numeric; cc numeric;
  inc jsonb; outc jsonb; spend jsonb; gifts jsonb; mon jsonb; nfam int; famtot numeric;
begin
  if not (is_member() or is_staff()) then raise exception 'Members only'; end if;
  select data into s from settings where id = 'main'; s := coalesce(s, '{}'::jsonb);
  if not is_staff() and coalesce(s->>'release','') = '' then raise exception 'The treasurer has not released the accounts'; end if;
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

-- check: both should be true
select prosrc like '%minor%' as consent_rule from pg_proc where proname='save_my_profile';
select prosrc like '%not released%' as release_rule from pg_proc where proname='acct_report';
