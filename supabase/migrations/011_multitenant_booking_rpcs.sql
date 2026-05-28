-- Public booking RPCs: tenant-aware via slug

CREATE OR REPLACE FUNCTION get_barbershop_id_by_slug(p_slug TEXT)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.id
  FROM barbershops b
  WHERE b.slug = p_slug
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION get_barbershop_id_by_slug(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION list_public_services(p_slug TEXT)
RETURNS SETOF services
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.*
  FROM services s
  WHERE s.barbershop_id = get_barbershop_id_by_slug(p_slug)
    AND s.active = true
  ORDER BY s.sort_order, s.name;
$$;

GRANT EXECUTE ON FUNCTION list_public_services(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION list_public_barbers_for_service(p_slug TEXT, p_service_id UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  photo_url TEXT,
  specialty TEXT,
  description TEXT,
  commission_rate NUMERIC,
  active BOOLEAN,
  sort_order INT,
  user_id UUID
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.id, b.name, b.photo_url, b.specialty, b.description, b.commission_rate, b.active, b.sort_order, b.user_id
  FROM barber_services bs
  JOIN barbers b ON b.id = bs.barber_id
  WHERE bs.barbershop_id = get_barbershop_id_by_slug(p_slug)
    AND b.barbershop_id = get_barbershop_id_by_slug(p_slug)
    AND bs.service_id = p_service_id
    AND b.active = true
  ORDER BY b.sort_order, b.name;
$$;

GRANT EXECUTE ON FUNCTION list_public_barbers_for_service(TEXT, UUID) TO anon, authenticated;

-- Tenant-aware slots
CREATE OR REPLACE FUNCTION get_available_slots(
  p_slug TEXT,
  p_barber_id UUID,
  p_service_id UUID,
  p_date DATE
)
RETURNS TABLE(slot_time TIME)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
  v_duration INT;
  v_interval INT;
  v_dow INT;
  v_work_start TIME;
  v_work_end TIME;
  v_lunch_start TIME;
  v_lunch_end TIME;
  v_slot TIME;
  v_slot_end TIME;
  v_has_schedule BOOLEAN;
BEGIN
  v_shop_id := get_barbershop_id_by_slug(p_slug);
  IF v_shop_id IS NULL THEN RETURN; END IF;

  -- validate entities belong to tenant
  IF NOT EXISTS (SELECT 1 FROM barbers b WHERE b.id = p_barber_id AND b.barbershop_id = v_shop_id AND b.active = true) THEN
    RETURN;
  END IF;
  SELECT s.duration_minutes INTO v_duration FROM services s
  WHERE s.id = p_service_id AND s.barbershop_id = v_shop_id AND s.active = true;
  IF v_duration IS NULL THEN RETURN; END IF;

  SELECT slot_interval_minutes INTO v_interval FROM barbershop_settings WHERE barbershop_id = v_shop_id LIMIT 1;
  v_interval := COALESCE(v_interval, 30);

  SELECT lunch_break->>'start', lunch_break->>'end'
  INTO v_lunch_start, v_lunch_end
  FROM barbershop_settings WHERE barbershop_id = v_shop_id LIMIT 1;

  v_dow := EXTRACT(DOW FROM p_date)::INT;

  IF EXISTS (SELECT 1 FROM holidays WHERE holiday_date = p_date AND barbershop_id = v_shop_id) THEN RETURN; END IF;
  IF EXISTS (
    SELECT 1 FROM blocked_dates
    WHERE block_date = p_date
      AND barbershop_id = v_shop_id
      AND (barber_id IS NULL OR barber_id = p_barber_id)
  ) THEN RETURN; END IF;
  IF EXISTS (
    SELECT 1 FROM barber_time_off
    WHERE barber_id = p_barber_id AND barbershop_id = v_shop_id AND p_date BETWEEN start_date AND end_date
  ) THEN RETURN; END IF;

  SELECT start_time, end_time, true INTO v_work_start, v_work_end, v_has_schedule
  FROM barber_schedules
  WHERE barber_id = p_barber_id AND barbershop_id = v_shop_id AND day_of_week = v_dow AND is_active = true
  LIMIT 1;

  IF NOT COALESCE(v_has_schedule, false) THEN RETURN; END IF;

  v_slot := v_work_start;

  WHILE v_slot + (v_duration || ' minutes')::INTERVAL <= v_work_end LOOP
    v_slot_end := v_slot + (v_duration || ' minutes')::INTERVAL;

    IF v_lunch_start IS NOT NULL AND v_lunch_end IS NOT NULL THEN
      IF v_slot < v_lunch_end::TIME AND v_slot_end > v_lunch_start::TIME THEN
        v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
        CONTINUE;
      END IF;
    END IF;

    IF EXISTS (
      SELECT 1 FROM blocked_slots
      WHERE block_date = p_date
        AND barbershop_id = v_shop_id
        AND (barber_id IS NULL OR barber_id = p_barber_id)
        AND v_slot < end_time AND v_slot_end > start_time
    ) THEN
      v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
      CONTINUE;
    END IF;

    IF EXISTS (
      SELECT 1 FROM appointments a
      WHERE a.barber_id = p_barber_id
        AND a.barbershop_id = v_shop_id
        AND a.appointment_date = p_date
        AND a.status NOT IN ('cancelled')
        AND v_slot < a.end_time AND v_slot_end > a.start_time
    ) THEN
      v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
      CONTINUE;
    END IF;

    IF p_date = CURRENT_DATE AND v_slot <= LOCALTIME THEN
      v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
      CONTINUE;
    END IF;

    slot_time := v_slot;
    RETURN NEXT;

    v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION get_available_slots(TEXT, UUID, UUID, DATE) TO anon, authenticated;

-- Appointment public by code + phone (scoped by tenant slug)
CREATE OR REPLACE FUNCTION get_appointment_public(p_slug TEXT, p_code TEXT, p_phone TEXT)
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
  v_phone TEXT;
  v_result JSON;
BEGIN
  v_shop_id := get_barbershop_id_by_slug(p_slug);
  IF v_shop_id IS NULL THEN RETURN NULL; END IF;

  v_phone := normalize_phone_br(p_phone);
  SELECT json_build_object(
    'id', a.id,
    'code', a.code,
    'status', a.status,
    'appointment_date', a.appointment_date,
    'start_time', a.start_time,
    'end_time', a.end_time,
    'customer_name', c.name,
    'customer_phone', c.phone,
    'barber_name', b.name,
    'service_name', s.name,
    'service_price', s.price,
    'barbershop_name', (SELECT name FROM barbershop_settings WHERE barbershop_id = v_shop_id LIMIT 1),
    'address', (SELECT address FROM barbershop_settings WHERE barbershop_id = v_shop_id LIMIT 1)
  ) INTO v_result
  FROM appointments a
  JOIN customers c ON c.id = a.customer_id
  JOIN barbers b ON b.id = a.barber_id
  JOIN services s ON s.id = a.service_id
  WHERE a.barbershop_id = v_shop_id
    AND a.code = p_code
    AND c.barbershop_id = v_shop_id
    AND c.phone_normalized = v_phone;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION get_appointment_public(TEXT, TEXT, TEXT) TO anon, authenticated;

-- Create public appointment (scoped by tenant slug)
CREATE OR REPLACE FUNCTION create_public_appointment(
  p_slug TEXT,
  p_barber_id UUID,
  p_service_id UUID,
  p_date DATE,
  p_start_time TIME,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_email TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
  v_duration INT;
  v_end_time TIME;
  v_phone TEXT;
  v_customer_id UUID;
  v_appointment_id UUID;
  v_code TEXT;
  v_status appointment_status;
  v_auto_confirm BOOLEAN;
BEGIN
  v_shop_id := get_barbershop_id_by_slug(p_slug);
  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'Barbearia não encontrada';
  END IF;

  -- ensure entities belong to tenant
  IF NOT EXISTS (SELECT 1 FROM barbers b WHERE b.id = p_barber_id AND b.barbershop_id = v_shop_id AND b.active = true) THEN
    RAISE EXCEPTION 'Barbeiro inválido';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM services s WHERE s.id = p_service_id AND s.barbershop_id = v_shop_id AND s.active = true) THEN
    RAISE EXCEPTION 'Serviço inválido';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM get_available_slots(p_slug, p_barber_id, p_service_id, p_date) WHERE slot_time = p_start_time
  ) THEN
    RAISE EXCEPTION 'Horário indisponível';
  END IF;

  SELECT duration_minutes INTO v_duration FROM services WHERE id = p_service_id AND barbershop_id = v_shop_id;
  v_end_time := p_start_time + (v_duration || ' minutes')::INTERVAL;
  v_phone := normalize_phone_br(p_customer_phone);
  v_code := generate_appointment_code();

  SELECT auto_confirm INTO v_auto_confirm FROM barbershop_settings WHERE barbershop_id = v_shop_id LIMIT 1;
  v_status := CASE WHEN COALESCE(v_auto_confirm, true) THEN 'confirmed'::appointment_status ELSE 'pending'::appointment_status END;

  INSERT INTO customers (barbershop_id, name, phone, phone_normalized, email)
  VALUES (v_shop_id, p_customer_name, p_customer_phone, v_phone, p_customer_email)
  ON CONFLICT (barbershop_id, phone_normalized) DO UPDATE SET
    name = EXCLUDED.name,
    email = COALESCE(EXCLUDED.email, customers.email),
    updated_at = now()
  RETURNING id INTO v_customer_id;

  IF v_customer_id IS NULL THEN
    SELECT id INTO v_customer_id FROM customers WHERE barbershop_id = v_shop_id AND phone_normalized = v_phone;
  END IF;

  UPDATE customers SET visit_count = visit_count + 1 WHERE id = v_customer_id;

  INSERT INTO appointments (
    barbershop_id, code, customer_id, barber_id, service_id,
    appointment_date, start_time, end_time, status, source
  )
  VALUES (
    v_shop_id, v_code, v_customer_id, p_barber_id, p_service_id,
    p_date, p_start_time, v_end_time, v_status, 'public'
  )
  RETURNING id INTO v_appointment_id;

  RETURN json_build_object(
    'id', v_appointment_id,
    'code', v_code,
    'status', v_status,
    'appointment_date', p_date,
    'start_time', p_start_time,
    'end_time', v_end_time
  );
END;
$$;

GRANT EXECUTE ON FUNCTION create_public_appointment(TEXT, UUID, UUID, DATE, TIME, TEXT, TEXT, TEXT) TO anon, authenticated;

-- Cancel by code + phone (scoped by tenant slug)
CREATE OR REPLACE FUNCTION cancel_appointment_by_code(p_slug TEXT, p_code TEXT, p_phone TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
  v_phone TEXT;
  v_id UUID;
BEGIN
  v_shop_id := get_barbershop_id_by_slug(p_slug);
  IF v_shop_id IS NULL THEN RETURN false; END IF;

  v_phone := normalize_phone_br(p_phone);
  UPDATE appointments a
  SET status = 'cancelled', updated_at = now()
  FROM customers c
  WHERE a.customer_id = c.id
    AND a.barbershop_id = v_shop_id
    AND c.barbershop_id = v_shop_id
    AND a.code = p_code
    AND c.phone_normalized = v_phone
    AND a.status NOT IN ('cancelled', 'completed')
  RETURNING a.id INTO v_id;

  RETURN v_id IS NOT NULL;
END;
$$;

GRANT EXECUTE ON FUNCTION cancel_appointment_by_code(TEXT, TEXT, TEXT) TO anon, authenticated;

