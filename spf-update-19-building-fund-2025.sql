-- SPF update 19: 2025 building fund total from the 2025 contributions ledger (CBF column)
-- The members area only has entries from September 2025, and many of those were family lumps,
-- so the year's building fund figure is recorded here for reports and the presentation.
-- Safe to run more than once.
update settings
   set data = jsonb_set(coalesce(data,'{}'::jsonb), '{bfYears}',
              coalesce(data->'bfYears','{}'::jsonb) || '{"2025":{"amt":12900,"fams":14,"note":"From the 2025 contributions ledger (CBF): Jan to Aug 7,950 and Sep to Dec 4,950"}}'::jsonb)
 where id = 'main';

-- check: should show 12900
select data->'bfYears'->'2025'->>'amt' as building_fund_2025 from settings where id='main';
