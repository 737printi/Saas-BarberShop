-- Multi-tenant RLS policies

-- Helpers
CREATE OR REPLACE FUNCTION get_my_barbershop_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.barbershop_id FROM profiles p WHERE p.id = auth.uid() LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION get_my_barbershop_id TO authenticated;

CREATE OR REPLACE FUNCTION is_barbershop_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION is_barbershop_admin TO authenticated;

-- NOTE: existing is_admin()/is_staff_or_admin() were global-role helpers.
-- We keep using role=admin but always gate by tenant match in policies below.

-- Tenants table (no public access)
ALTER TABLE barbershops ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS barbershops_admin_select ON barbershops;
DROP POLICY IF EXISTS barbershops_admin_write ON barbershops;
CREATE POLICY barbershops_admin_select ON barbershops FOR SELECT
  USING (id = get_my_barbershop_id());
CREATE POLICY barbershops_admin_write ON barbershops FOR ALL
  USING (is_barbershop_admin() AND id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND id = get_my_barbershop_id());

-- Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS profiles_select_own ON profiles;
DROP POLICY IF EXISTS profiles_update_own ON profiles;
DROP POLICY IF EXISTS profiles_admin_all ON profiles;
DROP POLICY IF EXISTS profiles_barber_own ON profiles;

CREATE POLICY profiles_select_own ON profiles FOR SELECT
  USING (auth.uid() = id);
CREATE POLICY profiles_update_own ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY profiles_tenant_admin ON profiles FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

-- Settings (per tenant) - public read by slug is handled via RPCs; settings table should not be globally public now
ALTER TABLE barbershop_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS settings_public_read ON barbershop_settings;
DROP POLICY IF EXISTS settings_admin_write ON barbershop_settings;
CREATE POLICY settings_tenant_admin ON barbershop_settings FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

-- Onboarding
ALTER TABLE onboarding_state ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS onboarding_admin ON onboarding_state;
DROP POLICY IF EXISTS onboarding_public_read ON onboarding_state;
CREATE POLICY onboarding_tenant_admin ON onboarding_state FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

-- Barbers
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS barbers_public_read ON barbers;
DROP POLICY IF EXISTS barbers_admin ON barbers;
DROP POLICY IF EXISTS barbers_barber_own ON barbers;
DROP POLICY IF EXISTS barbers_barber_update_own ON barbers;

CREATE POLICY barbers_tenant_admin ON barbers FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

CREATE POLICY barbers_barber_own ON barbers FOR SELECT
  USING (user_id = auth.uid() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY barbers_barber_update_own ON barbers FOR UPDATE
  USING (user_id = auth.uid() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (user_id = auth.uid() AND barbershop_id = get_my_barbershop_id());

-- Barber schedules
ALTER TABLE barber_schedules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS schedules_public_read ON barber_schedules;
DROP POLICY IF EXISTS schedules_admin ON barber_schedules;
CREATE POLICY schedules_tenant_admin ON barber_schedules FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

CREATE POLICY schedules_barber_own ON barber_schedules FOR SELECT
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY schedules_barber_update_own ON barber_schedules FOR UPDATE
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());

-- Time off
ALTER TABLE barber_time_off ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS timeoff_public_read ON barber_time_off;
DROP POLICY IF EXISTS timeoff_admin ON barber_time_off;
CREATE POLICY timeoff_tenant_admin ON barber_time_off FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY timeoff_barber_own ON barber_time_off FOR SELECT
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY timeoff_barber_write_own ON barber_time_off FOR INSERT
  WITH CHECK (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY timeoff_barber_update_own ON barber_time_off FOR UPDATE
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY timeoff_barber_delete_own ON barber_time_off FOR DELETE
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());

-- Services
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS services_public_read ON services;
DROP POLICY IF EXISTS services_admin ON services;
CREATE POLICY services_tenant_admin ON services FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

-- Public read is only for booking by tenant slug; do not open services table globally.

-- Service addons & barber services (admin-only within tenant)
ALTER TABLE service_addons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS addons_public_read ON service_addons;
DROP POLICY IF EXISTS addons_admin ON service_addons;
CREATE POLICY addons_tenant_admin ON service_addons FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

ALTER TABLE barber_services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS barber_services_public_read ON barber_services;
DROP POLICY IF EXISTS barber_services_admin ON barber_services;
CREATE POLICY barber_services_tenant_admin ON barber_services FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

-- Customers
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS customers_admin ON customers;
DROP POLICY IF EXISTS customers_barber_read ON customers;
CREATE POLICY customers_tenant_admin ON customers FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

CREATE POLICY customers_barber_read ON customers FOR SELECT
  USING (
    barbershop_id = get_my_barbershop_id()
    AND EXISTS (
      SELECT 1 FROM appointments a
      WHERE a.customer_id = customers.id
        AND a.barber_id = get_my_barber_id()
        AND a.barbershop_id = get_my_barbershop_id()
    )
  );

-- Appointments
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS appointments_admin ON appointments;
DROP POLICY IF EXISTS appointments_barber_select ON appointments;
DROP POLICY IF EXISTS appointments_barber_update ON appointments;
CREATE POLICY appointments_tenant_admin ON appointments FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

CREATE POLICY appointments_barber_select ON appointments FOR SELECT
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());
CREATE POLICY appointments_barber_update ON appointments FOR UPDATE
  USING (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (barber_id = get_my_barber_id() AND barbershop_id = get_my_barbershop_id());

-- Legacy tables: tenant-admin only
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS blocked_slots_public_read ON blocked_slots;
DROP POLICY IF EXISTS blocked_slots_admin ON blocked_slots;
CREATE POLICY blocked_slots_tenant_admin ON blocked_slots FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS blocked_dates_public_read ON blocked_dates;
DROP POLICY IF EXISTS blocked_dates_admin ON blocked_dates;
CREATE POLICY blocked_dates_tenant_admin ON blocked_dates FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS holidays_public_read ON holidays;
DROP POLICY IF EXISTS holidays_admin ON holidays;
CREATE POLICY holidays_tenant_admin ON holidays FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS reviews_public_read ON reviews;
DROP POLICY IF EXISTS reviews_admin ON reviews;
CREATE POLICY reviews_tenant_admin ON reviews FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS gallery_public_read ON gallery_images;
DROP POLICY IF EXISTS gallery_admin ON gallery_images;
CREATE POLICY gallery_tenant_admin ON gallery_images FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS notifications_admin ON notifications;
CREATE POLICY notifications_tenant_admin ON notifications FOR ALL
  USING (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id())
  WITH CHECK (is_barbershop_admin() AND barbershop_id = get_my_barbershop_id());

