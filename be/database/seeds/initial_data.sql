DO $$
BEGIN
    RAISE NOTICE 'Iniciando carga de datos de prueba...';
END $$;

INSERT INTO users (username, email, password_hash, role, is_active) VALUES
('admin', 'admin@parking.com', '$2b$10$r/aGdOM3nOUQyaXz/QCGNOqaFBbtkfNvGVIMHspeJhtIi/GhnQHHm', 'admin', true)
ON CONFLICT (username) DO NOTHING;

INSERT INTO users (username, email, password_hash, role, is_active, created_by) VALUES
('guardia1', 'guardia1@parking.com', '$2b$10$GLBmTA0D4mw0NCcsRnEl9OugO2pyOGZ5k9mCVrjSTr3xOrMueGn6O', 'user', true, 1),
('guardia2', 'guardia2@parking.com', '$2b$10$GLBmTA0D4mw0NCcsRnEl9OugO2pyOGZ5k9mCVrjSTr3xOrMueGn6O', 'user', true, 1),
('guardia3', 'guardia3@parking.com', '$2b$10$GLBmTA0D4mw0NCcsRnEl9OugO2pyOGZ5k9mCVrjSTr3xOrMueGn6O', 'user', false, 1) 
ON CONFLICT (username) DO NOTHING;

INSERT INTO vehicles (plate_number, vehicle_type_id, owner_name, owner_phone, notes) VALUES
-- Autos estándar
('ABC123', 1, 'Juan Perez', '555-0101', 'Cliente frecuente'),
('XYZ789', 1, 'Maria Garcia', '555-0102', NULL),
('DEF456', 1, 'Carlos Lopez', '555-0103', 'Pago con tarjeta'),
-- Motocicletas
('MOTO45', 2, 'Ana Martinez', '555-0104', NULL),
('MOTO67', 2, 'Luis Rodriguez', '555-0105', NULL),
-- Vehículos especiales
('ESP001', 3, 'Empresa Prueba', '555-0106', 'Vehículo de empresa con convenio'),
('ESP002', 3, 'Gobierno Municipal', '555-0107', 'Vehículo oficial')
ON CONFLICT (plate_number) DO NOTHING;

INSERT INTO parking_records (
    vehicle_id, 
    entry_time, 
    exit_time, 
    hours_charged, 
    total_amount, 
    hourly_rate,
    registered_by, 
    completed_by,
    status,
    notes
) VALUES
-- Registro de ayer - Auto estándar (2 horas)
(
    1, 
    CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '3 hours',
    CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '1 hour',
    2,
    30.00,
    15.00,
    2,
    2,
    'completed',
    'Sin incidentes'
),
-- Registro de ayer - Motocicleta 
(
    4,
    CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '2 hours',
    CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '30 minutes',
    2,
    0.00,
    0.00,
    2,
    2,
    'completed',
    'Motocicleta exenta'
),
-- Registro de hoy - Vehículo especial (
(
    6,
    CURRENT_TIMESTAMP - INTERVAL '4 hours',
    CURRENT_TIMESTAMP - INTERVAL '1 hour',
    3,
    15.00,
    5.00,
    2,
    2,
    'completed',
    NULL
);

-- Registros activos (vehículos actualmente estacionados)
INSERT INTO parking_records (
    vehicle_id,
    entry_time,
    registered_by,
    status
) VALUES
-- Auto que entró hace 30 minutos
(2, CURRENT_TIMESTAMP - INTERVAL '30 minutes', 2, 'active'),
-- Motocicleta que entró hace 1 hora
(5, CURRENT_TIMESTAMP - INTERVAL '1 hour', 2, 'active'),
-- Vehículo especial que entró hace 2 horas
(7, CURRENT_TIMESTAMP - INTERVAL '2 hours', 2, 'active');


DO $$
DECLARE
    user_count INTEGER;
    vehicle_count INTEGER;
    active_count INTEGER;
    completed_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO user_count FROM users;
    SELECT COUNT(*) INTO vehicle_count FROM vehicles;
    SELECT COUNT(*) INTO active_count FROM parking_records WHERE status = 'active';
    SELECT COUNT(*) INTO completed_count FROM parking_records WHERE status = 'completed';
    
    RAISE NOTICE 'Datos de prueba cargados exitosamente';
    RAISE NOTICE 'Usuarios creados: %', user_count;
    RAISE NOTICE 'Vehiculos registrados: %', vehicle_count;
    RAISE NOTICE 'Registros activos: %', active_count;
    RAISE NOTICE 'Registros completados: %', completed_count;
END $$;