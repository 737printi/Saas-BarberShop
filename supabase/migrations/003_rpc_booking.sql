-- Get available slots for a barber/service/date
CREATE OR REPLACE FUNCTION get_available_slots(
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
  SELECT duration_minutes INTO v_duration FROM services WHERE id = p_service_id AND active = true;
  IF v_duration IS NULL THEN RETURN; END IF;

  SELECT slot_interval_minutes INTO v_interval FROM barbershop_settings LIMIT 1;
  v_interval := COALESCE(v_interval, 30);

  SELECT lunch_break->>'start', lunch_break->>'end'
  INTO v_lunch_start, v_lunch_end
  FROM barbershop_settings LIMIT 1;

  v_dow := EXTRACT(DOW FROM p_date)::INT;

  IF EXISTS (SELECT 1 FROM holidays WHERE holiday_date = p_date) THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM blocked_dates WHERE block_date = p_date AND (barber_id IS NULL OR barber_id = p_barber_id)) THEN RETURN; END IF;
  IF EXISTS (
    SELECT 1 FROM barber_time_off
    WHERE barber_id = p_barber_id AND p_date BETWEEN start_date AND end_date
  ) THEN RETURN; END IF;

  SELECT start_time, end_time, true INTO v_work_start, v_work_end, v_has_schedule
  FROM barber_schedules
  WHERE barber_id = p_barber_id AND day_of_week = v_dow AND is_active = true
  LIMIT 1;

  IF NOT COALESCE(v_has_schedule, false) THEN RETURN; END IF;

  v_slot := v_work_start;

  WHILE v_slot + (v_duration || ' minutes')::INTERVAL <= v_work_end LOOP
    v_slot_end := v_slot + (v_duration || ' minutes')::INTERVAL;

    -- Lunch break
    IF v_lunch_start IS NOT NULL AND v_lunch_end IS NOT NULL THEN
      IF v_slot < v_lunch_end::TIME AND v_slot_end > v_lunch_start::TIME THEN
        v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
        CONTINUE;
      END IF;
    END IF;

    -- Blocked slots
    IF EXISTS (
      SELECT 1 FROM blocked_slots
      WHERE block_date = p_date
        AND (barber_id IS NULL OR barber_id = p_barber_id)
        AND v_slot < end_time AND v_slot_end > start_time
    ) THEN
      v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
      CONTINUE;
    END IF;

    -- Existing appointments
    IF EXISTS (
      SELECT 1 FROM appointments a
      WHERE a.barber_id = p_barber_id
        AND a.appointment_date = p_date
        AND a.status NOT IN ('cancelled')
        AND v_slot < a.end_time AND v_slot_end > a.start_time
    ) THEN
      v_slot := v_slot + (v_interval || ' minutes')::INTERVAL;
      CONTINUE;
    END IF;

    -- Past slots today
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

GRANT EXECUTE ON FUNCTION get_available_slots TO anon, authenticated;

-- Get appointment by code + phone (public)
CREATE OR REPLACE FUNCTION get_appointment_public(p_code TEXT, p_phone TEXT)
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone TEXT;
  v_result JSON;
BEGIN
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
    'barbershop_name', (SELECT name FROM barbershop_settings LIMIT 1),
    'address', (SELECT address FROM barbershop_settings LIMIT 1)
  ) INTO v_result
  FROM appointments a
  JOIN customers c ON c.id = a.customer_id
  JOIN barbers b ON b.id = a.barber_id
  JOIN services s ON s.id = a.service_id
  WHERE a.code = p_code AND c.phone_normalized = v_phone;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION get_appointment_public TO anon, authenticated;

-- Create public appointment
CREATE OR REPLACE FUNCTION create_public_appointment(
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
  v_duration INT;
  v_end_time TIME;
  v_phone TEXT;
  v_customer_id UUID;
  v_appointment_id UUID;
  v_code TEXT;
  v_status appointment_status;
  v_auto_confirm BOOLEAN;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM get_available_slots(p_barber_id, p_service_id, p_date) WHERE slot_time = p_start_time
  ) THEN
    RAISE EXCEPTION 'Horário indisponível';
  END IF;

  SELECT duration_minutes INTO v_duration FROM services WHERE id = p_service_id;
  v_end_time := p_start_time + (v_duration || ' minutes')::INTERVAL;
  v_phone := normalize_phone_br(p_customer_phone);
  v_code := generate_appointment_code();

  SELECT auto_confirm INTO v_auto_confirm FROM barbershop_settings LIMIT 1;
  v_status := CASE WHEN COALESCE(v_auto_confirm, true) THEN 'confirmed'::appointment_status ELSE 'pending'::appointment_status END;

  INSERT INTO customers (name, phone, phone_normalized, email)
  VALUES (p_customer_name, p_customer_phone, v_phone, p_customer_email)
  ON CONFLICT (phone_normalized) DO UPDATE SET
    name = EXCLUDED.name,
    email = COALESCE(EXCLUDED.email, customers.email),
    updated_at = now()
  RETURNING id INTO v_customer_id;

  IF v_customer_id IS NULL THEN
    SELECT id INTO v_customer_id FROM customers WHERE phone_normalized = v_phone;
  END IF;

  UPDATE customers SET visit_count = visit_count + 1 WHERE id = v_customer_id;

  INSERT INTO appointments (code, customer_id, barber_id, service_id, appointment_date, start_time, end_time, status, source)
  VALUES (v_code, v_customer_id, p_barber_id, p_service_id, p_date, p_start_time, v_end_time, v_status, 'public')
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

GRANT EXECUTE ON FUNCTION create_public_appointment TO anon, authenticated;

-- Cancel by code + phone
CREATE OR REPLACE FUNCTION cancel_appointment_by_code(p_code TEXT, p_phone TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone TEXT;
  v_id UUID;
BEGIN
  v_phone := normalize_phone_br(p_phone);
  UPDATE appointments a
  SET status = 'cancelled', updated_at = now()
  FROM customers c
  WHERE a.customer_id = c.id AND a.code = p_code AND c.phone_normalized = v_phone
    AND a.status NOT IN ('cancelled', 'completed')
  RETURNING a.id INTO v_id;

  IF v_id IS NOT NULL THEN
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

GRANT EXECUTE ON FUNCTION cancel_appointment_by_code TO anon, authenticated;

-- Reschedule
CREATE OR REPLACE FUNCTION reschedule_appointment(
  p_code TEXT,
  p_phone TEXT,
  p_barber_id UUID,
  p_service_id UUID,
  p_date DATE,
  p_start_time TIME
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone TEXT;
  v_old_id UUID;
  v_duration INT;
  v_end_time TIME;
  v_customer_id UUID;
BEGIN
  v_phone := normalize_phone_br(p_phone);

  SELECT a.id, a.customer_id INTO v_old_id, v_customer_id
  FROM appointments a
  JOIN customers c ON c.id = a.customer_id
  WHERE a.code = p_code AND c.phone_normalized = v_phone AND a.status NOT IN ('cancelled', 'completed');

  IF v_old_id IS NULL THEN
    RAISE EXCEPTION 'Agendamento não encontrado';
  END IF;

  UPDATE appointments SET status = 'cancelled', updated_at = now() WHERE id = v_old_id;

  RETURN create_public_appointment(
    p_barber_id, p_service_id, p_date, p_start_time,
    (SELECT name FROM customers WHERE id = v_customer_id),
    p_phone,
    (SELECT email FROM customers WHERE id = v_customer_id)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION reschedule_appointment TO anon, authenticated;

-- Admin: update appointment time (drag drop)
CREATE OR REPLACE FUNCTION update_appointment_time(
  p_appointment_id UUID,
  p_date DATE,
  p_start_time TIME
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_barber_id UUID;
  v_service_id UUID;
  v_duration INT;
  v_end_time TIME;
BEGIN
  IF NOT is_staff_or_admin() THEN
    RAISE EXCEPTION 'Não autorizado';
  END IF;

  SELECT barber_id, service_id INTO v_barber_id, v_service_id FROM appointments WHERE id = p_appointment_id;
  SELECT duration_minutes INTO v_duration FROM services WHERE id = v_service_id;
  v_end_time := p_start_time + (v_duration || ' minutes')::INTERVAL;

  IF NOT EXISTS (
    SELECT 1 FROM get_available_slots(v_barber_id, v_service_id, p_date) WHERE slot_time = p_start_time
  ) AND NOT EXISTS (
    SELECT 1 FROM appointments WHERE id = p_appointment_id AND appointment_date = p_date AND start_time = p_start_time
  ) THEN
    -- Allow if only conflict is self
    IF EXISTS (
      SELECT 1 FROM appointments a
      WHERE a.barber_id = v_barber_id AND a.appointment_date = p_date
        AND a.status NOT IN ('cancelled') AND a.id != p_appointment_id
        AND p_start_time < a.end_time AND v_end_time > a.start_time
    ) THEN
      RAISE EXCEPTION 'Horário indisponível';
    END IF;
  END IF;

  UPDATE appointments SET
    appointment_date = p_date,
    start_time = p_start_time,
    end_time = v_end_time,
    updated_at = now()
  WHERE id = p_appointment_id;

  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION update_appointment_time TO authenticated;

-- Dashboard stats
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_staff_or_admin() THEN
    RAISE EXCEPTION 'Não autorizado';
  END IF;

  RETURN json_build_object(
    'today_count', (SELECT COUNT(*) FROM appointments WHERE appointment_date = CURRENT_DATE AND status NOT IN ('cancelled')),
    'today_revenue', (
      SELECT COALESCE(SUM(s.price), 0) FROM appointments a
      JOIN services s ON s.id = a.service_id
      WHERE a.appointment_date = CURRENT_DATE AND a.status IN ('confirmed', 'completed')
    ),
    'cancellation_rate', (
      SELECT CASE WHEN COUNT(*) = 0 THEN 0
        ELSE ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'cancelled') / COUNT(*), 1)
      END FROM appointments WHERE appointment_date >= CURRENT_DATE - 30
    ),
    'top_barber', (
      SELECT b.name FROM appointments a JOIN barbers b ON b.id = a.barber_id
      WHERE a.appointment_date >= CURRENT_DATE - 30 AND a.status NOT IN ('cancelled')
      GROUP BY b.id, b.name ORDER BY COUNT(*) DESC LIMIT 1
    ),
    'recurring_customers', (SELECT COUNT(*) FROM customers WHERE visit_count >= 3)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_dashboard_stats TO authenticated;

-- Weekly chart data
CREATE OR REPLACE FUNCTION get_appointments_chart(p_days INT DEFAULT 7)
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_staff_or_admin() THEN RAISE EXCEPTION 'Não autorizado'; END IF;
  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT appointment_date AS date, COUNT(*) AS count,
        COALESCE(SUM(s.price), 0) AS revenue
      FROM appointments a
      JOIN services s ON s.id = a.service_id
      WHERE appointment_date >= CURRENT_DATE - p_days AND status NOT IN ('cancelled')
      GROUP BY appointment_date ORDER BY appointment_date
    ) t
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_appointments_chart TO authenticated;
