-- SPF update 17: 2026 cash spending item by item (from the 2026 annual accounts workbook),
-- and Santosh's €100 for Sis Lily Viju marked as "Passed on" (seen in his own record, not counted as his giving).
-- Monthly cash totals and the cash balance stay exactly the same. Safe to run more than once.

do $$
declare lumps numeric; items numeric;
begin
  select coalesce(sum(amt),0) into lumps from tx where kind='out' and cat='Cash expenses (not itemised)' and d between '2026-01-01' and '2026-12-31';
  if lumps = 0 then
    raise notice 'Already itemised, nothing to do';
  elsif lumps <> 4650.48 then
    raise exception 'The 2026 cash lumps add up to % instead of 4650.48, so something has changed. Nothing was done; ask Claude to check.', lumps;
  else
    delete from tx where kind='out' and cat='Cash expenses (not itemised)' and d between '2026-01-01' and '2026-12-31';
    insert into tx (id, d, kind, amt, cat, via, note) values
    -- January
    ('c26-001','2026-01-28','out',20.00,'Events & farewells','cash','Salad (Bro Jerin)'),
    ('c26-002','2026-01-28','out',78.63,'Sunday School & VBS','cash','Gifts for the little children in Sunday School'),
    ('c26-003','2026-01-28','out',38.51,'Guest ministers & pastors','cash','Gift for guest speaker Bro Jeff (Bro Dixon gave another €100 in cash, €138.51 in all)'),
    ('c26-004','2026-01-28','out',14.85,'Events & farewells','cash','Gift for Sis Tirzah'),
    ('c26-005','2026-01-28','out',115.00,'Events & farewells','cash','Food (Pastor and Santhosh)'),
    ('c26-006','2026-01-28','out',231.00,'Events & farewells','cash','Trophies and guest speaker (Bro Dixon)'),
    ('c26-007','2026-01-28','out',23.86,'Sunday School & VBS','cash','Gifts for Sunday School guest children (Deepu''s and Sherin''s)'),
    -- February
    ('c26-008','2026-02-28','out',32.00,'Supplies & consumables','cash','Filter bags, kitchen towel, spoons, bowls, paper cups (€72, less €40 Amazon refund for a light bulb) (Bro Sam)'),
    ('c26-009','2026-02-28','out',30.00,'Equipment & maintenance','cash','Morphy Richards kettle (Bro Sam)'),
    -- April
    ('c26-010','2026-04-28','out',19.00,'Equipment & maintenance','cash','Radiator switch (Bro Sam)'),
    ('c26-011','2026-04-28','out',200.00,'Guest ministers & pastors','cash','Ps P T Thomas (Joshua''s father), Sunday ministry'),
    -- May
    ('c26-012','2026-05-18','out',30.00,'Equipment & maintenance','cash','Mic repair (J P Electronic)'),
    ('c26-013','2026-05-18','out',350.00,'Contributions to other bodies','cash','Support for Sis Lily Viju, from the church'),
    ('c26-014','2026-05-18','out',100.00,'Contributions to other bodies','cash','Support for Sis Lily Viju, passed on from Bro Santhosh'),
    ('c26-015','2026-05-18','out',150.00,'Guest ministers & pastors','cash','Pastor (Jincy and Sam''s father)'),
    -- June
    ('c26-016','2026-06-28','out',51.00,'Equipment & maintenance','cash','Paint (Bro Sony Joseph)'),
    ('c26-017','2026-06-28','out',42.00,'Equipment & maintenance','cash','Painting accessories (Pastor, €42.60, €42 paid)'),
    ('c26-018','2026-06-28','out',51.79,'Supplies & consumables','cash','Paper cups and soup bowls (Amazon)'),
    ('c26-019','2026-06-28','out',12.00,'Supplies & consumables','cash','Water bottles and tissue roll (Bro Sony Joseph)'),
    ('c26-020','2026-06-28','out',250.00,'Guest ministers & pastors','cash','Pastor Raju Daniel'),
    -- July
    ('c26-021','2026-07-28','out',55.14,'Supplies & consumables','cash','Grape wine, Naturitas (Febin, PayPal)'),
    ('c26-022','2026-07-28','out',150.00,'Guest ministers & pastors','cash','Pastor Jose Seehathod (given by Pastor Sebastian)'),
    ('c26-023','2026-07-28','out',41.09,'Supplies & consumables','cash','Paper cups and bowls (Febin, Amazon)'),
    -- August
    ('c26-024','2026-08-28','out',100.00,'Guest ministers & pastors','cash','Pastor Thomas John (Shiju)'),
    ('c26-025','2026-08-28','out',200.00,'Guest ministers & pastors','cash','Bro Sibey Mathew (family conference)'),
    ('c26-026','2026-08-28','out',167.91,'Events & farewells','cash','Family conference food and supplies (€206.41, less €38.50 Pastor donated)'),
    ('c26-027','2026-08-28','out',68.50,'Events & farewells','cash','Plaque for Aunty (Bro Sam)'),
    ('c26-028','2026-08-28','out',24.94,'Supplies & consumables','cash','Paper cups and plates, Eurasia (Febin)'),
    ('c26-029','2026-08-28','out',320.00,'Insurance','cash','Public liability insurance, Campion (Febin, 28 Aug)'),
    -- September
    ('c26-030','2026-09-06','out',150.00,'Guest ministers & pastors','cash','Ps Mathew'),
    ('c26-031','2026-09-13','out',100.00,'Guest ministers & pastors','cash','Ps James (Joel''s father)'),
    ('c26-032','2026-09-27','out',100.00,'Guest ministers & pastors','cash','Bro Jobin'),
    ('c26-033','2026-09-28','out',23.00,'Equipment & maintenance','cash','Waste collection (Bro Santosh)'),
    ('c26-034','2026-09-28','out',247.72,'Website','cash','Website renewal (Bro Santosh)'),
    ('c26-035','2026-09-28','out',47.77,'Supplies & consumables','cash','Flask (Bro Santosh)'),
    -- October
    ('c26-036','2026-10-04','out',100.00,'Guest ministers & pastors','cash','Ps Joseph Philip'),
    ('c26-037','2026-10-04','out',11.97,'Supplies & consumables','cash','Glasses, Mr Price (Bro Febin)'),
    ('c26-038','2026-10-04','out',11.50,'Sunday School & VBS','cash','Sunday School food (Bro Jerin)'),
    ('c26-039','2026-10-11','out',100.00,'Guest ministers & pastors','cash','Ps Nick'),
    ('c26-040','2026-10-11','out',33.20,'Guest ministers & pastors','cash','Lunch for Ps Nick (Wandering Elk)'),
    ('c26-041','2026-10-28','out',500.00,'Contributions to other bodies','cash','UPF contribution'),
    ('c26-042','2026-10-28','out',200.00,'Guest ministers & pastors','cash','Ps Joseph (Jincy''s father)'),
    -- November
    ('c26-043','2026-11-08','out',20.45,'Supplies & consumables','cash','Bowls and water, Mr Price (Bro Febin)'),
    ('c26-044','2026-11-28','out',25.66,'Supplies & consumables','cash','Plates and cups (Bro Sam)'),
    ('c26-045','2026-11-28','out',11.99,'Supplies & consumables','cash','Cups from Ingredients (Bro Sam)')
    on conflict (id) do nothing;
    select coalesce(sum(amt),0) into items from tx where id like 'c26-%';
    if items <> 4650.48 then raise exception 'Items add up to % instead of 4650.48; nothing was saved.', items; end if;
  end if;
end $$;

-- Santosh's €100 for Sis Lily: his own record shows it, but it isn't counted as his giving
update tx set cat='Passed on', note='For Sis Lily Viju, passed on by the church in cash (May)'
 where kind='in' and amt=100 and cat in ('Donation','Passed on') and d between '2026-05-01' and '2026-05-31'
   and fam in (select id from families where name ilike '%santosh%') and note ilike '%lily%';

-- reports: "Passed on" money doesn't count toward a family's giving
create or replace function acct_report(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = public as $f$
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

-- check: should show 45 items, 4650.48, and Santosh's entry as Passed on
select count(*) as items, sum(amt) as total from tx where id like 'c26-%';
select cat, amt from tx where cat='Passed on';
