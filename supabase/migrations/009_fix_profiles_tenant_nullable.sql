-- Allow profile creation before tenant assignment (signup flow)
-- The tenant is later assigned by create_barbershop_and_admin().

ALTER TABLE profiles ALTER COLUMN barbershop_id DROP NOT NULL;

