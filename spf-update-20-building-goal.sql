-- SPF update 20: building fund goal (€500,000) and first milestone, the deposit (€150,000, 30%)
-- Used by the treasurer's presentation. Safe to run more than once; change the numbers here if the goal changes.
update settings
   set data = jsonb_set(coalesce(data,'{}'::jsonb), '{bfGoal}', '{"total":500000,"deposit":150000}'::jsonb)
 where id = 'main';

-- check: should show 500000 and 150000
select data->'bfGoal'->>'total' as goal, data->'bfGoal'->>'deposit' as deposit from settings where id='main';
