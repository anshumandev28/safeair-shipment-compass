
-- ===== ENUMS =====
create type public.app_role as enum ('super_admin','administrator','operations_manager','booking_executive','warehouse','dispatch_manager','finance','sales','support','customer');
create type public.shipment_status as enum ('booked','cargo_accepted','screened','manifested','handed_over','in_transit','arrived','customs_cleared','out_for_delivery','delivered','invoiced','closed','on_hold','cancelled');
create type public.quote_status as enum ('requested','draft','pending_approval','approved','sent','accepted','rejected','expired','converted');
create type public.invoice_status as enum ('draft','issued','partially_paid','paid','overdue','void');
create type public.ticket_status as enum ('open','in_progress','waiting_customer','resolved','closed');
create type public.priority_level as enum ('low','medium','high','urgent');

-- ===== CORE IDENTITY =====
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  gstin text,
  industry text,
  email text,
  phone text,
  address text,
  city text,
  country text default 'India',
  credit_days int not null default 30 check (credit_days >= 0),
  status text not null default 'active' check (status in ('active','inactive','prospect')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.organizations (name);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  department_id uuid references public.departments(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.profiles (organization_id);
create index on public.profiles (department_id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
create index on public.user_roles (user_id);

create table public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role public.app_role not null,
  module text not null,
  can_read boolean not null default true,
  can_write boolean not null default false,
  unique (role, module)
);

-- ===== HELPER FUNCTIONS =====
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.has_any_role(_user_id uuid, _roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and (role = any(_roles) or role in ('super_admin','administrator')))
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role <> 'customer')
$$;

create or replace function public.user_org(_user_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.profiles where id = _user_id
$$;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.has_any_role(uuid, public.app_role[]) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
revoke execute on function public.user_org(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.has_any_role(uuid, public.app_role[]) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;
grant execute on function public.user_org(uuid) to authenticated, service_role;

-- Signup: profile + role. First ever user becomes super_admin; everyone else is a customer until staff change it.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.email);
  if not exists (select 1 from public.user_roles where role = 'super_admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'super_admin');
  else
    insert into public.user_roles (user_id, role) values (new.id, 'customer');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ===== CRM =====
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  designation text,
  email text,
  phone text,
  is_primary boolean not null default false,
  portal_authorized boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.contacts (organization_id);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact_name text,
  email text,
  phone text,
  source text,
  stage text not null default 'new' check (stage in ('new','contacted','qualified','proposal','won','lost')),
  owner_id uuid references public.profiles(id) on delete set null,
  next_follow_up date,
  notes text,
  organization_id uuid references public.organizations(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.leads (stage);
create index on public.leads (owner_id);
create index on public.leads (organization_id);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  kind text not null default 'note' check (kind in ('call','email','meeting','note','follow_up')),
  summary text not null,
  due_at timestamptz,
  done boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.activities (lead_id);
create index on public.activities (organization_id);
create index on public.activities (created_by);

-- ===== MASTER DATA =====
create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'agent' check (kind in ('airline','agent','transporter','customs_broker','warehouse','other')),
  code text,
  contact_name text,
  email text,
  phone text,
  city text,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.vendors (kind);

create table public.service_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  mode text not null default 'air' check (mode in ('air','rail','road','hand_carry','sea','multimodal')),
  description text,
  active boolean not null default true
);

create table public.rate_cards (
  id uuid primary key default gen_random_uuid(),
  service_type_id uuid references public.service_types(id) on delete set null,
  origin text not null,
  destination text not null,
  min_weight_kg numeric(10,2) not null default 0,
  rate_per_kg numeric(12,2) not null check (rate_per_kg >= 0),
  min_charge numeric(12,2) not null default 0,
  fuel_surcharge_pct numeric(5,2) not null default 0,
  valid_from date not null default current_date,
  valid_to date,
  vendor_id uuid references public.vendors(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.rate_cards (service_type_id);
create index on public.rate_cards (vendor_id);
create index on public.rate_cards (origin, destination);

create table public.tax_settings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rate_pct numeric(5,2) not null check (rate_pct >= 0 and rate_pct <= 100),
  is_default boolean not null default false,
  notes text,
  active boolean not null default true
);

create table public.company_settings (
  id int primary key default 1 check (id = 1),
  company_name text not null default 'Safe Air Cargo India Pvt Ltd',
  tagline text,
  email text,
  phone text,
  address text,
  gstin text,
  invoice_prefix text not null default 'SAC-INV',
  shipment_prefix text not null default 'SAC',
  updated_at timestamptz not null default now()
);

-- ===== QUOTES =====
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_no text not null unique default ('Q-' || to_char(now(),'YYMMDD') || '-' || upper(substr(md5(random()::text),1,5))),
  version int not null default 1,
  parent_quote_id uuid references public.quotes(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  requester_name text,
  requester_email text,
  requester_phone text,
  requester_company text,
  service_type_id uuid references public.service_types(id) on delete set null,
  origin text not null,
  destination text not null,
  pieces int not null default 1 check (pieces > 0),
  weight_kg numeric(10,2) not null default 0 check (weight_kg >= 0),
  volume_cbm numeric(10,3) not null default 0 check (volume_cbm >= 0),
  commodity text,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  tax_pct numeric(5,2) not null default 0,
  status public.quote_status not null default 'draft',
  valid_until date,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.quotes (organization_id);
create index on public.quotes (status);
create index on public.quotes (lead_id);
create index on public.quotes (parent_quote_id);
create index on public.quotes (service_type_id);
create index on public.quotes (approved_by);
create index on public.quotes (created_by);

-- ===== SHIPMENTS =====
create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('SAC' || to_char(now(),'YYMM') || upper(substr(md5(random()::text),1,6))),
  organization_id uuid references public.organizations(id) on delete restrict,
  quote_id uuid references public.quotes(id) on delete set null,
  service_type_id uuid references public.service_types(id) on delete set null,
  shipper_name text,
  shipper_address text,
  consignee_name text,
  consignee_address text,
  origin text not null,
  destination text not null,
  pieces int not null default 1 check (pieces > 0),
  weight_kg numeric(10,2) not null default 0 check (weight_kg >= 0),
  volume_cbm numeric(10,3) not null default 0 check (volume_cbm >= 0),
  chargeable_weight_kg numeric(10,2) generated always as (greatest(weight_kg, volume_cbm * 167)) stored,
  commodity text,
  declared_value numeric(14,2),
  status public.shipment_status not null default 'booked',
  awb_no text,
  mawb_no text,
  hawb_no text,
  airline_id uuid references public.vendors(id) on delete set null,
  flight_no text,
  pickup_date date,
  etd timestamptz,
  eta timestamptz,
  delivered_at timestamptz,
  revenue numeric(12,2) not null default 0,
  cost numeric(12,2) not null default 0,
  handling_notes text,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.shipments (organization_id);
create index on public.shipments (status);
create index on public.shipments (created_at);
create index on public.shipments (quote_id);
create index on public.shipments (service_type_id);
create index on public.shipments (airline_id);
create index on public.shipments (assigned_to);
create index on public.shipments (created_by);

create table public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status public.shipment_status,
  title text not null,
  location text,
  note text,
  customer_visible boolean not null default true,
  occurred_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null
);
create index on public.shipment_events (shipment_id, occurred_at);
create index on public.shipment_events (created_by);

create table public.cargo_checks (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null unique references public.shipments(id) on delete cascade,
  pieces_received int,
  weight_verified_kg numeric(10,2),
  packaging_ok boolean not null default false,
  labels_ok boolean not null default false,
  documents_ok boolean not null default false,
  dg_declared boolean not null default false,
  screening_done boolean not null default false,
  screening_ref text,
  accepted_at timestamptz,
  accepted_by uuid references public.profiles(id) on delete set null,
  remarks text
);
create index on public.cargo_checks (accepted_by);

create table public.shipment_exceptions (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  kind text not null default 'delay' check (kind in ('delay','damage','shortage','documentation','customs','offload','other')),
  severity public.priority_level not null default 'medium',
  description text not null,
  resolved boolean not null default false,
  resolved_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.shipment_exceptions (shipment_id);
create index on public.shipment_exceptions (resolved);
create index on public.shipment_exceptions (created_by);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  doc_type text not null default 'other' check (doc_type in ('awb','hawb','mawb','invoice','packing_list','pod','customs','other')),
  file_name text not null,
  storage_path text not null unique,
  customer_visible boolean not null default false,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.documents (shipment_id);
create index on public.documents (uploaded_by);

-- ===== MANIFEST =====
create table public.manifests (
  id uuid primary key default gen_random_uuid(),
  manifest_no text not null unique default ('MF-' || to_char(now(),'YYMMDD') || '-' || upper(substr(md5(random()::text),1,4))),
  airline_id uuid references public.vendors(id) on delete set null,
  flight_no text,
  origin text not null,
  destination text not null,
  departure_at timestamptz,
  status text not null default 'open' check (status in ('open','closed','handed_over')),
  handed_over_at timestamptz,
  handed_over_to text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.manifests (airline_id);
create index on public.manifests (created_by);

create table public.manifest_items (
  manifest_id uuid not null references public.manifests(id) on delete cascade,
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  primary key (manifest_id, shipment_id)
);
create index on public.manifest_items (shipment_id);

-- ===== WAREHOUSE =====
create table public.warehouse_locations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  zone text,
  capacity_kg numeric(10,2),
  description text
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  location_id uuid references public.warehouse_locations(id) on delete set null,
  movement text not null check (movement in ('receipt','transfer','dispatch')),
  pieces int not null default 1 check (pieces > 0),
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.inventory_movements (shipment_id);
create index on public.inventory_movements (location_id);
create index on public.inventory_movements (created_by);

-- ===== FLEET =====
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  reg_no text not null unique,
  kind text,
  capacity_kg numeric(10,2),
  status text not null default 'available' check (status in ('available','on_trip','maintenance','inactive')),
  is_demo boolean not null default false
);

create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  license_no text,
  active boolean not null default true,
  is_demo boolean not null default false
);

create table public.delivery_tasks (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  kind text not null default 'delivery' check (kind in ('pickup','delivery')),
  vehicle_id uuid references public.vehicles(id) on delete set null,
  driver_id uuid references public.drivers(id) on delete set null,
  scheduled_at timestamptz,
  address text,
  status text not null default 'scheduled' check (status in ('scheduled','in_progress','completed','failed','cancelled')),
  pod_receiver text,
  pod_signed_at timestamptz,
  pod_notes text,
  created_at timestamptz not null default now()
);
create index on public.delivery_tasks (shipment_id);
create index on public.delivery_tasks (vehicle_id);
create index on public.delivery_tasks (driver_id);
create index on public.delivery_tasks (status);

-- ===== FINANCE =====
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique default ('INV-' || to_char(now(),'YYMM') || '-' || upper(substr(md5(random()::text),1,5))),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  shipment_id uuid references public.shipments(id) on delete set null,
  issue_date date not null default current_date,
  due_date date not null default (current_date + 30),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  tax_setting_id uuid references public.tax_settings(id) on delete set null,
  tax_pct numeric(5,2) not null default 0,
  tax_amount numeric(12,2) generated always as (round(subtotal * tax_pct / 100, 2)) stored,
  total numeric(12,2) generated always as (round(subtotal + subtotal * tax_pct / 100, 2)) stored,
  amount_paid numeric(12,2) not null default 0,
  status public.invoice_status not null default 'draft',
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.invoices (organization_id);
create index on public.invoices (shipment_id);
create index on public.invoices (status);
create index on public.invoices (due_date);
create index on public.invoices (tax_setting_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  paid_on date not null default current_date,
  method text not null default 'bank_transfer',
  reference text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.payments (invoice_id);
create index on public.payments (created_by);

create table public.vendor_bills (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete restrict,
  shipment_id uuid references public.shipments(id) on delete set null,
  bill_no text not null,
  bill_date date not null default current_date,
  due_date date,
  amount numeric(12,2) not null check (amount >= 0),
  paid boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.vendor_bills (vendor_id);
create index on public.vendor_bills (shipment_id);

-- ===== SUPPORT =====
create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_no text not null unique default ('TK-' || upper(substr(md5(random()::text),1,6))),
  organization_id uuid references public.organizations(id) on delete cascade,
  shipment_id uuid references public.shipments(id) on delete set null,
  kind text not null default 'query' check (kind in ('query','complaint','claim','document_request','other')),
  subject text not null,
  description text,
  priority public.priority_level not null default 'medium',
  status public.ticket_status not null default 'open',
  assigned_to uuid references public.profiles(id) on delete set null,
  sla_due_at timestamptz default (now() + interval '48 hours'),
  claim_amount numeric(12,2),
  raised_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.tickets (organization_id);
create index on public.tickets (status);
create index on public.tickets (shipment_id);
create index on public.tickets (assigned_to);
create index on public.tickets (raised_by);

create table public.ticket_comments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  body text not null,
  internal boolean not null default false,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.ticket_comments (ticket_id);
create index on public.ticket_comments (author_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, read);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  table_name text not null,
  record_id text,
  action text not null,
  actor_id uuid,
  changes jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_logs (created_at desc);
create index on public.audit_logs (table_name);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ===== GRANTS =====
grant select, insert, update, delete on
  public.departments, public.organizations, public.profiles, public.role_permissions,
  public.contacts, public.leads, public.activities, public.vendors, public.service_types, public.rate_cards,
  public.tax_settings, public.company_settings, public.quotes, public.shipments, public.shipment_events,
  public.cargo_checks, public.shipment_exceptions, public.documents, public.manifests, public.manifest_items,
  public.warehouse_locations, public.inventory_movements, public.vehicles, public.drivers, public.delivery_tasks,
  public.invoices, public.payments, public.vendor_bills, public.tickets, public.ticket_comments,
  public.notifications, public.contact_messages
to authenticated;
grant select, insert, update, delete on public.user_roles to authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.service_types, public.company_settings to anon;
grant all on all tables in schema public to service_role;

-- ===== RLS =====
alter table public.departments enable row level security;
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.contacts enable row level security;
alter table public.leads enable row level security;
alter table public.activities enable row level security;
alter table public.vendors enable row level security;
alter table public.service_types enable row level security;
alter table public.rate_cards enable row level security;
alter table public.tax_settings enable row level security;
alter table public.company_settings enable row level security;
alter table public.quotes enable row level security;
alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;
alter table public.cargo_checks enable row level security;
alter table public.shipment_exceptions enable row level security;
alter table public.documents enable row level security;
alter table public.manifests enable row level security;
alter table public.manifest_items enable row level security;
alter table public.warehouse_locations enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.vehicles enable row level security;
alter table public.drivers enable row level security;
alter table public.delivery_tasks enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.vendor_bills enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_comments enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.contact_messages enable row level security;

-- Admin-only tables
create policy "staff read departments" on public.departments for select to authenticated using (public.is_staff(auth.uid()));
create policy "admin write departments" on public.departments for all to authenticated using (public.has_any_role(auth.uid(), array[]::public.app_role[])) with check (public.has_any_role(auth.uid(), array[]::public.app_role[]));

create policy "read own roles or admin" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_any_role(auth.uid(), array[]::public.app_role[]));
create policy "admin manage roles" on public.user_roles for insert to authenticated with check (public.has_any_role(auth.uid(), array[]::public.app_role[]) and (role <> 'super_admin' or public.has_role(auth.uid(),'super_admin')));
create policy "admin delete roles" on public.user_roles for delete to authenticated using (public.has_any_role(auth.uid(), array[]::public.app_role[]) and (role <> 'super_admin' or public.has_role(auth.uid(),'super_admin')));

create policy "staff read perms" on public.role_permissions for select to authenticated using (true);
create policy "admin write perms" on public.role_permissions for all to authenticated using (public.has_any_role(auth.uid(), array[]::public.app_role[])) with check (public.has_any_role(auth.uid(), array[]::public.app_role[]));

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff(auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and organization_id is not distinct from public.user_org(auth.uid()) and department_id is not distinct from (select p.department_id from public.profiles p where p.id = auth.uid()));
create policy "admin profile update" on public.profiles for update to authenticated using (public.has_any_role(auth.uid(), array[]::public.app_role[])) with check (true);

-- Organizations & contacts
create policy "org read" on public.organizations for select to authenticated using (public.is_staff(auth.uid()) or id = public.user_org(auth.uid()));
create policy "org write" on public.organizations for all to authenticated using (public.has_any_role(auth.uid(), array['sales','booking_executive','operations_manager','finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','booking_executive','operations_manager','finance']::public.app_role[]));
create policy "contacts read" on public.contacts for select to authenticated using (public.is_staff(auth.uid()) or organization_id = public.user_org(auth.uid()));
create policy "contacts staff write" on public.contacts for all to authenticated using (public.has_any_role(auth.uid(), array['sales','booking_executive','operations_manager','support']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','booking_executive','operations_manager','support']::public.app_role[]));
create policy "contacts customer insert" on public.contacts for insert to authenticated with check (organization_id = public.user_org(auth.uid()));
create policy "contacts customer update" on public.contacts for update to authenticated using (organization_id = public.user_org(auth.uid())) with check (organization_id = public.user_org(auth.uid()));
create policy "contacts customer delete" on public.contacts for delete to authenticated using (organization_id = public.user_org(auth.uid()));

-- CRM
create policy "leads" on public.leads for all to authenticated using (public.has_any_role(auth.uid(), array['sales','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','operations_manager']::public.app_role[]));
create policy "activities" on public.activities for all to authenticated using (public.has_any_role(auth.uid(), array['sales','operations_manager','support']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','operations_manager','support']::public.app_role[]));

-- Master data
create policy "vendors read" on public.vendors for select to authenticated using (public.is_staff(auth.uid()));
create policy "vendors write" on public.vendors for all to authenticated using (public.has_any_role(auth.uid(), array['operations_manager','finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['operations_manager','finance']::public.app_role[]));
create policy "service types read" on public.service_types for select to anon, authenticated using (active or public.is_staff(auth.uid()));
create policy "service types write" on public.service_types for all to authenticated using (public.has_any_role(auth.uid(), array['operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['operations_manager']::public.app_role[]));
create policy "rates read" on public.rate_cards for select to authenticated using (public.is_staff(auth.uid()));
create policy "rates write" on public.rate_cards for all to authenticated using (public.has_any_role(auth.uid(), array['sales','operations_manager','finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','operations_manager','finance']::public.app_role[]));
create policy "tax read" on public.tax_settings for select to authenticated using (public.is_staff(auth.uid()));
create policy "tax write" on public.tax_settings for all to authenticated using (public.has_any_role(auth.uid(), array['finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['finance']::public.app_role[]));
create policy "company read" on public.company_settings for select to anon, authenticated using (true);
create policy "company write" on public.company_settings for update to authenticated using (public.has_any_role(auth.uid(), array[]::public.app_role[])) with check (true);

-- Quotes
create policy "quotes read" on public.quotes for select to authenticated using (public.is_staff(auth.uid()) or organization_id = public.user_org(auth.uid()));
create policy "quotes staff write" on public.quotes for all to authenticated using (public.has_any_role(auth.uid(), array['sales','booking_executive','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','booking_executive','operations_manager']::public.app_role[]));
create policy "quotes customer request" on public.quotes for insert to authenticated with check (organization_id = public.user_org(auth.uid()) and status = 'requested' and amount = 0);
create policy "quotes customer accept" on public.quotes for update to authenticated using (organization_id = public.user_org(auth.uid()) and status = 'sent') with check (organization_id = public.user_org(auth.uid()) and status in ('accepted','rejected'));

-- Shipments (customers read only their org)
create policy "shipments read" on public.shipments for select to authenticated using (public.is_staff(auth.uid()) or organization_id = public.user_org(auth.uid()));
create policy "shipments write" on public.shipments for all to authenticated using (public.has_any_role(auth.uid(), array['booking_executive','operations_manager','warehouse','dispatch_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['booking_executive','operations_manager','warehouse','dispatch_manager']::public.app_role[]));
create policy "finance update shipments" on public.shipments for update to authenticated using (public.has_any_role(auth.uid(), array['finance']::public.app_role[])) with check (true);

create policy "events read" on public.shipment_events for select to authenticated using (public.is_staff(auth.uid()) or (customer_visible and exists (select 1 from public.shipments s where s.id = shipment_id and s.organization_id = public.user_org(auth.uid()))));
create policy "events write" on public.shipment_events for all to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

create policy "cargo checks" on public.cargo_checks for all to authenticated using (public.has_any_role(auth.uid(), array['warehouse','operations_manager','booking_executive']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['warehouse','operations_manager','booking_executive']::public.app_role[]));
create policy "exceptions read" on public.shipment_exceptions for select to authenticated using (public.is_staff(auth.uid()));
create policy "exceptions write" on public.shipment_exceptions for all to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

create policy "docs read" on public.documents for select to authenticated using (public.is_staff(auth.uid()) or (customer_visible and exists (select 1 from public.shipments s where s.id = shipment_id and s.organization_id = public.user_org(auth.uid()))));
create policy "docs write" on public.documents for all to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

create policy "manifests" on public.manifests for all to authenticated using (public.has_any_role(auth.uid(), array['operations_manager','warehouse','booking_executive']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['operations_manager','warehouse','booking_executive']::public.app_role[]));
create policy "manifest items" on public.manifest_items for all to authenticated using (public.has_any_role(auth.uid(), array['operations_manager','warehouse','booking_executive']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['operations_manager','warehouse','booking_executive']::public.app_role[]));
create policy "wh locations read" on public.warehouse_locations for select to authenticated using (public.is_staff(auth.uid()));
create policy "wh locations write" on public.warehouse_locations for all to authenticated using (public.has_any_role(auth.uid(), array['warehouse','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['warehouse','operations_manager']::public.app_role[]));
create policy "inventory" on public.inventory_movements for all to authenticated using (public.has_any_role(auth.uid(), array['warehouse','operations_manager','dispatch_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['warehouse','operations_manager','dispatch_manager']::public.app_role[]));
create policy "vehicles read" on public.vehicles for select to authenticated using (public.is_staff(auth.uid()));
create policy "vehicles write" on public.vehicles for all to authenticated using (public.has_any_role(auth.uid(), array['dispatch_manager','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['dispatch_manager','operations_manager']::public.app_role[]));
create policy "drivers read" on public.drivers for select to authenticated using (public.is_staff(auth.uid()));
create policy "drivers write" on public.drivers for all to authenticated using (public.has_any_role(auth.uid(), array['dispatch_manager','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['dispatch_manager','operations_manager']::public.app_role[]));
create policy "delivery read" on public.delivery_tasks for select to authenticated using (public.is_staff(auth.uid()));
create policy "delivery write" on public.delivery_tasks for all to authenticated using (public.has_any_role(auth.uid(), array['dispatch_manager','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['dispatch_manager','operations_manager']::public.app_role[]));

-- Finance
create policy "invoices read" on public.invoices for select to authenticated using (public.has_any_role(auth.uid(), array['finance','operations_manager']::public.app_role[]) or (organization_id = public.user_org(auth.uid()) and status <> 'draft'));
create policy "invoices write" on public.invoices for all to authenticated using (public.has_any_role(auth.uid(), array['finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['finance']::public.app_role[]));
create policy "payments read" on public.payments for select to authenticated using (public.has_any_role(auth.uid(), array['finance','operations_manager']::public.app_role[]) or exists (select 1 from public.invoices i where i.id = invoice_id and i.organization_id = public.user_org(auth.uid())));
create policy "payments write" on public.payments for all to authenticated using (public.has_any_role(auth.uid(), array['finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['finance']::public.app_role[]));
create policy "bills" on public.vendor_bills for all to authenticated using (public.has_any_role(auth.uid(), array['finance']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['finance']::public.app_role[]));

-- Support
create policy "tickets read" on public.tickets for select to authenticated using (public.is_staff(auth.uid()) or organization_id = public.user_org(auth.uid()));
create policy "tickets staff write" on public.tickets for all to authenticated using (public.has_any_role(auth.uid(), array['support','operations_manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['support','operations_manager']::public.app_role[]));
create policy "tickets customer insert" on public.tickets for insert to authenticated with check (organization_id = public.user_org(auth.uid()) and raised_by = auth.uid() and status = 'open');
create policy "comments read" on public.ticket_comments for select to authenticated using (public.is_staff(auth.uid()) or (not internal and exists (select 1 from public.tickets t where t.id = ticket_id and t.organization_id = public.user_org(auth.uid()))));
create policy "comments staff write" on public.ticket_comments for insert to authenticated with check (public.is_staff(auth.uid()) and author_id = auth.uid());
create policy "comments customer write" on public.ticket_comments for insert to authenticated with check (not internal and author_id = auth.uid() and exists (select 1 from public.tickets t where t.id = ticket_id and t.organization_id = public.user_org(auth.uid())));

create policy "notifications own" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications own update" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications staff insert" on public.notifications for insert to authenticated with check (public.is_staff(auth.uid()));
create policy "notifications own delete" on public.notifications for delete to authenticated using (user_id = auth.uid());

create policy "audit admin read" on public.audit_logs for select to authenticated using (public.has_any_role(auth.uid(), array[]::public.app_role[]));
create policy "contact msgs staff" on public.contact_messages for all to authenticated using (public.has_any_role(auth.uid(), array['sales','support']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['sales','support']::public.app_role[]));

-- ===== TRIGGERS: workflow + audit =====
create or replace function public.shipment_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.shipment_events (shipment_id, status, title, customer_visible, created_by)
    values (new.id, new.status, initcap(replace(new.status::text,'_',' ')), new.status not in ('on_hold'), auth.uid());
    if new.status = 'delivered' and new.delivered_at is null then new.delivered_at := now(); end if;
    if new.quote_id is not null and new.status = 'booked' then null; end if;
  end if;
  return new;
end $$;
create trigger shipments_status before update on public.shipments for each row execute function public.shipment_status_change();

create or replace function public.shipment_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.shipment_events (shipment_id, status, title, location, created_by)
  values (new.id, new.status, 'Booking confirmed', new.origin, auth.uid());
  if new.quote_id is not null then
    update public.quotes set status = 'converted' where id = new.quote_id;
  end if;
  return new;
end $$;
create trigger shipments_created after insert on public.shipments for each row execute function public.shipment_created();

create or replace function public.payment_applied()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_paid numeric; v_total numeric; v_inv uuid;
begin
  v_inv := coalesce(new.invoice_id, old.invoice_id);
  select coalesce(sum(amount),0) into v_paid from public.payments where invoice_id = v_inv;
  select total into v_total from public.invoices where id = v_inv;
  update public.invoices set amount_paid = v_paid,
    status = case when v_paid >= v_total and v_total > 0 then 'paid'::public.invoice_status when v_paid > 0 then 'partially_paid'::public.invoice_status else status end
  where id = v_inv and status <> 'void';
  return null;
end $$;
create trigger payments_applied after insert or update or delete on public.payments for each row execute function public.payment_applied();

create or replace function public.ticket_touch()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger tickets_touch before update on public.tickets for each row execute function public.ticket_touch();

create or replace function public.audit_row()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (table_name, record_id, action, actor_id, changes)
  values (tg_table_name, coalesce((case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'id', ''), tg_op, auth.uid(),
    case when tg_op = 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)) when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return null;
end $$;
create trigger audit_shipments after insert or update or delete on public.shipments for each row execute function public.audit_row();
create trigger audit_quotes after insert or update or delete on public.quotes for each row execute function public.audit_row();
create trigger audit_invoices after insert or update or delete on public.invoices for each row execute function public.audit_row();
create trigger audit_payments after insert or update or delete on public.payments for each row execute function public.audit_row();
create trigger audit_user_roles after insert or update or delete on public.user_roles for each row execute function public.audit_row();
create trigger audit_organizations after insert or update or delete on public.organizations for each row execute function public.audit_row();
create trigger audit_tickets after insert or update or delete on public.tickets for each row execute function public.audit_row();

-- ===== PUBLIC RPCs (narrow, safe) =====
create or replace function public.track_shipment(_ref text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s record; ev jsonb;
begin
  if _ref is null or length(trim(_ref)) < 4 then return null; end if;
  select id, reference, origin, destination, status, eta, pieces, delivered_at into s
  from public.shipments where upper(reference) = upper(trim(_ref)) or upper(awb_no) = upper(trim(_ref)) limit 1;
  if not found then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('title', title, 'status', status, 'location', location, 'at', occurred_at) order by occurred_at desc), '[]')
    into ev from public.shipment_events where shipment_id = s.id and customer_visible;
  return jsonb_build_object('reference', s.reference, 'origin', s.origin, 'destination', s.destination, 'status', s.status, 'eta', s.eta, 'pieces', s.pieces, 'delivered_at', s.delivered_at, 'events', ev);
end $$;
grant execute on function public.track_shipment(text) to anon, authenticated;

create or replace function public.submit_quote_request(_name text, _email text, _phone text, _company text, _origin text, _destination text, _pieces int, _weight numeric, _commodity text, _notes text)
returns text language plpgsql security definer set search_path = public as $$
declare v_no text;
begin
  if coalesce(length(trim(_name)),0) < 2 or _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or coalesce(length(trim(_origin)),0) < 2 or coalesce(length(trim(_destination)),0) < 2 then
    raise exception 'Invalid quote request';
  end if;
  if length(coalesce(_notes,'')) > 2000 or length(_name) > 120 or length(coalesce(_company,'')) > 160 then raise exception 'Input too long'; end if;
  insert into public.quotes (requester_name, requester_email, requester_phone, requester_company, origin, destination, pieces, weight_kg, commodity, notes, status)
  values (trim(_name), lower(trim(_email)), _phone, _company, trim(_origin), trim(_destination), greatest(coalesce(_pieces,1),1), greatest(coalesce(_weight,0),0), _commodity, _notes, 'requested')
  returning quote_no into v_no;
  return v_no;
end $$;
grant execute on function public.submit_quote_request(text,text,text,text,text,text,int,numeric,text,text) to anon, authenticated;

create or replace function public.submit_contact_message(_name text, _email text, _phone text, _message text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if coalesce(length(trim(_name)),0) < 2 or _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or coalesce(length(trim(_message)),0) < 5 or length(_message) > 3000 then
    raise exception 'Invalid message';
  end if;
  insert into public.contact_messages (name, email, phone, message) values (trim(_name), lower(trim(_email)), _phone, trim(_message));
end $$;
grant execute on function public.submit_contact_message(text,text,text,text) to anon, authenticated;

-- ===== SEED (reference + DEMO) =====
insert into public.company_settings (id, company_name, tagline, email, phone) values
 (1, 'Safe Air Cargo India Pvt Ltd', 'Always On Time', 'info@safeaircargo.in', '+91 9050605960');

insert into public.departments (name, description) values
 ('Management','Leadership and administration'),('Operations','Cargo operations and tracking'),('Bookings','Booking desk'),
 ('Warehouse','Cargo acceptance and storage'),('Dispatch','Pickup and delivery fleet'),('Finance & Accounts','Billing and receivables'),
 ('Sales & CRM','Business development'),('Customer Support','Queries, complaints and claims');

insert into public.service_types (name, mode, description) values
 ('Heavy Cargo Service','air','Heavy and oversized cargo movement'),
 ('By Train All Over India','rail','Rail cargo across India'),
 ('Hand Carry Most Urgent','hand_carry','On-board courier for urgent consignments'),
 ('Door to Door Air Cargo','air','Pickup to delivery air cargo');

insert into public.tax_settings (name, rate_pct, is_default, notes) values
 ('GST (configure rate)', 18, true, 'Placeholder rate — confirm with your tax advisor'),
 ('Exempt', 0, false, 'Zero-rated / exempt');

insert into public.warehouse_locations (code, zone, capacity_kg, description) values
 ('A-01','Inbound',2000,'DEMO location'),('A-02','Inbound',2000,'DEMO location'),('B-01','Outbound',3000,'DEMO location'),('C-01','Cold / special',500,'DEMO location');

insert into public.role_permissions (role, module, can_read, can_write) values
 ('operations_manager','shipments',true,true),('operations_manager','manifests',true,true),('operations_manager','warehouse',true,true),('operations_manager','fleet',true,true),('operations_manager','reports',true,false),
 ('booking_executive','quotes',true,true),('booking_executive','shipments',true,true),('booking_executive','crm',true,true),
 ('warehouse','shipments',true,true),('warehouse','warehouse',true,true),('warehouse','manifests',true,true),
 ('dispatch_manager','fleet',true,true),('dispatch_manager','shipments',true,true),
 ('finance','finance',true,true),('finance','reports',true,false),('finance','crm',true,true),
 ('sales','crm',true,true),('sales','quotes',true,true),('sales','rates',true,true),
 ('support','support',true,true),('support','shipments',true,false),
 ('customer','portal',true,true);

insert into public.organizations (id, name, code, industry, email, phone, city, credit_days, is_demo) values
 ('11111111-0000-0000-0000-000000000001','DEMO Apex Pharma Distributors','DEMO-APX','Pharmaceuticals','demo-apex@example.com','+91 00000 00001','Pune',30,true),
 ('11111111-0000-0000-0000-000000000002','DEMO Northline Auto Parts','DEMO-NTL','Automotive','demo-northline@example.com','+91 00000 00002','Delhi',45,true),
 ('11111111-0000-0000-0000-000000000003','DEMO Coastal Textiles','DEMO-CST','Textiles','demo-coastal@example.com','+91 00000 00003','Chennai',15,true);

insert into public.contacts (organization_id, name, designation, email, is_primary, portal_authorized) values
 ('11111111-0000-0000-0000-000000000001','DEMO Riya Sharma','Logistics Head','riya@example.com',true,true),
 ('11111111-0000-0000-0000-000000000002','DEMO Arjun Mehta','Purchase Manager','arjun@example.com',true,false);

insert into public.leads (company, contact_name, email, source, stage, next_follow_up, notes, is_demo) values
 ('DEMO Sunrise Electronics','DEMO Kavya Iyer','kavya@example.com','Website','qualified', current_date + 2,'Monthly air volume enquiry',true),
 ('DEMO Metro Foods','DEMO Vikram Rao','vikram@example.com','Referral','new', current_date + 5,null,true),
 ('DEMO Orbit Medical','DEMO Sana Khan','sana@example.com','Trade show','proposal', current_date - 1,'Awaiting revised rates',true);

insert into public.vendors (name, kind, code, city, notes, is_demo) values
 ('DEMO Airline Partner A','airline','DA1','Mumbai','Placeholder — replace with real carrier',true),
 ('DEMO Airline Partner B','airline','DB2','Delhi','Placeholder — replace with real carrier',true),
 ('DEMO Customs Broker','customs_broker',null,'Pune',null,true),
 ('DEMO Rail Agent','agent',null,'Nagpur',null,true);

insert into public.rate_cards (service_type_id, origin, destination, rate_per_kg, min_charge, fuel_surcharge_pct, is_demo)
select id, 'PNQ', 'DEL', 0, 0, 0, true from public.service_types where name = 'Door to Door Air Cargo';

insert into public.vehicles (reg_no, kind, capacity_kg, is_demo) values ('DEMO-MH12-0001','Tata Ace',750,true),('DEMO-MH12-0002','Eicher 14ft',3000,true);
insert into public.drivers (name, phone, license_no, is_demo) values ('DEMO Driver Ramesh','+91 00000 10001','DEMO-LIC-1',true),('DEMO Driver Suresh','+91 00000 10002','DEMO-LIC-2',true);

insert into public.shipments (id, reference, organization_id, service_type_id, shipper_name, consignee_name, origin, destination, pieces, weight_kg, volume_cbm, commodity, status, awb_no, eta, revenue, cost, is_demo, created_at)
select v.id::uuid, v.ref, v.org::uuid, (select id from public.service_types where name = v.svc), 'DEMO Shipper', 'DEMO Consignee', v.o, v.d, v.p, v.w, v.vol, v.com, v.st::public.shipment_status, v.awb, now() + (v.eta_days || ' days')::interval, 0, 0, true, now() - (v.age || ' days')::interval
from (values
 ('22222222-0000-0000-0000-000000000001','DEMO-SAC1001','11111111-0000-0000-0000-000000000001','Door to Door Air Cargo','Pune','Delhi',4,120.5,0.8,'Medicines (DEMO)','in_transit','DEMO-AWB-001',1,3),
 ('22222222-0000-0000-0000-000000000002','DEMO-SAC1002','11111111-0000-0000-0000-000000000002','Heavy Cargo Service','Delhi','Chennai',12,850,4.2,'Auto components (DEMO)','cargo_accepted','DEMO-AWB-002',3,1),
 ('22222222-0000-0000-0000-000000000003','DEMO-SAC1003','11111111-0000-0000-0000-000000000003','By Train All Over India','Chennai','Kolkata',30,1500,9,'Fabric rolls (DEMO)','delivered','DEMO-AWB-003',-2,9),
 ('22222222-0000-0000-0000-000000000004','DEMO-SAC1004','11111111-0000-0000-0000-000000000001','Hand Carry Most Urgent','Pune','Bengaluru',1,8,0.02,'Samples (DEMO)','booked',null,1,0)
) as v(id, ref, org, svc, o, d, p, w, vol, com, st, awb, eta_days, age);

insert into public.shipment_events (shipment_id, status, title, location, occurred_at) values
 ('22222222-0000-0000-0000-000000000001','cargo_accepted','Cargo accepted at warehouse','Pune', now() - interval '2 days'),
 ('22222222-0000-0000-0000-000000000001','handed_over','Handed over to airline','Pune', now() - interval '1 day'),
 ('22222222-0000-0000-0000-000000000001','in_transit','Departed origin','Pune', now() - interval '20 hours'),
 ('22222222-0000-0000-0000-000000000003','in_transit','Dispatched by rail','Chennai', now() - interval '7 days'),
 ('22222222-0000-0000-0000-000000000003','delivered','Delivered to consignee','Kolkata', now() - interval '2 days');

insert into public.shipment_exceptions (shipment_id, kind, severity, description) values
 ('22222222-0000-0000-0000-000000000002','documentation','high','DEMO: Commercial invoice copy missing');

insert into public.invoices (organization_id, shipment_id, issue_date, due_date, subtotal, tax_pct, status, is_demo) values
 ('11111111-0000-0000-0000-000000000003','22222222-0000-0000-0000-000000000003', current_date - 40, current_date - 10, 10000, 18, 'issued', true),
 ('11111111-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000001', current_date - 3, current_date + 27, 5000, 18, 'issued', true);

insert into public.quotes (requester_name, requester_email, requester_company, origin, destination, pieces, weight_kg, commodity, status, is_demo) values
 ('DEMO Kavya Iyer','kavya@example.com','DEMO Sunrise Electronics','Pune','Hyderabad',6,90,'Electronics (DEMO)','requested',true);

insert into public.tickets (organization_id, shipment_id, kind, subject, description, priority) values
 ('11111111-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000002','document_request','DEMO: Need copy of AWB','Please share the AWB copy','medium');
