-- Defaults: auto-scope inserts to current tenant for authenticated users

ALTER TABLE barbers ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE barber_schedules ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE barber_time_off ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE services ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE service_addons ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE barber_services ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE customers ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE appointments ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE onboarding_state ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE blocked_slots ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE blocked_dates ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE holidays ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE reviews ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE gallery_images ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();
ALTER TABLE notifications ALTER COLUMN barbershop_id SET DEFAULT get_my_barbershop_id();

