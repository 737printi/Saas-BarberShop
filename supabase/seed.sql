-- Seed data for Barbearia Premium (run after migrations, admin via Supabase Auth dashboard)

INSERT INTO barbershop_settings (name, slug, description, logo_url, banner_url, address, city, phone, whatsapp, email, instagram)
VALUES (
  'Barbearia Premium',
  'barbearia-premium',
  'A melhor experiência em cortes masculinos. Ambiente moderno, profissionais experientes e atendimento de excelência no coração da cidade.',
  'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1600&h=600&fit=crop',
  'Rua das Palmeiras, 123 - Centro',
  'São Paulo, SP',
  '(11) 3456-7890',
  '5511987654321',
  'contato@barbeariapremium.com.br',
  '@barbeariapremium'
);

INSERT INTO onboarding_state (completed, current_step) VALUES (true, 5);

-- Barbers
INSERT INTO barbers (id, name, photo_url, specialty, description, commission_rate, sort_order) VALUES
  ('a0000001-0000-4000-8000-000000000001', 'Ricardo Silva', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop', 'Cortes clássicos', 'Especialista em degradê e cortes tradicionais há 12 anos.', 45, 1),
  ('a0000001-0000-4000-8000-000000000002', 'Marcos Oliveira', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop', 'Barba e pigmentação', 'Mestre em barba desenhada e tratamentos capilares.', 42, 2),
  ('a0000001-0000-4000-8000-000000000003', 'Felipe Costa', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop', 'Cortes modernos', 'Referência em cortes contemporâneos e visagismo.', 40, 3),
  ('a0000001-0000-4000-8000-000000000004', 'André Santos', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop', 'Combo completo', 'Atendimento premium com foco em experiência completa.', 38, 4);

-- Schedules Mon-Sat for all barbers
INSERT INTO barber_schedules (barber_id, day_of_week, start_time, end_time)
SELECT b.id, d.dow, '09:00'::TIME, CASE WHEN d.dow = 6 THEN '17:00'::TIME ELSE '19:00'::TIME END
FROM barbers b
CROSS JOIN (SELECT generate_series(1, 6) AS dow) d;

-- Services
INSERT INTO services (id, name, description, duration_minutes, price, sort_order) VALUES
  ('b0000001-0000-4000-8000-000000000001', 'Corte', 'Corte masculino com acabamento premium', 30, 45.00, 1),
  ('b0000001-0000-4000-8000-000000000002', 'Barba', 'Barba completa com toalha quente', 25, 35.00, 2),
  ('b0000001-0000-4000-8000-000000000003', 'Corte + Barba', 'Combo completo corte e barba', 55, 70.00, 3),
  ('b0000001-0000-4000-8000-000000000004', 'Pigmentação', 'Pigmentação e retoque de barba/cabelo', 45, 80.00, 4),
  ('b0000001-0000-4000-8000-000000000005', 'Sobrancelha', 'Design de sobrancelha masculina', 15, 25.00, 5),
  ('b0000001-0000-4000-8000-000000000006', 'Outros', 'Serviços personalizados sob consulta', 30, 50.00, 6);

INSERT INTO services (name, description, duration_minutes, price, is_combo, sort_order) VALUES
  ('Hidratação Capilar', 'Tratamento hidratante profundo', 20, 30.00, false, 7);

-- Barber services (all barbers all main services)
INSERT INTO barber_services (barber_id, service_id)
SELECT b.id, s.id FROM barbers b CROSS JOIN services s WHERE s.sort_order <= 6;

-- Reviews
INSERT INTO reviews (customer_name, rating, comment, featured) VALUES
  ('João Pedro', 5, 'Melhor barbearia da região! Atendimento impecável e ambiente incrível.', true),
  ('Lucas Mendes', 5, 'Ricardo é um artista. Saí renovado e muito satisfeito.', true),
  ('Carlos Eduardo', 4, 'Agendamento online facilitou muito. Recomendo!', true),
  ('Bruno Alves', 5, 'Experiência premium de verdade. Voltarei sempre.', true),
  ('Thiago Rocha', 5, 'Barba perfeita com o Marcos. Profissionalismo nota 10.', false),
  ('Rafael Dias', 4, 'Ótimo custo-benefício e pontualidade.', false),
  ('Gustavo Lima', 5, 'Ambiente moderno e equipe muito atenciosa.', false),
  ('Diego Ferreira', 5, 'Agendei pelo celular em 2 minutos. Show!', false);

-- Gallery
INSERT INTO gallery_images (url, caption, sort_order) VALUES
  ('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800', 'Ambiente principal', 1),
  ('https://images.unsplash.com/photo-1622286342621-4bd786c244b8?w=800', 'Área de espera', 2),
  ('https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800', 'Estação de corte', 3),
  ('https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800', 'Detalhes premium', 4),
  ('https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800', 'Atendimento', 5),
  ('https://images.unsplash.com/photo-1593702275687-f8e402d1e547?w=800', 'Produtos exclusivos', 6);

-- Customers
INSERT INTO customers (id, name, phone, phone_normalized, email, vip, tags, visit_count, birthday) VALUES
  ('c0000001-0000-4000-8000-000000000001', 'João Pedro Silva', '(11) 98765-4321', '5511987654321', 'joao@email.com', true, ARRAY['VIP', 'frequente'], 8, '1990-05-15'),
  ('c0000001-0000-4000-8000-000000000002', 'Lucas Mendes', '(11) 97654-3210', '5511976543210', NULL, false, ARRAY['frequente'], 5, '1988-11-22'),
  ('c0000001-0000-4000-8000-000000000003', 'Carlos Eduardo', '(11) 96543-2109', '5511965432109', 'carlos@email.com', false, ARRAY['novo cliente'], 2, '1995-03-08'),
  ('c0000001-0000-4000-8000-000000000004', 'Bruno Alves', '(11) 95432-1098', '5511954321098', NULL, true, ARRAY['VIP'], 6, '1992-07-30'),
  ('c0000001-0000-4000-8000-000000000005', 'Thiago Rocha', '(11) 94321-0987', '5511943210987', 'thiago@email.com', false, ARRAY['frequente'], 4, '1987-12-01'),
  ('c0000001-0000-4000-8000-000000000006', 'Rafael Dias', '(11) 93210-9876', '5511932109876', NULL, false, ARRAY['atrasado'], 3, '1993-09-14'),
  ('c0000001-0000-4000-8000-000000000007', 'Gustavo Lima', '(11) 92109-8765', '5511921098765', NULL, false, ARRAY['novo cliente'], 1, '1998-01-20'),
  ('c0000001-0000-4000-8000-000000000008', 'Diego Ferreira', '(11) 91098-7654', '5511910987654', 'diego@email.com', false, '{}', 2, '1991-06-05'),
  ('c0000001-0000-4000-8000-000000000009', 'Pedro Henrique', '(11) 90987-6543', '5511909876543', NULL, false, ARRAY['frequente'], 7, '1989-04-18'),
  ('c0000001-0000-4000-8000-000000000010', 'Matheus Souza', '(11) 89876-5432', '5511898765432', NULL, false, '{}', 3, '1994-08-25'),
  ('c0000001-0000-4000-8000-000000000011', 'Felipe Martins', '(11) 88765-4321', '5511887654321', 'felipe@email.com', true, ARRAY['VIP', 'frequente'], 9, '1986-02-12'),
  ('c0000001-0000-4000-8000-000000000012', 'André Barbosa', '(11) 87654-3210', '5511876543210', NULL, false, ARRAY['novo cliente'], 1, '1997-10-03'),
  ('c0000001-0000-4000-8000-000000000013', 'Vinícius Campos', '(11) 86543-2109', '5511865432109', NULL, false, '{}', 2, '1990-11-28'),
  ('c0000001-0000-4000-8000-000000000014', 'Rodrigo Pires', '(11) 85432-1098', '5511854321098', 'rodrigo@email.com', false, ARRAY['frequente'], 4, '1985-05-07'),
  ('c0000001-0000-4000-8000-000000000015', 'Eduardo Nunes', '(11) 84321-0987', '5511843210987', NULL, false, '{}', 2, '1996-07-16');

-- Generate appointments (last 30 days + future)
DO $$
DECLARE
  i INT;
  v_date DATE;
  v_barber UUID;
  v_service UUID;
  v_customer UUID;
  v_hour TIME;
  v_status appointment_status;
  statuses appointment_status[] := ARRAY['confirmed', 'completed', 'completed', 'confirmed', 'cancelled', 'no_show', 'pending'];
BEGIN
  FOR i IN 1..80 LOOP
    v_date := CURRENT_DATE - (random() * 28)::INT + (CASE WHEN i > 60 THEN (random() * 14)::INT ELSE 0 END);
    SELECT id INTO v_barber FROM barbers ORDER BY random() LIMIT 1;
    SELECT id INTO v_service FROM services WHERE sort_order <= 6 ORDER BY random() LIMIT 1;
    SELECT id INTO v_customer FROM customers ORDER BY random() LIMIT 1;
    v_hour := (9 + floor(random() * 8))::TEXT || ':' || CASE WHEN random() > 0.5 THEN '00' ELSE '30' END;
    v_hour := v_hour::TIME;
    v_status := statuses[1 + floor(random() * array_length(statuses, 1))::INT];

    INSERT INTO appointments (code, customer_id, barber_id, service_id, appointment_date, start_time, end_time, status, source)
    SELECT
      'BB-SEED-' || lpad(i::TEXT, 4, '0'),
      v_customer, v_barber, v_service, v_date, v_hour,
      v_hour + (s.duration_minutes || ' minutes')::INTERVAL,
      v_status,
      CASE WHEN random() > 0.3 THEN 'public' ELSE 'admin' END
    FROM services s WHERE s.id = v_service
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

-- Today appointments
INSERT INTO appointments (code, customer_id, barber_id, service_id, appointment_date, start_time, end_time, status, source) VALUES
  ('BB-TODAY-001', 'c0000001-0000-4000-8000-000000000001', 'a0000001-0000-4000-8000-000000000001', 'b0000001-0000-4000-8000-000000000001', CURRENT_DATE, '09:00', '09:30', 'pending', 'admin'),
  ('BB-TODAY-002', 'c0000001-0000-4000-8000-000000000002', 'a0000001-0000-4000-8000-000000000002', 'b0000001-0000-4000-8000-000000000002', CURRENT_DATE, '11:00', '11:25', 'confirmed', 'admin'),
  ('BB-TODAY-003', 'c0000001-0000-4000-8000-000000000003', 'a0000001-0000-4000-8000-000000000003', 'b0000001-0000-4000-8000-000000000003', CURRENT_DATE, '14:00', '14:55', 'confirmed', 'public'),
  ('BB-TODAY-004', 'c0000001-0000-4000-8000-000000000004', 'a0000001-0000-4000-8000-000000000004', 'b0000001-0000-4000-8000-000000000001', CURRENT_DATE, '16:00', '16:30', 'confirmed', 'admin'),
  ('BB-TODAY-005', 'c0000001-0000-4000-8000-000000000005', 'a0000001-0000-4000-8000-000000000001', 'b0000001-0000-4000-8000-000000000003', CURRENT_DATE, '18:00', '18:55', 'confirmed', 'public');

