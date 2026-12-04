create temp table res(n serial, what text, ok boolean, detail text);
grant all on res to public; grant usage on sequence res_n_seq to public;
do $$
declare a uuid; b uuid; c uuid; r text; n int; j jsonb; i int; ok boolean;
  procedure_dummy int;
begin
  insert into auth.users (email, raw_user_meta_data) values ('a@x', '{"username":"alice","display_name":"Alice"}') returning id into a;
  insert into auth.users (email, raw_user_meta_data) values ('b@x', '{"username":"bob","display_name":"Bob"}') returning id into b;
  insert into auth.users (email, raw_user_meta_data) values ('c@x', '{"username":"carol","display_name":"Carol"}') returning id into c;
  -- helper: run a statement as a user, return 'ok' or the error text
  create or replace function pg_temp.as_user(u uuid, stmt text) returns text language plpgsql as $f$
  declare out text; begin
    perform set_config('request.jwt.claim.sub', u::text, false); execute 'set role authenticated';
    begin execute stmt; out := 'ok'; exception when others then out := sqlerrm; end;
    execute 'reset role'; return out; end $f$;
  create or replace function pg_temp.val(u uuid, q text) returns text language plpgsql as $f$
  declare out text; begin
    perform set_config('request.jwt.claim.sub', u::text, false); execute 'set role authenticated';
    begin execute q into out; exception when others then out := 'ERR ' || sqlerrm; end;
    execute 'reset role'; return out; end $f$;
  grant execute on function pg_temp.as_user(uuid,text), pg_temp.val(uuid,text) to public;

  -- friends
  insert into res(what, ok, detail) select 'a requests b -> pending', pg_temp.val(a, format('select public.friend_request(%L)', b)) = 'pending', '';
  insert into res(what, ok, detail) select 'duplicate request refused', pg_temp.val(a, format('select public.friend_request(%L)', b)) like '%already sent%', pg_temp.val(a, format('select public.friend_request(%L)', b));
  insert into res(what, ok, detail) select 'cannot add yourself', pg_temp.val(a, format('select public.friend_request(%L)', a)) like '%yourself%', '';
  insert into res(what, ok, detail) select 'b sees 1 request and 1 alert', pg_temp.val(b, 'select public.unread_counts()::text') like '%"requests": 1%' and pg_temp.val(b, 'select public.unread_counts()::text') like '%"alerts": 1%', pg_temp.val(b, 'select public.unread_counts()::text');
  insert into res(what, ok, detail) select 'a cannot accept own request', pg_temp.val(a, format('select public.friend_respond(%L, true)', b)) like '%no such request%', '';
  insert into res(what, ok, detail) select 'b incoming list has alice', pg_temp.val(b, $q$select string_agg(username, ',') from public.people('incoming')$q$) = 'alice', '';
  insert into res(what, ok, detail) select 'a outgoing list has bob', pg_temp.val(a, $q$select string_agg(username, ',') from public.people('outgoing')$q$) = 'bob', '';
  insert into res(what, ok, detail) select 'b accepts', pg_temp.as_user(b, format('select public.friend_respond(%L, true)', a)) = 'ok', '';
  insert into res(what, ok, detail) select 'both are friends', pg_temp.val(a, $q$select string_agg(username, ',') from public.people('friends')$q$) = 'bob' and pg_temp.val(b, $q$select string_agg(username, ',') from public.people('friends')$q$) = 'alice', '';
  insert into res(what, ok, detail) select 'a got an accept alert', pg_temp.val(a, $q$select string_agg(kind, ',') from public.alerts()$q$) = 'friend_accept', '';
  insert into res(what, ok, detail) select 'already friends refused', pg_temp.val(a, format('select public.friend_request(%L)', b)) like '%already friends%', '';
  -- crossing requests become friends
  insert into res(what, ok, detail) select 'c requests a, a requests c -> friends', pg_temp.val(c, format('select public.friend_request(%L)', a)) = 'pending' and pg_temp.val(a, format('select public.friend_request(%L)', c)) = 'friends', '';
  perform pg_temp.as_user(a, format('select public.friend_remove(%L)', c));
  insert into res(what, ok, detail) select 'remove friend works', pg_temp.val(c, $q$select count(*)::text from public.people('friends')$q$) = '0', '';
  -- direct table writes are refused
  insert into res(what, ok, detail) select 'direct insert into friendships refused', pg_temp.as_user(a, format('insert into public.friendships(user_a,user_b,requester,status) values (%L,%L,%L,%L)', least(a,c), greatest(a,c), a, 'accepted')) like '%permission denied%', '';
  insert into res(what, ok, detail) select 'direct insert into messages refused', pg_temp.as_user(a, format('insert into public.messages(sender,recipient,body) values (%L,%L,%L)', a, b, 'hi')) like '%permission denied%', '';
  insert into res(what, ok, detail) select 'direct insert into notifications refused', pg_temp.as_user(a, format('insert into public.notifications(user_id,kind,from_user) values (%L,%L,%L)', b, 'follow', a)) like '%permission denied%', '';
  insert into res(what, ok, detail) select 'presence table not readable directly', pg_temp.as_user(a, 'select * from public.presence') like '%permission denied%', '';
  insert into res(what, ok, detail) select 'reports table not readable', pg_temp.as_user(a, 'select * from public.reports') like '%permission denied%', '';
  -- messages
  insert into res(what, ok, detail) select 'a messages b', pg_temp.val(a, format('select public.send_message(%L, %L)', b, '  hello bob  ')) ~ '^[0-9]+$', '';
  insert into res(what, ok, detail) select 'empty message refused', pg_temp.val(a, format('select public.send_message(%L, %L)', b, '   ')) like '%1 to 1000%', '';
  insert into res(what, ok, detail) select 'too long refused', pg_temp.val(a, format('select public.send_message(%L, %L)', b, repeat('x', 1001))) like '%1 to 1000%', '';
  insert into res(what, ok, detail) select 'message body is trimmed', pg_temp.val(b, format('select body from public.chat_messages(%L, 0)', a)) = 'hello bob', '';
  insert into res(what, ok, detail) select 'b has 1 unread message', pg_temp.val(b, 'select public.unread_counts()::text') like '%"messages": 1%', '';
  insert into res(what, ok, detail) select 'conversation list shows unread', pg_temp.val(b, 'select unread::text from public.conversations()') = '1', '';
  insert into res(what, ok, detail) select 'a third player sees nothing', pg_temp.val(c, format('select count(*)::text from public.chat_messages(%L, 0)', a)) = '0' and pg_temp.val(c, 'select count(*)::text from public.messages') = '0', '';
  insert into res(what, ok, detail) select 'mark read clears unread', pg_temp.val(b, format('select public.mark_read(%L)', a)) = '1' and pg_temp.val(b, 'select public.unread_counts()::text') like '%"messages": 0%', '';
  insert into res(what, ok, detail) select 'sender sees read time', pg_temp.val(a, format('select (read_at is not null)::text from public.chat_messages(%L, 0)', b)) = 'true', '';
  insert into res(what, ok, detail) select 'cannot change a sent message', pg_temp.as_user(a, 'update public.messages set body = ''x''') like '%permission denied%', '';
  -- who can message
  update public.profiles set who_can_message = 'friends' where id = b;
  insert into res(what, ok, detail) select 'friends-only: stranger refused', pg_temp.val(c, format('select public.send_message(%L, %L)', b, 'hey')) like '%not accepting%', '';
  insert into res(what, ok, detail) select 'friends-only: friend allowed', pg_temp.val(a, format('select public.send_message(%L, %L)', b, 'still me')) ~ '^[0-9]+$', '';
  update public.profiles set who_can_message = 'nobody' where id = b;
  insert into res(what, ok, detail) select 'nobody: friend refused', pg_temp.val(a, format('select public.send_message(%L, %L)', b, 'again')) like '%not accepting%', '';
  insert into res(what, ok, detail) select 'player can set own message privacy', pg_temp.as_user(b, format('update public.profiles set who_can_message = %L where id = %L', 'everyone', b)) = 'ok', '';
  insert into res(what, ok, detail) select 'player cannot change anyone elses privacy', (select (pg_temp.as_user(c, format('update public.profiles set who_can_message = %L where id = %L', 'nobody', b)) = 'ok') and (select who_can_message from public.profiles where id = b) = 'nobody') = false, '';
  -- rate limit
  r := ''; n := 0;
  for i in 1..25 loop r := pg_temp.val(c, format('select public.send_message(%L, %L)', b, 'spam ' || i)); n := i; exit when r like '%slow down%'; end loop;
  insert into res(what, ok, detail) select 'rate limit stops message flooding', r like '%slow down%' and n between 15 and 22, 'stopped at ' || n;
  -- follow
  insert into res(what, ok, detail) select 'a follows c', pg_temp.as_user(a, format('select public.follow(%L)', c)) = 'ok', '';
  perform pg_temp.as_user(a, format('select public.follow(%L)', c));
  insert into res(what, ok, detail) select 'one follow alert only', pg_temp.val(c, $q$select count(*)::text from public.alerts() where kind = 'follow'$q$) = '1', '';
  j := pg_temp.val(c, format('select public.profile_card(%L)::text', a))::jsonb;
  insert into res(what, ok, detail) select 'c sees a follows them, not followed back', (j->>'follows_me') = 'true' and (j->>'i_follow') = 'false', j::text;
  j := pg_temp.val(b, format('select public.profile_card(%L)::text', c))::jsonb;
  insert into res(what, ok, detail) select 'follower count is right', (j->>'followers') = '1' and (j->>'following') = '0', j::text;
  perform pg_temp.as_user(a, format('select public.unfollow(%L)', c));
  insert into res(what, ok, detail) select 'unfollow works', pg_temp.val(c, $q$select count(*)::text from public.people('followers')$q$) = '0', '';
  -- search
  insert into res(what, ok, detail) select 'search by username prefix', pg_temp.val(a, $q$select string_agg(username, ',') from public.search_players('bo')$q$) = 'bob', '';
  insert into res(what, ok, detail) select 'search by display name', pg_temp.val(a, $q$select string_agg(username, ',') from public.search_players('arol')$q$) = 'carol', '';
  insert into res(what, ok, detail) select 'search by player ID', pg_temp.val(a, format('select username from public.search_players(%L)', (select player_id from public.profiles where id = b))) = 'bob', '';
  insert into res(what, ok, detail) select 'wildcards do not list everyone', pg_temp.val(a, $q$select count(*)::text from public.search_players('%%')$q$) = '0' and pg_temp.val(a, $q$select count(*)::text from public.search_players('__')$q$) = '0', '';
  insert into res(what, ok, detail) select 'search never returns yourself', pg_temp.val(a, $q$select count(*)::text from public.search_players('alice')$q$) = '0', '';
  insert into res(what, ok, detail) select 'one letter finds nothing', pg_temp.val(a, $q$select count(*)::text from public.search_players('b')$q$) = '0', '';
  -- presence and privacy of activity
  perform pg_temp.as_user(b, $q$select public.heartbeat('Playing Pool')$q$);
  insert into res(what, ok, detail) select 'online with activity shown', (pg_temp.val(a, format('select public.profile_card(%L)::text', b))::jsonb->>'online') = 'true' and (pg_temp.val(a, format('select public.profile_card(%L)::text', b))::jsonb->>'activity') = 'Playing Pool', '';
  update public.profiles set show_activity = false where id = b;
  insert into res(what, ok, detail) select 'activity hidden when player turns it off', (pg_temp.val(a, format('select public.profile_card(%L)::text', b))::jsonb->>'online') = 'true' and (pg_temp.val(a, format('select public.profile_card(%L)::text', b))::jsonb->>'activity') is null, '';
  update public.presence set last_seen = now() - interval '5 minutes' where user_id = b;
  insert into res(what, ok, detail) select 'offline after 90 seconds of silence', (pg_temp.val(a, format('select public.profile_card(%L)::text', b))::jsonb->>'online') = 'false', '';
  r := pg_temp.as_user(b, format('select public.heartbeat(%L)', repeat('z', 90)));
  insert into res(what, ok, detail) select 'long activity text is cut to 40', r = 'ok' and (select char_length(activity) from public.presence where user_id = b) = 40, '';
  -- report
  r := pg_temp.as_user(a, format('select public.report_user(%L, %L)', c, 'spamming invites'));
  insert into res(what, ok, detail) select 'report accepted', r = 'ok' and (select count(*) from public.reports) = 1, r;
  insert into res(what, ok, detail) select 'report without a reason refused', pg_temp.as_user(a, format('select public.report_user(%L, %L)', c, ' ')) like '%say what happened%', '';
  -- block
  perform pg_temp.as_user(a, format('select public.block_user(%L)', b));
  insert into res(what, ok, detail) select 'block ends the friendship', pg_temp.val(b, $q$select count(*)::text from public.people('friends')$q$) = '0', '';
  insert into res(what, ok, detail) select 'blocked player cannot message', pg_temp.val(b, format('select public.send_message(%L, %L)', a, 'hello?')) like '%not available%', '';
  insert into res(what, ok, detail) select 'blocker cannot message either', pg_temp.val(a, format('select public.send_message(%L, %L)', b, 'hello?')) like '%not available%', '';
  insert into res(what, ok, detail) select 'blocked player cannot request or follow', pg_temp.val(b, format('select public.friend_request(%L)', a)) like '%not available%' and pg_temp.as_user(b, format('select public.follow(%L)', a)) like '%not available%', '';
  insert into res(what, ok, detail) select 'blocked player cannot open the profile', pg_temp.val(b, format('select public.profile_card(%L)', a)) like '%not found%', '';
  insert into res(what, ok, detail) select 'blocked player is hidden from search', pg_temp.val(b, $q$select count(*)::text from public.search_players('alice')$q$) = '0' and pg_temp.val(a, $q$select count(*)::text from public.search_players('bob')$q$) = '0', '';
  insert into res(what, ok, detail) select 'old chat is hidden from the conversation list', pg_temp.val(a, 'select count(*)::text from public.conversations()') = '0', '';
  insert into res(what, ok, detail) select 'blocked list shows bob', pg_temp.val(a, $q$select string_agg(username, ',') from public.people('blocked')$q$) = 'bob', '';
  perform pg_temp.as_user(a, format('select public.unblock_user(%L)', b));
  insert into res(what, ok, detail) select 'unblock lets them find each other again', pg_temp.val(a, $q$select count(*)::text from public.search_players('bob')$q$) = '1', '';
  -- signed out
  insert into res(what, ok, detail) select 'signed-out callers are refused', (select count(*) from (values (pg_temp.as_user(null, 'select public.friend_request(gen_random_uuid())'))) v(x) where x like '%permission denied%' or x like '%not signed in%') = 1, '';
  -- deleting an account removes its social data
  delete from auth.users where id = b;
  insert into res(what, ok, detail) select 'deleting an account removes its messages and friendships', (select count(*) from public.messages where b in (sender, recipient)) = 0 and (select count(*) from public.friendships where b in (user_a, user_b)) = 0, '';
end $$;
select case when ok then 'PASS' else 'FAIL' end || ' | ' || what || case when ok then '' else ' | ' || detail end from res order by n;
