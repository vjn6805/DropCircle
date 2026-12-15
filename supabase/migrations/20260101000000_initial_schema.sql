-- DropCircle — initial schema.
-- Principles: room codes never authorize access on their own. Every read/write
-- is gated by an authenticated user (host account or anonymous guest session)
-- plus a room_participants row. Invitation secrets are stored only as hashes.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user (host accounts and guests alike).
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Guest',
  is_guest boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- subscriptions: one row per user. Free is a row too, so entitlements are
-- decided server-side from this table, never from the client.
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'host')),
  status text not null default 'free'
    check (status in ('free', 'trialing', 'active', 'past_due', 'cancelled', 'expired')),
  provider text not null default 'manual',
  provider_customer_id text,
  provider_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- rooms
-- ---------------------------------------------------------------------------
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null check (char_length(name) between 1 and 80),
  description text check (char_length(description) <= 500),
  host_user_id uuid not null references auth.users (id) on delete restrict,
  plan_snapshot text not null default 'free'
    check (plan_snapshot in ('free', 'pro', 'host')),
  max_participants int not null check (max_participants between 2 and 100),
  max_storage_bytes bigint not null check (max_storage_bytes > 0),
  max_file_bytes bigint not null check (max_file_bytes > 0),
  password_hash text,
  accent text not null default 'lime',
  status text not null default 'active'
    check (status in ('active', 'expired', 'deleting', 'deleted')),
  expires_at timestamptz not null,
  cleanup_started_at timestamptz,
  cleanup_completed_at timestamptz,
  cleanup_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at > created_at)
);

create index if not exists rooms_host_idx on public.rooms (host_user_id);
create index if not exists rooms_status_expiry_idx on public.rooms (status, expires_at);

-- ---------------------------------------------------------------------------
-- room_invites: the QR/link credential. Only the SHA-256 hash of the secret
-- is stored. Revocation is a state change, not a delete, so joins can say
-- "revoked" instead of "not found".
-- ---------------------------------------------------------------------------
create table if not exists public.room_invites (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  secret_hash text not null,
  label text,
  revoked_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (room_id, secret_hash)
);

create index if not exists room_invites_room_idx on public.room_invites (room_id);
create index if not exists room_invites_hash_idx on public.room_invites (secret_hash);

-- ---------------------------------------------------------------------------
-- room_participants
-- ---------------------------------------------------------------------------
create table if not exists public.room_participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) >= 1),
  role text not null default 'guest' check (role in ('host', 'guest')),
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  left_at timestamptz,
  unique (room_id, user_id)
);

create index if not exists room_participants_room_idx
  on public.room_participants (room_id, joined_at);
create index if not exists room_participants_user_idx
  on public.room_participants (user_id);

-- ---------------------------------------------------------------------------
-- room_items: files, links and notes share one timeline.
-- ---------------------------------------------------------------------------
create table if not exists public.room_items (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  kind text not null check (kind in ('file', 'link', 'note')),
  author_user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  title text not null check (char_length(title) between 1 and 500),
  body text check (char_length(body) <= 5000),
  url text check (char_length(url) <= 2048),
  storage_path text,
  mime_type text,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists room_items_room_idx on public.room_items (room_id, created_at desc);

-- ---------------------------------------------------------------------------
-- room_messages
-- ---------------------------------------------------------------------------
create table if not exists public.room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  author_user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists room_messages_room_idx
  on public.room_messages (room_id, created_at desc);

-- ---------------------------------------------------------------------------
-- polls / poll_options / poll_votes
-- ---------------------------------------------------------------------------
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  author_user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  question text not null check (char_length(question) between 1 and 240),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 120),
  position int not null default 0
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  option_id uuid not null references public.poll_options (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (poll_id, user_id)
);

create index if not exists polls_room_idx on public.polls (room_id, created_at desc);
create index if not exists poll_options_poll_idx on public.poll_options (poll_id, position);
create index if not exists poll_votes_poll_idx on public.poll_votes (poll_id, option_id);

-- ---------------------------------------------------------------------------
-- usage_records: storage accounting. Written by server code, read by host.
-- ---------------------------------------------------------------------------
create table if not exists public.usage_records (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  bytes bigint not null default 0,
  kind text not null default 'upload',
  created_at timestamptz not null default now()
);

create index if not exists usage_room_idx on public.usage_records (room_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Helper functions used by RLS policies.
-- ---------------------------------------------------------------------------

-- A user may see a room only while they hold a participant row in it.
create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.room_participants rp
    where rp.room_id = p_room_id
      and rp.user_id = auth.uid()
      and rp.left_at is null
  );
$$;

create or replace function public.room_status(p_room_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select status from public.rooms where id = p_room_id;
$$;

create or replace function public.room_expires_at(p_room_id uuid)
returns timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select expires_at from public.rooms where id = p_room_id;
$$;

create or replace function public.is_room_host(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.rooms r
    where r.id = p_room_id and r.host_user_id = auth.uid()
  );
$$;

create or replace function public.room_is_active(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.rooms r
    where r.id = p_room_id
      and r.status = 'active'
      and r.expires_at > now()
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, is_guest)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'Guest'),
    coalesce(new.is_anonymous, true)
  )
  on conflict (id) do nothing;
  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'free', 'free')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security. Default deny, then narrow grants.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.rooms enable row level security;
alter table public.room_invites enable row level security;
alter table public.room_participants enable row level security;
alter table public.room_items enable row level security;
alter table public.room_messages enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.usage_records enable row level security;

-- profiles: you read/update only yourself.
create policy "profiles self read" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles self update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- subscriptions: you read only yourself; writes happen in Edge Functions
-- with the secret key (which bypasses RLS) after payment verification.
create policy "subscriptions self read" on public.subscriptions
  for select using (auth.uid() = user_id);

-- rooms: a member can read their room; the host can read/update their room.
-- Creation goes through the room-ops Edge Function so invitation secrets,
-- participant counts and expiry are validated server-side.
create policy "rooms member read" on public.rooms
  for select using (
    public.is_room_member(id) or host_user_id = auth.uid()
  );
create policy "rooms host update" on public.rooms
  for update using (host_user_id = auth.uid())
  with check (host_user_id = auth.uid());

-- invites: only the host can read their room's invite metadata. The secret
-- hash is never selected by the client (see Edge Function join flow).
create policy "invites host read" on public.room_invites
  for select using (
    exists (
      select 1 from public.rooms r
      where r.id = room_invites.room_id and r.host_user_id = auth.uid()
    )
  );

-- participants: members can see who is in the room.
create policy "participants member read" on public.room_participants
  for select using (public.is_room_member(room_id));

-- items + messages: members read; authors and hosts write while room active.
create policy "items member read" on public.room_items
  for select using (public.is_room_member(room_id));
create policy "items author insert" on public.room_items
  for insert with check (
    author_user_id = auth.uid()
    and public.is_room_member(room_id)
    and public.room_is_active(room_id)
  );
create policy "items author or host delete" on public.room_items
  for delete using (
    (author_user_id = auth.uid() or public.is_room_host(room_id))
  );

create policy "messages member read" on public.room_messages
  for select using (public.is_room_member(room_id));
create policy "messages author insert" on public.room_messages
  for insert with check (
    author_user_id = auth.uid()
    and public.is_room_member(room_id)
    and public.room_is_active(room_id)
  );
create policy "messages author or host delete" on public.room_messages
  for delete using (
    (author_user_id = auth.uid() or public.is_room_host(room_id))
  );

-- polls: members read; members create while active; votes one per user.
create policy "polls member read" on public.polls
  for select using (public.is_room_member(room_id));
create policy "polls member insert" on public.polls
  for insert with check (
    author_user_id = auth.uid()
    and public.is_room_member(room_id)
    and public.room_is_active(room_id)
  );
create policy "polls host update" on public.polls
  for update using (public.is_room_host(room_id))
  with check (public.is_room_host(room_id));

create policy "poll options member read" on public.poll_options
  for select using (public.is_room_member(room_id));
create policy "poll options member insert" on public.poll_options
  for insert with check (
    public.is_room_member(room_id)
    and public.room_is_active(room_id)
  );

create policy "poll votes member read" on public.poll_votes
  for select using (public.is_room_member(room_id));
create policy "poll votes self insert" on public.poll_votes
  for insert with check (
    user_id = auth.uid()
    and public.is_room_member(room_id)
    and public.room_is_active(room_id)
  );
create policy "poll votes self update" on public.poll_votes
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- usage: members of the room can read their room's usage (for quota display).
create policy "usage member read" on public.usage_records
  for select using (public.is_room_member(room_id));

-- ---------------------------------------------------------------------------
-- Private storage bucket.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('room-files', 'room-files', false)
on conflict (id) do nothing;

-- Objects live at roomId/userId/random.ext. Policies key off the first folder.
create policy "storage member read" on storage.objects
  for select using (
    bucket_id = 'room-files'
    and (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and public.is_room_member(((storage.foldername(name))[1])::uuid)
    )
  );
create policy "storage member upload" on storage.objects
  for insert with check (
    bucket_id = 'room-files'
    and (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and public.is_room_member(((storage.foldername(name))[1])::uuid)
      and public.room_is_active(((storage.foldername(name))[1])::uuid)
    )
  );
create policy "storage author or host delete" on storage.objects
  for delete using (
    bucket_id = 'room-files'
    and (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and (
        public.is_room_host(((storage.foldername(name))[1])::uuid)
        or (storage.foldername(name))[2] = auth.uid()::text
      )
    )
  );

-- ---------------------------------------------------------------------------
-- Realtime: tables are in the publication; channel access is enforced by
-- RLS on postgres_changes, and Broadcast/Presence are private channels the
-- client only subscribes to as an authenticated room member.
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table
  public.room_items,
  public.room_messages,
  public.polls,
  public.poll_options,
  public.poll_votes,
  public.room_participants,
  public.rooms;
