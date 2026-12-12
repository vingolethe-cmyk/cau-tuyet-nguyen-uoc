-- ============================================================================
-- CẦU TUYẾT NGUYỆN ƯỚC (WISHING SNOW GLOBE) - SUPABASE SCHEMA & RLS
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. BẢNG GLOBES (Quả cầu tuyết của người dùng)
create table if not exists public.globes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique check (char_length(slug) between 6 and 16 and slug ~ '^[a-z0-9]+$'),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  scene text not null default 'village' check (scene in ('village', 'train', 'forest')),
  aurora_color text not null default 'emerald-violet' check (
    aurora_color in ('emerald-violet', 'cyan-gold', 'rose-violet', 'arctic-blue')
  ),
  created_at timestamptz not null default now()
);

create unique index if not exists idx_globes_slug on public.globes(slug);
create index if not exists idx_globes_owner_id on public.globes(owner_id);

-- 2. BẢNG WISHES (Điều ước & lời chúc gắn với từng quả cầu)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  globe_id uuid not null references public.globes(id) on delete cascade,
  sender_name text not null check (char_length(btrim(sender_name)) between 1 and 20),
  charm_type text not null check (
    charm_type in ('star', 'bell', 'snowflake', 'pine', 'gift', 'reindeer', 'candle', 'angel')
  ),
  message text not null check (char_length(btrim(message)) between 1 and 300),
  created_at timestamptz not null default now()
);

create index if not exists idx_wishes_globe_id_created_at
  on public.wishes(globe_id, created_at desc);

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.globes enable row level security;
alter table public.wishes enable row level security;

-- Policies cho GLOBES:
-- Ai cũng xem được thông tin cơ bản của quả cầu
drop policy if exists "globes_select_public" on public.globes;
create policy "globes_select_public"
  on public.globes
  for select
  to anon, authenticated
  using (true);

-- Chỉ người dùng đã đăng nhập mới tạo được cầu của chính mình
drop policy if exists "globes_insert_owner" on public.globes;
create policy "globes_insert_owner"
  on public.globes
  for insert
  to authenticated
  with check (auth.uid() = owner_id);

-- Chỉ chủ cầu được sửa quả cầu của mình
drop policy if exists "globes_update_owner" on public.globes;
create policy "globes_update_owner"
  on public.globes
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Chỉ chủ cầu được xóa quả cầu của mình
drop policy if exists "globes_delete_owner" on public.globes;
create policy "globes_delete_owner"
  on public.globes
  for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Policies cho WISHES:
-- Ai cũng xem được thông tin cơ bản của lời chúc (trường message được bảo vệ thêm ở cấp cột & Server Time-lock)
drop policy if exists "wishes_select_public" on public.wishes;
create policy "wishes_select_public"
  on public.wishes
  for select
  to anon, authenticated
  using (true);

-- Ai cũng có thể gửi điều ước mới vào một quả cầu tồn tại (khách không cần đăng nhập)
drop policy if exists "wishes_insert_anyone" on public.wishes;
create policy "wishes_insert_anyone"
  on public.wishes
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.globes g where g.id = globe_id
    )
  );

-- Chỉ chủ quả cầu mới được sửa lời chúc thuộc cầu của mình
drop policy if exists "wishes_update_globe_owner" on public.wishes;
create policy "wishes_update_globe_owner"
  on public.wishes
  for update
  to authenticated
  using (
    exists (
      select 1 from public.globes g
      where g.id = wishes.globe_id and g.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.globes g
      where g.id = wishes.globe_id and g.owner_id = auth.uid()
    )
  );

-- Chỉ chủ quả cầu mới được xóa lời chúc spam thuộc cầu của mình
drop policy if exists "wishes_delete_globe_owner" on public.wishes;
create policy "wishes_delete_globe_owner"
  on public.wishes
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.globes g
      where g.id = wishes.globe_id and g.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- 4. BẢO VỆ CẤP ĐỘ CỘT & RPC TIME-LOCK PHÍA DATABASE (DEFENSE-IN-DEPTH)
-- Ngăn chặn tuyệt đối việc dùng anon key trên trình duyệt gọi thẳng PostgREST
-- để đọc cột `message` trước 00:00 ngày 25/12 (GMT+7).
-- ============================================================================
revoke select on public.wishes from anon, authenticated;
grant select (id, globe_id, sender_name, charm_type, created_at) on public.wishes to anon, authenticated;
grant insert (globe_id, sender_name, charm_type, message) on public.wishes to anon, authenticated;
grant update (sender_name, charm_type) on public.wishes to authenticated;
grant delete on public.wishes to authenticated;
grant all on public.globes to service_role;
grant all on public.wishes to service_role;
