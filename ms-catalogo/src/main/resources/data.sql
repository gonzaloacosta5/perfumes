-- 1. 3 perfumes base 
INSERT INTO perfume (id, name, brand, profile, price, top_notes, heart_notes, base_notes, occasions, projection, duration, gender, stock) 
VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Bleu de Chanel', 'Chanel', 'Amaderado Aromático', 150.0, 'Pomelo, Limón, Menta', 'Jengibre, Nuez Moscada, Jazmín', 'Incienso, Cedro, Sándalo', 'Versátil, Oficina, Citas', 'Moderada a Fuerte', '8-10 horas', 'Masculino', 10),
('b1f11c99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Sauvage', 'Dior', 'Fougère Aromático', 140.0, 'Bergamota, Pimienta de Sichuan', 'Lavanda, Pimienta Rosa, Vetiver', 'Ambroxan, Cedro, Ládano', 'Casual, Salidas nocturnas', 'Muy Fuerte', '10+ horas', 'Masculino', 5),
('c2f22c99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Boss Bottled Intense', 'Hugo Boss', 'Amaderado Especiado', 110.0, 'Manzana verde, Toronja, Pomelo', 'Canela, Clavos de olor, Geranio', 'Vainilla, Tonka, Sándalo', 'Oficina, Otoño/Invierno, Citas', 'Fuerte', '12+ horas', 'Masculino', 0)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock;

-- 2. Temporadas de uso para cada perfume
INSERT INTO perfume_seasons (perfume_id, seasons) 
VALUES
-- Temporadas para Bleu de Chanel
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Primavera'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Verano'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Otoño'),
-- Temporadas para Dior Sauvage
('b1f11c99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Primavera'),
('b1f11c99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Verano'),
-- Temporadas para Boss Bottled
('c2f22c99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Otoño'),
('c2f22c99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Invierno')
ON CONFLICT DO NOTHING;