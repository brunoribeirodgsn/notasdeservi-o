create table if not exists public.notas_db (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
-- Bloqueia o acesso público: só o servidor (service_role) lê e grava.
alter table public.notas_db enable row level security;
