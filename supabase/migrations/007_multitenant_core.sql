-- Multi-tenant core: barbershops + barbershop_id propagation + legacy tenant migration

-- 1) Tenants
CREATE TABLE IF NOT EXISTS barbershops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- helper: keep slug lowercase-ish constraint minimal (frontend will validate too)
CREATE INDEX IF NOT EXISTS idx_barbershops_slug ON barbershops(slug);

-- 2) Settings: from singleton -> per tenant (one row per barbershop)
ALTER TABLE barbershop_settings
  ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

-- 3) Propagate barbershop_id into domain tables
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

ALTER TABLE barbers ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE barber_schedules ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE barber_time_off ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

ALTER TABLE services ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE service_addons ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE barber_services ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

ALTER TABLE customers ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

ALTER TABLE onboarding_state ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

-- Legacy tables (may still exist even if not used by UI)
ALTER TABLE blocked_slots ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE blocked_dates ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE holidays ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE gallery_images ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS barbershop_id UUID REFERENCES barbershops(id) ON DELETE CASCADE;

-- 4) Create legacy tenant and backfill
DO $$
DECLARE
  v_legacy_id UUID;
  v_name TEXT;
  v_slug TEXT;
BEGIN
  -- derive legacy tenant from existing settings if present
  SELECT name, slug INTO v_name, v_slug FROM barbershop_settings LIMIT 1;
  v_name := COALESCE(v_name, 'Tenant legado');
  v_slug := COALESCE(v_slug, 'legado');

  INSERT INTO barbershops (name, slug)
  VALUES (v_name, v_slug)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO v_legacy_id;

  -- if we didn't get id from RETURNING due to conflict edge case
  IF v_legacy_id IS NULL THEN
    SELECT id INTO v_legacy_id FROM barbershops WHERE slug = v_slug LIMIT 1;
  END IF;

  -- Backfill all existing rows to legacy tenant (only where null)
  UPDATE barbershop_settings SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE profiles SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;

  UPDATE barbers SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE barber_schedules SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE barber_time_off SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;

  UPDATE services SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE service_addons SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE barber_services SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;

  UPDATE customers SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE appointments SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;

  UPDATE onboarding_state SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE blocked_slots SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE blocked_dates SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE holidays SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE reviews SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE gallery_images SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
  UPDATE notifications SET barbershop_id = v_legacy_id WHERE barbershop_id IS NULL;
END;
$$;

-- 5) Make barbershop_id required where appropriate
ALTER TABLE profiles ALTER COLUMN barbershop_id SET NOT NULL;
ALTER TABLE barbershop_settings ALTER COLUMN barbershop_id SET NOT NULL;
ALTER TABLE barbers ALTER COLUMN barbershop_id SET NOT NULL;
ALTER TABLE services ALTER COLUMN barbershop_id SET NOT NULL;
ALTER TABLE customers ALTER COLUMN barbershop_id SET NOT NULL;
ALTER TABLE appointments ALTER COLUMN barbershop_id SET NOT NULL;

-- 6) One settings row per tenant
CREATE UNIQUE INDEX IF NOT EXISTS uq_barbershop_settings_barbershop_id ON barbershop_settings(barbershop_id);

-- 7) Fix global uniques that would leak across tenants
DO $$
BEGIN
  -- customers phone unique: move to (barbershop_id, phone_normalized)
  IF EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'customers_phone_normalized_key'
  ) THEN
    ALTER TABLE customers DROP CONSTRAINT customers_phone_normalized_key;
  END IF;
EXCEPTION WHEN undefined_table THEN
  -- ignore
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_customers_shop_phone ON customers(barbershop_id, phone_normalized);

-- helpful indexes
CREATE INDEX IF NOT EXISTS idx_profiles_barbershop_id ON profiles(barbershop_id);
CREATE INDEX IF NOT EXISTS idx_barbers_barbershop_id ON barbers(barbershop_id);
CREATE INDEX IF NOT EXISTS idx_services_barbershop_id ON services(barbershop_id);
CREATE INDEX IF NOT EXISTS idx_customers_barbershop_id ON customers(barbershop_id);
CREATE INDEX IF NOT EXISTS idx_appointments_barbershop_id ON appointments(barbershop_id);

