-- Corrige usuários com campos NULL que quebram login do GoTrue
UPDATE auth.users
SET
  email_change = COALESCE(email_change, ''),
  phone_change = COALESCE(phone_change, ''),
  recovery_token = COALESCE(recovery_token, ''),
  confirmation_token = COALESCE(confirmation_token, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  reauthentication_token = COALESCE(reauthentication_token, ''),
  email_confirmed_at = COALESCE(email_confirmed_at, NOW())
WHERE email_change IS NULL
   OR recovery_token IS NULL
   OR email_change_token_new IS NULL
   OR email_confirmed_at IS NULL;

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
    email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new,
    email_change_token_current, phone_change, email_change, reauthentication_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id, 'authenticated', 'authenticated', p_email,
    crypt(p_password, gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('full_name', v_name, 'role', 'barber', 'barber_id', p_barber_id::text),
    NOW(), NOW(),
    '', '', '', '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', p_email, 'email_verified', true),
    'email', p_email,
    NOW(), NOW(), NOW()
  );

  UPDATE barbers SET user_id = v_user_id WHERE id = p_barber_id;

  INSERT INTO profiles (id, full_name, role, barber_id)
  VALUES (v_user_id, v_name, 'barber', p_barber_id)
  ON CONFLICT (id) DO UPDATE SET role = 'barber', barber_id = p_barber_id, full_name = v_name;

  RETURN v_user_id;
END;
$$;
