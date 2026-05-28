-- Barber individual access
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'barber';

ALTER TABLE barbers ADD COLUMN IF NOT EXISTS user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS barber_id UUID REFERENCES barbers(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_barbers_user_id ON barbers(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_barber_id ON profiles(barber_id);

CREATE OR REPLACE FUNCTION get_my_barber_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.id FROM barbers b WHERE b.user_id = auth.uid() LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION get_my_barber_id TO authenticated;

-- Update profile trigger: respect role from metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role user_role;
  v_barber_id UUID;
BEGIN
  v_role := COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'admin');
  v_barber_id := (NEW.raw_user_meta_data->>'barber_id')::UUID;

  INSERT INTO profiles (id, full_name, role, barber_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    v_role,
    v_barber_id
  );

  IF v_barber_id IS NOT NULL THEN
    UPDATE barbers SET user_id = NEW.id WHERE id = v_barber_id;
  END IF;

  RETURN NEW;
END;
$$;

-- Admin creates barber login
CREATE OR REPLACE FUNCTION admin_create_barber_account(
  p_barber_id UUID,
  p_email TEXT,
  p_password TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_user_id UUID := gen_random_uuid();
  v_name TEXT;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem criar acessos';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email = p_email) THEN
    RAISE EXCEPTION 'E-mail já cadastrado';
  END IF;

  SELECT name INTO v_name FROM barbers WHERE id = p_barber_id;
  IF v_name IS NULL THEN
    RAISE EXCEPTION 'Barbeiro não encontrado';
  END IF;

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id, 'authenticated', 'authenticated', p_email,
    crypt(p_password, gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('full_name', v_name, 'role', 'barber', 'barber_id', p_barber_id::text),
    NOW(), NOW(), ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', p_email),
    'email', v_user_id::text, NOW(), NOW(), NOW()
  );

  UPDATE barbers SET user_id = v_user_id WHERE id = p_barber_id;
  UPDATE profiles SET role = 'barber', barber_id = p_barber_id, full_name = v_name WHERE id = v_user_id;

  RETURN v_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_create_barber_account TO authenticated;

-- Barber dashboard (no revenue)
CREATE OR REPLACE FUNCTION get_barber_dashboard_stats()
RETURNS JSON
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_barber_id UUID;
BEGIN
  v_barber_id := get_my_barber_id();
  IF v_barber_id IS NULL THEN
    RAISE EXCEPTION 'Barbeiro não vinculado';
  END IF;

  RETURN json_build_object(
    'today_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barber_id = v_barber_id AND appointment_date = CURRENT_DATE
        AND status NOT IN ('cancelled')
    ),
    'week_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barber_id = v_barber_id
        AND appointment_date >= CURRENT_DATE - 7
        AND status NOT IN ('cancelled')
    ),
    'pending_count', (
      SELECT COUNT(*) FROM appointments
      WHERE barber_id = v_barber_id AND status = 'pending'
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
BEGIN
  v_barber_id := get_my_barber_id();
  IF v_barber_id IS NULL THEN RAISE EXCEPTION 'Barbeiro não vinculado'; END IF;

  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT appointment_date AS date, COUNT(*) AS count
      FROM appointments
      WHERE barber_id = v_barber_id
        AND appointment_date >= CURRENT_DATE - p_days
        AND status NOT IN ('cancelled')
      GROUP BY appointment_date ORDER BY appointment_date
    ) t
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_barber_appointments_chart TO authenticated;

-- RLS: barbers read/update own row
DROP POLICY IF EXISTS barbers_barber_own ON barbers;
CREATE POLICY barbers_barber_own ON barbers FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY barbers_barber_update_own ON barbers FOR UPDATE USING (user_id = auth.uid());

-- Appointments: barber sees only own
DROP POLICY IF EXISTS appointments_barber_select ON appointments;
CREATE POLICY appointments_barber_select ON appointments FOR SELECT
  USING (is_staff_or_admin() OR barber_id = get_my_barber_id());

DROP POLICY IF EXISTS appointments_admin ON appointments;
CREATE POLICY appointments_admin ON appointments FOR ALL USING (is_admin());

DROP POLICY IF EXISTS appointments_barber_update ON appointments;
CREATE POLICY appointments_barber_update ON appointments FOR UPDATE
  USING (barber_id = get_my_barber_id())
  WITH CHECK (barber_id = get_my_barber_id());

-- Customers: barber sees customers from their appointments only
DROP POLICY IF EXISTS customers_admin ON customers;
CREATE POLICY customers_admin ON customers FOR ALL USING (is_admin());

DROP POLICY IF EXISTS customers_barber_read ON customers;
CREATE POLICY customers_barber_read ON customers FOR SELECT USING (
  is_admin() OR EXISTS (
    SELECT 1 FROM appointments a
    WHERE a.customer_id = customers.id AND a.barber_id = get_my_barber_id()
  )
);

-- Profiles: barber read own
DROP POLICY IF EXISTS profiles_barber_own ON profiles;
CREATE POLICY profiles_barber_own ON profiles FOR SELECT USING (auth.uid() = id OR is_admin());
