-- Super Admin role. ADD VALUE is additive; existing rows are untouched. Separate migration: a new enum value cannot be used in the transaction that adds it.
ALTER TYPE cms.role_key ADD VALUE IF NOT EXISTS 'superadmin';
ALTER TYPE cms.enum_users_roles ADD VALUE IF NOT EXISTS 'superadmin';
