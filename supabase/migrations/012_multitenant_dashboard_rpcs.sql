-- Dashboard RPCs scoped by tenant

CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
BEGIN
  IF NOT is_staff_or_admin() THEN
    RAISE EXCEPTION 'Não autorizado';
  END IF;

  v_shop_id := get_my_barbershop_id();
  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'Tenant não definido';
  END IF;

  RETURN json_build_object(
    'today_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barbershop_id = v_shop_id
        AND appointment_date = CURRENT_DATE
        AND status NOT IN ('cancelled')
    ),
    'today_revenue', (
      SELECT COALESCE(SUM(s.price), 0) FROM appointments a
      JOIN services s ON s.id = a.service_id
      WHERE a.barbershop_id = v_shop_id
        AND a.appointment_date = CURRENT_DATE
        AND a.status IN ('confirmed', 'completed')
    ),
    'cancellation_rate', (
      SELECT CASE WHEN COUNT(*) = 0 THEN 0
        ELSE ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'cancelled') / COUNT(*), 1)
      END
      FROM appointments
      WHERE barbershop_id = v_shop_id
        AND appointment_date >= CURRENT_DATE - 30
    ),
    'top_barber', (
      SELECT b.name FROM appointments a
      JOIN barbers b ON b.id = a.barber_id
      WHERE a.barbershop_id = v_shop_id
        AND a.appointment_date >= CURRENT_DATE - 30
        AND a.status NOT IN ('cancelled')
      GROUP BY b.id, b.name
      ORDER BY COUNT(*) DESC
      LIMIT 1
    ),
    'recurring_customers', (
      SELECT COUNT(*) FROM customers
      WHERE barbershop_id = v_shop_id
        AND visit_count >= 3
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_dashboard_stats TO authenticated;

CREATE OR REPLACE FUNCTION get_appointments_chart(p_days INT DEFAULT 7)
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
BEGIN
  IF NOT is_staff_or_admin() THEN RAISE EXCEPTION 'Não autorizado'; END IF;

  v_shop_id := get_my_barbershop_id();
  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'Tenant não definido';
  END IF;

  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT appointment_date AS date,
        COUNT(*) AS count,
        COALESCE(SUM(s.price), 0) AS revenue
      FROM appointments a
      JOIN services s ON s.id = a.service_id
      WHERE a.barbershop_id = v_shop_id
        AND a.appointment_date >= CURRENT_DATE - p_days
        AND a.status NOT IN ('cancelled')
      GROUP BY appointment_date
      ORDER BY appointment_date
    ) t
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_appointments_chart(INT) TO authenticated;

-- Barber dashboard scoped by tenant + barber
CREATE OR REPLACE FUNCTION get_barber_dashboard_stats()
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_barber_id UUID;
  v_shop_id UUID;
BEGIN
  v_shop_id := get_my_barbershop_id();
  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'Tenant não definido';
  END IF;

  v_barber_id := get_my_barber_id();
  IF v_barber_id IS NULL THEN
    RAISE EXCEPTION 'Barbeiro não vinculado';
  END IF;

  -- ensure barber belongs to tenant
  IF NOT EXISTS (SELECT 1 FROM barbers b WHERE b.id = v_barber_id AND b.barbershop_id = v_shop_id) THEN
    RAISE EXCEPTION 'Escopo inválido';
  END IF;

  RETURN json_build_object(
    'today_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barbershop_id = v_shop_id
        AND barber_id = v_barber_id
        AND appointment_date = CURRENT_DATE
        AND status NOT IN ('cancelled')
    ),
    'week_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barbershop_id = v_shop_id
        AND barber_id = v_barber_id
        AND appointment_date >= CURRENT_DATE - 7
        AND status NOT IN ('cancelled')
    ),
    'pending_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barbershop_id = v_shop_id
        AND barber_id = v_barber_id
        AND status = 'pending'
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_barber_dashboard_stats TO authenticated;

CREATE OR REPLACE FUNCTION get_barber_appointments_chart(p_days INT DEFAULT 7)
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_barber_id UUID;
  v_shop_id UUID;
BEGIN
  v_shop_id := get_my_barbershop_id();
  IF v_shop_id IS NULL THEN RAISE EXCEPTION 'Tenant não definido'; END IF;

  v_barber_id := get_my_barber_id();
  IF v_barber_id IS NULL THEN RAISE EXCEPTION 'Barbeiro não vinculado'; END IF;

  IF NOT EXISTS (SELECT 1 FROM barbers b WHERE b.id = v_barber_id AND b.barbershop_id = v_shop_id) THEN
    RAISE EXCEPTION 'Escopo inválido';
  END IF;

  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT appointment_date AS date, COUNT(*) AS count
      FROM appointments
      WHERE barbershop_id = v_shop_id
        AND barber_id = v_barber_id
        AND appointment_date >= CURRENT_DATE - p_days
        AND status NOT IN ('cancelled')
      GROUP BY appointment_date
      ORDER BY appointment_date
    ) t
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_barber_appointments_chart(INT) TO authenticated;

