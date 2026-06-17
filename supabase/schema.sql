-- AutoOS - schema inicial para Supabase
-- Rode no SQL Editor do Supabase antes de usar o projeto em produção.

create extension if not exists "uuid-ossp";

create table if not exists public.workshops (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade,
  admin_name text not null,
  cpf text,
  birth_date date,
  phone text not null,
  email text not null,
  name text not null,
  slug text unique not null,
  cnpj text,
  address text not null,
  commercial_phone text,
  whatsapp text,
  instagram text,
  fiscal_settings jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  plan_key text not null check (plan_key in ('mensal','trimestral','semestral','anual')),
  status text not null default 'pending' check (status in ('pending','active','past_due','blocked','cancelled')),
  amount_cents integer not null,
  paid_amount_cents integer,
  payment_method text,
  checkout_url text,
  order_nsu text unique not null,
  transaction_nsu text,
  invoice_slug text,
  receipt_url text,
  paid_at timestamptz,
  expires_at timestamptz,
  grace_expires_at timestamptz,
  grace_days integer default 3,
  webhook_payload jsonb,
  created_at timestamptz default now()
);

create table if not exists public.customers (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  document text,
  address text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.vehicles (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete cascade,
  plate text not null,
  brand text,
  model text not null,
  year text,
  color text,
  current_km integer,
  fuel text,
  chassis text,
  notes text,
  created_at timestamptz default now(),
  unique(workshop_id, plate)
);

create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  name text not null,
  category text,
  default_price_cents integer default 0,
  estimated_minutes integer default 60,
  description text,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.stock_items (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  sku text,
  description text not null,
  ncm text,
  unit text default 'UN',
  quantity numeric default 0,
  min_quantity numeric default 0,
  cost_cents integer default 0,
  sale_price_cents integer default 0,
  supplier_name text,
  created_at timestamptz default now()
);

create table if not exists public.inbound_invoices (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  access_key text unique,
  number text,
  series text,
  issue_date timestamptz,
  supplier_name text,
  supplier_document text,
  total_cents integer default 0,
  xml_storage_path text,
  raw_json jsonb,
  created_at timestamptz default now()
);

create table if not exists public.work_orders (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  customer_id uuid references public.customers(id),
  vehicle_id uuid references public.vehicles(id),
  number text not null,
  status text not null default 'orcamento_solicitado',
  entry_at timestamptz default now(),
  due_at timestamptz,
  current_km integer,
  customer_complaint text,
  diagnosis text,
  observations text,
  labor_total_cents integer default 0,
  parts_total_cents integer default 0,
  discount_cents integer default 0,
  total_cents integer default 0,
  warranty_until date,
  created_at timestamptz default now(),
  unique(workshop_id, number)
);

create table if not exists public.work_order_items (
  id uuid primary key default uuid_generate_v4(),
  work_order_id uuid references public.work_orders(id) on delete cascade,
  stock_item_id uuid references public.stock_items(id),
  kind text not null check (kind in ('service','part')),
  description text not null,
  quantity numeric default 1,
  unit_price_cents integer default 0,
  total_cents integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.fiscal_documents (
  id uuid primary key default uuid_generate_v4(),
  workshop_id uuid references public.workshops(id) on delete cascade,
  work_order_id uuid references public.work_orders(id),
  type text not null check (type in ('nfe','nfse','nfe_nfse')),
  status text not null default 'draft',
  provider text,
  provider_id text,
  number text,
  series text,
  access_key text,
  xml_url text,
  pdf_url text,
  error_message text,
  payload jsonb,
  response jsonb,
  issued_at timestamptz,
  created_at timestamptz default now()
);

alter table public.workshops enable row level security;
alter table public.subscriptions enable row level security;
alter table public.customers enable row level security;
alter table public.vehicles enable row level security;
alter table public.services enable row level security;
alter table public.stock_items enable row level security;
alter table public.inbound_invoices enable row level security;
alter table public.work_orders enable row level security;
alter table public.work_order_items enable row level security;
alter table public.fiscal_documents enable row level security;

-- Policies básicas para usuário autenticado acessar dados próprios.
-- Ajuste para multiusuário/equipe conforme evoluir o produto.
create policy "owner can read workshops" on public.workshops for select using (auth.uid() = owner_id);
create policy "owner can update workshops" on public.workshops for update using (auth.uid() = owner_id);

create policy "owner can read subscriptions" on public.subscriptions for select using (auth.uid() = user_id);

create policy "workshop owner can manage customers" on public.customers for all using (
  exists (select 1 from public.workshops w where w.id = customers.workshop_id and w.owner_id = auth.uid())
);
create policy "workshop owner can manage vehicles" on public.vehicles for all using (
  exists (select 1 from public.workshops w where w.id = vehicles.workshop_id and w.owner_id = auth.uid())
);
create policy "workshop owner can manage services" on public.services for all using (
  exists (select 1 from public.workshops w where w.id = services.workshop_id and w.owner_id = auth.uid())
);
create policy "workshop owner can manage stock" on public.stock_items for all using (
  exists (select 1 from public.workshops w where w.id = stock_items.workshop_id and w.owner_id = auth.uid())
);
create policy "workshop owner can manage inbound invoices" on public.inbound_invoices for all using (
  exists (select 1 from public.workshops w where w.id = inbound_invoices.workshop_id and w.owner_id = auth.uid())
);
create policy "workshop owner can manage work orders" on public.work_orders for all using (
  exists (select 1 from public.workshops w where w.id = work_orders.workshop_id and w.owner_id = auth.uid())
);
create policy "workshop owner can manage fiscal documents" on public.fiscal_documents for all using (
  exists (select 1 from public.workshops w where w.id = fiscal_documents.workshop_id and w.owner_id = auth.uid())
);
