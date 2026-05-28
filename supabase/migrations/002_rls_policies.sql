ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbershop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE barber_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE barber_time_off ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE barber_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY profiles_select_own ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY profiles_update_own ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY profiles_admin_all ON profiles FOR ALL USING (is_admin());

-- Settings - public read
CREATE POLICY settings_public_read ON barbershop_settings FOR SELECT USING (true);
CREATE POLICY settings_admin_write ON barbershop_settings FOR ALL USING (is_admin());

-- Onboarding
CREATE POLICY onboarding_admin ON onboarding_state FOR ALL USING (is_admin());
CREATE POLICY onboarding_public_read ON onboarding_state FOR SELECT USING (true);

-- Barbers - public read active
CREATE POLICY barbers_public_read ON barbers FOR SELECT USING (active = true OR is_staff_or_admin());
CREATE POLICY barbers_admin ON barbers FOR ALL USING (is_admin());

-- Schedules
CREATE POLICY schedules_public_read ON barber_schedules FOR SELECT USING (true);
CREATE POLICY schedules_admin ON barber_schedules FOR ALL USING (is_admin());

-- Time off
CREATE POLICY timeoff_public_read ON barber_time_off FOR SELECT USING (true);
CREATE POLICY timeoff_admin ON barber_time_off FOR ALL USING (is_admin());

-- Services
CREATE POLICY services_public_read ON services FOR SELECT USING (active = true OR is_staff_or_admin());
CREATE POLICY services_admin ON services FOR ALL USING (is_admin());

-- Service addons
CREATE POLICY addons_public_read ON service_addons FOR SELECT USING (true);
CREATE POLICY addons_admin ON service_addons FOR ALL USING (is_admin());

-- Barber services
CREATE POLICY barber_services_public_read ON barber_services FOR SELECT USING (true);
CREATE POLICY barber_services_admin ON barber_services FOR ALL USING (is_admin());

-- Customers - admin only direct access
CREATE POLICY customers_admin ON customers FOR ALL USING (is_staff_or_admin());

-- Appointments - admin
CREATE POLICY appointments_admin ON appointments FOR ALL USING (is_staff_or_admin());

-- Blocked
CREATE POLICY blocked_slots_public_read ON blocked_slots FOR SELECT USING (true);
CREATE POLICY blocked_slots_admin ON blocked_slots FOR ALL USING (is_admin());
CREATE POLICY blocked_dates_public_read ON blocked_dates FOR SELECT USING (true);
CREATE POLICY blocked_dates_admin ON blocked_dates FOR ALL USING (is_admin());

-- Holidays
CREATE POLICY holidays_public_read ON holidays FOR SELECT USING (true);
CREATE POLICY holidays_admin ON holidays FOR ALL USING (is_admin());

-- Reviews & gallery
CREATE POLICY reviews_public_read ON reviews FOR SELECT USING (true);
CREATE POLICY reviews_admin ON reviews FOR ALL USING (is_admin());
CREATE POLICY gallery_public_read ON gallery_images FOR SELECT USING (true);
CREATE POLICY gallery_admin ON gallery_images FOR ALL USING (is_admin());

-- Notifications
CREATE POLICY notifications_admin ON notifications FOR ALL USING (is_staff_or_admin());
