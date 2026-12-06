-- Run in a NEW Supabase project. Create exactly two Auth users in Dashboard.
create table public.couple_members(id uuid primary key references auth.users(id), name text not null unique);
alter table public.couple_members enable row level security;
create function public.is_couple() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.couple_members where id=auth.uid()) $$;
create policy members_read on public.couple_members for select to authenticated using(public.is_couple());
create table public.love_letters(id uuid primary key default gen_random_uuid(), sender uuid not null references public.couple_members, recipient uuid not null references public.couple_members, title text not null, question text not null, options text[] not null check(cardinality(options)=4), answer integer not null check(answer between 0 and 3), body text not null, attempts integer not null default 0 check(attempts between 0 and 2), opened boolean not null default false, created_at timestamptz not null default now(), check(sender<>recipient));
alter table public.love_letters enable row level security;
revoke all on public.love_letters from anon,authenticated;
create function public.send_love_letter(p_title text,p_question text,p_options text[],p_answer integer,p_body text) returns uuid language plpgsql security definer set search_path='' as $$ declare target uuid; result uuid; begin
if not public.is_couple() then raise exception 'Unauthorized'; end if;
select id into strict target from public.couple_members where id<>auth.uid();
if length(trim(p_title)) not between 1 and 150 or length(trim(p_question)) not between 1 and 500 or length(trim(p_body)) not between 1 and 20000 or cardinality(p_options)<>4 or p_answer not between 0 and 3 or exists(select 1 from unnest(p_options) x where x is null or length(trim(x)) not between 1 and 300) or (select count(distinct lower(trim(x))) from unnest(p_options) x)<>4 then raise exception 'Invalid letter'; end if;
insert into public.love_letters(sender,recipient,title,question,options,answer,body) values(auth.uid(),target,p_title,p_question,p_options,p_answer,p_body) returning id into result; return result; end $$;
create function public.list_love_letters() returns table(id uuid,sender uuid,recipient uuid,title text,question text,options text[],attempts integer,opened boolean,body text,created_at timestamptz) language sql security definer set search_path='' as $$ select l.id,l.sender,l.recipient,l.title,l.question,l.options,l.attempts,l.opened,case when l.sender=auth.uid() or l.opened then l.body else null end,l.created_at from public.love_letters l where public.is_couple() and auth.uid() in(l.sender,l.recipient) order by l.created_at desc $$;
create function public.try_love_letter(p_id uuid,p_choice integer) returns boolean language plpgsql security definer set search_path='' as $$ declare l public.love_letters%rowtype; begin
if not public.is_couple() or p_choice is null or p_choice not between 0 and 3 then raise exception 'Invalid request'; end if;
select * into l from public.love_letters where id=p_id and recipient=auth.uid() for update;
if not found then raise exception 'Not found'; end if;
if l.opened then return true; end if;
if l.attempts>=2 then raise exception 'No attempts left'; end if;
update public.love_letters set attempts=l.attempts+1,opened=(l.answer=p_choice) where id=p_id; return l.answer=p_choice; end $$;
create table public.couple_posts(id uuid primary key default gen_random_uuid(),author uuid not null default auth.uid() references public.couple_members,kind text not null check(kind in ('note','sticker','photo','wish')),content text not null check(length(content)<=2000),path text,created_at timestamptz not null default now());
alter table public.couple_posts enable row level security;
create policy posts_read on public.couple_posts for select to authenticated using(public.is_couple());
create policy posts_insert on public.couple_posts for insert to authenticated with check(public.is_couple() and author=auth.uid() and ((kind='photo' and path like auth.uid()::text||'/%') or (kind<>'photo' and path is null)));
create policy posts_delete on public.couple_posts for delete to authenticated using(public.is_couple() and author=auth.uid());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('couple-photos','couple-photos',false,5242880,array['image/jpeg','image/png','image/webp','image/gif']);
create policy photo_read on storage.objects for select to authenticated using(bucket_id='couple-photos' and public.is_couple());
create policy photo_insert on storage.objects for insert to authenticated with check(bucket_id='couple-photos' and public.is_couple() and (storage.foldername(name))[1]=auth.uid()::text);
create policy photo_delete on storage.objects for delete to authenticated using(bucket_id='couple-photos' and public.is_couple() and (storage.foldername(name))[1]=auth.uid()::text);
revoke execute on function public.is_couple(),public.send_love_letter(text,text,text[],integer,text),public.list_love_letters(),public.try_love_letter(uuid,integer) from public,anon;
grant execute on function public.is_couple(),public.send_love_letter(text,text,text[],integer,text),public.list_love_letters(),public.try_love_letter(uuid,integer) to authenticated;
-- After creating both users, register their UUIDs via SQL editor:
-- insert into public.couple_members values ('UUID_DUNG','Dũng'),('UUID_THU','Thư');
