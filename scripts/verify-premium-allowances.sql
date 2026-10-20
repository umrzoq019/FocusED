-- Native PostgreSQL contract checks. Every fixture is transaction-local and the
-- final ROLLBACK removes all data. No original users or administrator settings
-- are updated. Execute only after reviewing/applying premium_memberships.sql.
begin;
create temporary table focused_premium_qa_originals as select id,auth_user_id,email,username,role,admin_permissions,is_premium from public.users;
do $$
declare suffix text:=replace(gen_random_uuid()::text,'-',''); learner text:=gen_random_uuid()::text; other_learner text:=gen_random_uuid()::text; admin_actor text:=gen_random_uuid()::text; receipt uuid; result jsonb; count_before int; failed boolean; code_free text; code_discount text; request_id uuid; course_ids uuid[]; exam_id text; i int; deletion_id uuid:=gen_random_uuid(); closed_at timestamptz:=clock_timestamp();
begin
 if has_function_privilege('anon','public.focused_reserve_assessment(text,text)','execute') or has_function_privilege('authenticated','public.focused_reserve_assessment(text,text)','execute') then raise exception 'Quota RPC is directly callable by browser roles'; end if;
 if has_table_privilege('authenticated','public.premium_memberships','insert') or has_table_privilege('anon','public.tutor_conversations','select') then raise exception 'Private premium tables are exposed'; end if;
 insert into public.users(id,first_name,surname,username,email,role) values
 (learner,'FocusED','Premium QA','qa_pm_'||left(suffix,16),'focused.qa.premium.'||suffix||'@example.com','student'),
 (other_learner,'FocusED','Premium QA','qa_pm2_'||left(suffix,16),'focused.qa.premium2.'||suffix||'@example.com','student'),
 (admin_actor,'FocusED','Premium QA','qa_pm3_'||left(suffix,16),'focused.qa.premium3.'||suffix||'@example.com','admin');
 -- Cancellation releases a reservation; exact successful slots remain charged.
 result:=public.focused_reserve_assessment(learner,'creator'); receipt:=(result->>'receipt')::uuid;
 perform public.focused_finish_assessment(learner,receipt,false);
 for i in 1..5 loop
  result:=public.focused_reserve_assessment(learner,'creator');
  if not (result->>'success')::boolean then raise exception 'Free creator slot % refused',i; end if;
  perform public.focused_finish_assessment(learner,(result->>'receipt')::uuid,true);
 end loop;
 if (public.focused_reserve_assessment(learner,'creator')->>'success')::boolean then raise exception 'Sixth free creator slot allowed'; end if;
 result:=public.focused_reserve_assessment(learner,'checker');
 if not (result->>'success')::boolean then raise exception 'Creator usage leaked into checker allowance'; end if;
 if (public.focused_finish_assessment(other_learner,(result->>'receipt')::uuid,true)->>'success')::boolean then raise exception 'Other account completed a receipt'; end if;
 perform public.focused_finish_assessment(learner,(result->>'receipt')::uuid,true);
 for i in 2..5 loop result:=public.focused_reserve_assessment(learner,'checker');perform public.focused_finish_assessment(learner,(result->>'receipt')::uuid,true);end loop;
 if (public.focused_reserve_assessment(learner,'checker')->>'success')::boolean then raise exception 'Sixth free checker slot allowed'; end if;
 -- A generated paper's initial save reuses its one-time receipt. Replay/copy
 -- cannot evade the exhausted creator quota, even through direct table inserts.
 select id into receipt from public.assessment_usage where user_id=learner and feature='creator' and status='success' limit 1;
 exam_id:='qa-premium-'||gen_random_uuid()::text;
 insert into public.exams(id,user_id,title,questions,metadata) values(exam_id,learner,'FocusED premium transaction QA','[]',jsonb_build_object('quotaReceipt',receipt));
 failed:=false;
 begin insert into public.exams(id,user_id,title,questions,metadata) values('qa-premium-'||gen_random_uuid()::text,learner,'FocusED premium transaction QA copy','[]',jsonb_build_object('quotaReceipt',receipt)); exception when others then failed:=true; end;
 if not failed then raise exception 'Receipt replay bypassed creator allowance'; end if;
 -- Independent real course fixtures verify the cap without touching any course.
 for i in 1..3 loop
  course_ids:=array_append(course_ids,gen_random_uuid());
  insert into public.courses(id,name,code,description,teacher_id) values(course_ids[i],'FocusED Premium QA','QAPM'||left(suffix,10)||i,'Rollback-only QA',admin_actor);
 end loop;
 insert into public.user_courses(user_id,course_id) values(other_learner,course_ids[1]),(other_learner,course_ids[2]);
 failed:=false;begin insert into public.user_courses(user_id,course_id) values(other_learner,course_ids[3]);exception when others then failed:=true;end;
 if not failed then raise exception 'Third free course enrollment allowed';end if;
 -- Free month code is bounded by time, distinct account and total users.
 code_free:='QAPM_'||upper(left(suffix,24));code_discount:='QAPD_'||upper(left(suffix,24));
 insert into public.premium_promo_codes(code,kind,amount,starts_at,ends_at,max_uses,plan_scope) values(code_free,'free_months',1,now()-interval '1 minute',now()+interval '1 hour',1,'both'),(code_discount,'fixed',1000,now()-interval '1 minute',now()+interval '1 hour',1,'monthly');
 result:=public.focused_create_order(other_learner,'monthly',code_free,'Rollback-only fixture',true);
 if result->>'status'<>'approved' or not private.focused_has_premium(other_learner) then raise exception 'Free promotion did not activate Premium';end if;
 insert into public.user_courses(user_id,course_id) values(other_learner,course_ids[3]);
 failed:=false;begin perform public.focused_create_order(learner,'monthly',code_free,'Rollback-only fixture',true);exception when others then failed:=true;end;
 if not failed then raise exception 'Code global use cap bypassed';end if;
 failed:=false;begin perform public.focused_create_order(learner,'monthly',code_discount,'No paid request in Telegram',true);exception when others then failed:=true;end;
 if not failed then raise exception 'Free-only redemption created a paid request';end if;
 result:=public.focused_create_order(learner,'monthly',code_discount,'Rollback-only fixture',false);request_id:=(result->>'id')::uuid;
 failed:=false;begin perform public.focused_decide_order(other_learner,request_id,true,'Invalid nonadmin');exception when others then failed:=true;end;
 if not failed then raise exception 'Nonadmin approved Premium';end if;
 perform public.focused_decide_order(admin_actor,request_id,false,'Rollback-only rejection');
 if exists(select 1 from public.premium_redemptions where code=code_discount and user_id=learner) then raise exception 'Rejected promo reservation was not released';end if;
 if (select used_count from public.premium_promo_codes where code=code_discount)<>0 then raise exception 'Rejected promo count was not released';end if;
 result:=public.focused_create_order(learner,'monthly',code_discount,'Rollback-only fixture',false);request_id:=(result->>'id')::uuid;
 perform public.focused_decide_order(admin_actor,request_id,true,'Verified rollback-only fixture');
 if not private.focused_has_premium(learner) then raise exception 'Approved order did not activate Premium';end if;
 failed:=false;begin perform public.focused_decide_order(admin_actor,request_id,true,'Duplicate');exception when others then failed:=true;end;
 if not failed then raise exception 'Order was approved twice';end if;
 -- A paid membership does not remove the separate finite AI-credit budget.
 insert into public.user_credits(user_id,credits,last_reset_date) values(learner,0,now()) on conflict(user_id) do update set credits=0,last_reset_date=now();
 if (public.consume_ai_credit(learner,1)->>'success')::boolean then raise exception 'Timed Premium bypassed AI-credit budget';end if;
 -- Legacy administrator grants remain active even with an expired timed plan.
 update public.users set is_premium=true where id=other_learner;
 update public.premium_memberships set expires_at=now()-interval '1 day' where user_id=other_learner;
 if not private.focused_has_premium(other_learner) or not (public.consume_ai_credit(other_learner,1)->>'success')::boolean then raise exception 'Legacy Premium grant was lost';end if;
 -- Retain a third legacy enrollment after the timed membership expires.
 update public.users set is_premium=false where id=other_learner;
 if private.focused_has_premium(other_learner) then raise exception 'Expired timed membership remains active';end if;
 if (select count(*) from public.user_courses where user_id=other_learner)<>3 then raise exception 'Existing excess enrollments were removed';end if;
 -- Closure tombstones users instead of deleting them. Check all newly private
 -- rows are erased and only pending (not approved) promo slots are released.
 update public.premium_promo_codes set max_uses=2 where code=code_discount;
 result:=public.focused_create_order(other_learner,'monthly',code_discount,'Rollback-only pending closure fixture',false);request_id:=(result->>'id')::uuid;
 insert into public.tutor_conversations(user_id,title,messages) values(other_learner,'Private QA chat','[{"role":"user","content":"Rollback-only private text"}]');
 perform public.focused_reserve_assessment(other_learner,'checker');
 update public.users set disabled_at=closed_at where id=other_learner;
 insert into public.account_deletion_requests(id,profile_id,auth_user_id,state,disabled_at) values(deletion_id,other_learner,gen_random_uuid(),'auth_removed',closed_at);
 failed:=false;begin perform public.focused_decide_order(admin_actor,request_id,true,'Closed account must not activate');exception when others then failed:=true;end;
 if not failed then raise exception 'Closed account received approved Premium';end if;
 perform public.finish_account_deletion(deletion_id);
 if exists(select 1 from public.tutor_conversations where user_id=other_learner) or exists(select 1 from public.assessment_usage where user_id=other_learner) or exists(select 1 from public.premium_memberships where user_id=other_learner) or exists(select 1 from public.premium_orders where user_id=other_learner) or exists(select 1 from public.premium_redemptions where user_id=other_learner) then raise exception 'Account closure retained private premium data';end if;
 if (select used_count from public.premium_promo_codes where code=code_discount)<>1 or (select used_count from public.premium_promo_codes where code=code_free)<>1 then raise exception 'Closure released an approved promo slot or retained a pending slot';end if;
 if not exists(select 1 from public.users where id=other_learner and first_name='Deleted' and disabled_at=closed_at and not is_premium) then raise exception 'Closed account was not tombstoned';end if;
 if exists(select * from focused_premium_qa_originals except select id,auth_user_id,email,username,role,admin_permissions,is_premium from public.users) then raise exception 'Original identity/access records changed';end if;
 raise notice 'PASS: native premium quotas, cancellation, receipt ownership/replay, two-course cap, expiry/existing enrollments, finite AI credits/legacy grants, promo caps/free-only/rejection, approval authorization, tombstone private-data cleanup and original-user preservation';
end $$;
rollback;
