-- Ensure admin_create_barber_account respects tenant isolation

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
  v_shop_id UUID;
BEGIN
  IF NOT is_barbershop_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem criar acessos';
  END IF;

  v_shop_id := get_my_barbershop_id();
  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'Tenant não definido';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email = p_email) THEN
    RAISE EXCEPTION 'E-mail já cadastrado';
  END IF;

  SELECT name INTO v_name FROM barbers WHERE id = p_barber_id AND barbershop_id = v_shop_id;
  IF v_name IS NULL THEN
    RAISE EXCEPTION 'Barbeiro não encontrado';
  END IF;

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, email_change, phone_change, recovery_token,
    email_change_token_new, reauthentication_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id, 'authenticated', 'authenticated', p_email,
    crypt(p_password, gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object(
      'full_name', v_name,
      'role', 'barber',
      'barber_id', p_barber_id::text,
      'barbershop_id', v_shop_id::text
    ),
    NOW(), NOW(),
    '', '', '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', p_email),
    'email', v_user_id::text, NOW(), NOW(), NOW()
  );

  UPDATE barbers SET user_id = v_user_id WHERE id = p_barber_id AND barbershop_id = v_shop_id;

  -- profile may be created by handle_new_user; ensure tenant assignment regardless
  INSERT INTO profiles (id, full_name, role, barber_id, barbershop_id)
  VALUES (v_user_id, v_name, 'barber', p_barber_id, v_shop_id)
  ON CONFLICT (id) DO UPDATE
    SET role = 'barber',
        barber_id = p_barber_id,
        barbershop_id = v_shop_id,
        full_name = v_name,
        updated_at = now();

  RETURN v_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_create_barber_account(UUID, TEXT, TEXT) TO authenticated;

