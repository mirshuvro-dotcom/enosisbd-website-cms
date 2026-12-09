create schema if not exists pub;
create table if not exists pub.publish_batch(id uuid primary key default gen_random_uuid(), status text, idempotency_key text unique, initiated_by text, created_at timestamptz default now());
create table if not exists pub.snapshot(id uuid primary key default gen_random_uuid(), batch_id uuid references pub.publish_batch(id), entity_id text, path text, payload jsonb, is_current boolean default true, published_at timestamptz default now());
create unique index if not exists snap_cur_path on pub.snapshot(path) where is_current;
