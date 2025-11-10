DROP TABLE IF EXISTS parking_records CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS vehicle_types CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'user')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    
    CONSTRAINT username_min_length CHECK (LENGTH(username) >= 3),
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

COMMENT ON TABLE users IS 'Usuarios del sistema con roles de admin y user';
COMMENT ON COLUMN users.role IS 'admin: puede gestionar usuarios, user: solo operaciones basicas';
COMMENT ON COLUMN users.is_active IS 'false indica que un usuario esta bloqueado o inactivo';

CREATE TABLE vehicle_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    hourly_rate DECIMAL(10,2) NOT NULL,
    is_exempt BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT positive_rate CHECK (hourly_rate >= 0)
);

COMMENT ON TABLE vehicle_types IS 'Catalogo de tipos de vehiculos con sus tarifas';
COMMENT ON COLUMN vehicle_types.is_exempt IS 'true para vehículos que no pagan tarifa';

INSERT INTO vehicle_types (name, description, hourly_rate, is_exempt) VALUES
('AUTO', 'Vehiculo automovil estandar', 15.00, false),
('MOTOCICLETA', 'Motocicleta o bicicleta motorizada', 0.00, true),
('ESPECIAL', 'Vehiculo especial con tarifa reducida', 5.00, false);

CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    vehicle_type_id INTEGER NOT NULL REFERENCES vehicle_types(id),
    owner_name VARCHAR(100),
    owner_phone VARCHAR(20),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT plate_format CHECK (UPPER(plate_number) = plate_number AND plate_number ~ '^[A-Z0-9-]+$')
);

CREATE INDEX idx_vehicles_plate ON vehicles(plate_number);
CREATE INDEX idx_vehicles_type ON vehicles(vehicle_type_id);

COMMENT ON TABLE vehicles IS 'Vehiculos que han ingresado al sistema';
COMMENT ON COLUMN vehicles.plate_number IS 'Numero de placa en mayusculas';

CREATE TABLE parking_records (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
    entry_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMP,
    hours_charged INTEGER,
    total_amount DECIMAL(10,2),
    hourly_rate DECIMAL(10,2),
    registered_by INTEGER NOT NULL REFERENCES users(id),
    completed_by INTEGER REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_exit_time CHECK (exit_time IS NULL OR exit_time > entry_time),
    CONSTRAINT positive_hours CHECK (hours_charged IS NULL OR hours_charged > 0),
    CONSTRAINT positive_amount CHECK (total_amount IS NULL OR total_amount >= 0),
    CONSTRAINT completed_fields CHECK (
        (status = 'active' AND exit_time IS NULL AND hours_charged IS NULL AND total_amount IS NULL)
        OR
        (status = 'completed' AND exit_time IS NOT NULL AND hours_charged IS NOT NULL AND total_amount IS NOT NULL)
        OR
        (status = 'cancelled')
    )
);

CREATE INDEX idx_parking_vehicle ON parking_records(vehicle_id);
CREATE INDEX idx_parking_status ON parking_records(status);
CREATE INDEX idx_parking_entry_time ON parking_records(entry_time);
CREATE INDEX idx_parking_exit_time ON parking_records(exit_time);
CREATE INDEX idx_parking_registered_by ON parking_records(registered_by);

COMMENT ON TABLE parking_records IS 'Historial de entradas y salidas del estacionamiento';
COMMENT ON COLUMN parking_records.status IS 'active: vehiculo en estacionamiento, completed: ya salio, cancelled: registro cancelado';


CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vehicles_updated_at
    BEFORE UPDATE ON vehicles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parking_records_updated_at
    BEFORE UPDATE ON parking_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE VIEW active_parking_view AS
SELECT 
    pr.id,
    pr.vehicle_id,
    v.plate_number,
    vt.name as vehicle_type,
    vt.hourly_rate,
    vt.is_exempt,
    pr.entry_time,
    EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - pr.entry_time))/3600 as hours_elapsed,
    CEIL(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - pr.entry_time))/3600) as hours_to_charge,
    CASE 
        WHEN vt.is_exempt THEN 0
        ELSE CEIL(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - pr.entry_time))/3600) * vt.hourly_rate
    END as estimated_amount,
    u.username as registered_by_user,
    pr.notes,
    pr.created_at
FROM parking_records pr
JOIN vehicles v ON pr.vehicle_id = v.id
JOIN vehicle_types vt ON v.vehicle_type_id = vt.id
JOIN users u ON pr.registered_by = u.id
WHERE pr.status = 'active'
ORDER BY pr.entry_time DESC;

COMMENT ON VIEW active_parking_view IS 'Vehiculos actualmente en el estacionamiento con calculo de tiempo y monto estimado';

CREATE OR REPLACE VIEW parking_history_view AS
SELECT 
    pr.id,
    v.plate_number,
    vt.name as vehicle_type,
    v.owner_name,
    pr.entry_time,
    pr.exit_time,
    pr.hours_charged,
    pr.hourly_rate,
    pr.total_amount,
    pr.status,
    u1.username as registered_by,
    u2.username as completed_by,
    pr.notes,
    pr.created_at
FROM parking_records pr
JOIN vehicles v ON pr.vehicle_id = v.id
JOIN vehicle_types vt ON v.vehicle_type_id = vt.id
JOIN users u1 ON pr.registered_by = u1.id
LEFT JOIN users u2 ON pr.completed_by = u2.id
ORDER BY pr.created_at DESC;

COMMENT ON VIEW parking_history_view IS 'Historial completo de todos los registros de estacionamiento';

CREATE OR REPLACE FUNCTION check_vehicle_already_parked(p_vehicle_id INTEGER)
RETURNS BOOLEAN AS $$
DECLARE
    active_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO active_count
    FROM parking_records
    WHERE vehicle_id = p_vehicle_id
    AND status = 'active';
    
    RETURN active_count > 0;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION check_vehicle_already_parked IS 'Verifica si un vehículo tiene un registro activo en el estacionamiento';



DO $$
BEGIN
    RAISE NOTICE 'Schema de base de datos creado exitosamente';
    RAISE NOTICE 'Tablas creadas: users, vehicle_types, vehicles, parking_records';
    RAISE NOTICE ' Vistas creadas: active_parking_view, parking_history_view';
    RAISE NOTICE 'Funciones creadas: update_updated_at_column, check_vehicle_already_parked';
    RAISE NOTICE 'Tipos de vehículos iniciales insertados';
END $$;