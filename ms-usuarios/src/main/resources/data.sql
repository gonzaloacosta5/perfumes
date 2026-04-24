-- Usuario para testear empleado/admin
INSERT INTO users (name, last_name, email, password, phone, address, role)
VALUES (
    'Gonzalo', 
    'Admin', 
    'admin@luxefragrances.com', 
    'admin123', 
    '+54 11 0000-0000', 
    'Oficina Central', 
    'EMPLOYEE'
)
ON CONFLICT (email) DO NOTHING;