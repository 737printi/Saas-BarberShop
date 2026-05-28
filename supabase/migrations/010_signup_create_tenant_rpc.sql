-- Signup RPC: creates barbershop + settings and assigns current user as admin of that tenant.

CREATE OR REPLACE FUNCTION create_barbershop_and_admin(
  p_name TEXT,
  p_slug TEXT,
  p_full_name TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_user_id UUID;
  v_shop_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Precisa estar autenticado';
  END IF;

  -- create tenant
  INSERT INTO barbershops (name, slug)
  VALUES (p_name, p_slug)
  RETURNING id INTO v_shop_id;

  -- settings default
  INSERT INTO barbershop_settings (barbershop_id, name, slug)
  VALUES (v_shop_id, p_name, p_slug);

  -- ensure profile exists then assign tenant + role
  INSERT INTO profiles (id, full_name, role, barbershop_id)
  VALUES (v_user_id, COALESCE(p_full_name, ''), 'admin', v_shop_id)
  ON CONFLICT (id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        role = 'admin',
        barbershop_id = EXCLUDED.barbershop_id,
        updated_at = now();

  RETURN v_shop_id;
END;
$$;

GRANT EXECUTE ON FUNCTION create_barbershop_and_admin(TEXT, TEXT, TEXT) TO authenticated;

