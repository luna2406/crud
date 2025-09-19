-- Script para generar códigos de activación
-- Este script debe ser ejecutado por un administrador para generar códigos

-- Función para generar códigos de activación aleatorios
CREATE OR REPLACE FUNCTION generate_activation_code()
RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    result TEXT := '';
    i INTEGER;
BEGIN
    FOR i IN 1..8 LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Generar códigos de activación para diferentes planes
-- Plan Semanal (7 días) - 10 códigos
INSERT INTO codigos_activacion (codigo, plan_id, duracion_dias, creado_por)
SELECT 
    generate_activation_code(),
    (SELECT id FROM planes_suscripcion WHERE nombre = 'Semanal' LIMIT 1),
    7,
    'admin'
FROM generate_series(1, 10);

-- Plan Quincenal (15 días) - 10 códigos  
INSERT INTO codigos_activacion (codigo, plan_id, duracion_dias, creado_por)
SELECT 
    generate_activation_code(),
    (SELECT id FROM planes_suscripcion WHERE nombre = 'Quincenal' LIMIT 1),
    15,
    'admin'
FROM generate_series(1, 10);

-- Plan Mensual (30 días) - 10 códigos
INSERT INTO codigos_activacion (codigo, plan_id, duracion_dias, creado_por)
SELECT 
    generate_activation_code(),
    (SELECT id FROM planes_suscripcion WHERE nombre = 'Mensual' LIMIT 1),
    30,
    'admin'
FROM generate_series(1, 10);

-- Verificar códigos generados
SELECT 
    ca.codigo,
    ps.nombre as plan_nombre,
    ca.duracion_dias,
    ca.estado,
    ca.created_at
FROM codigos_activacion ca
JOIN planes_suscripcion ps ON ca.plan_id = ps.id
WHERE ca.estado = 'disponible'
ORDER BY ps.nombre, ca.created_at DESC;

-- Función para generar más códigos cuando sea necesario
CREATE OR REPLACE FUNCTION generar_codigos_batch(
    plan_nombre TEXT,
    cantidad INTEGER DEFAULT 5
)
RETURNS TABLE(codigo TEXT, plan TEXT, duracion INTEGER) AS $$
DECLARE
    plan_record RECORD;
BEGIN
    -- Obtener información del plan
    SELECT id, nombre, duracion_dias 
    INTO plan_record
    FROM planes_suscripcion 
    WHERE nombre = plan_nombre;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Plan % no encontrado', plan_nombre;
    END IF;
    
    -- Generar códigos
    INSERT INTO codigos_activacion (codigo, plan_id, duracion_dias, creado_por)
    SELECT 
        generate_activation_code(),
        plan_record.id,
        plan_record.duracion_dias,
        'admin'
    FROM generate_series(1, cantidad);
    
    -- Retornar códigos generados
    RETURN QUERY
    SELECT 
        ca.codigo,
        plan_record.nombre,
        ca.duracion_dias
    FROM codigos_activacion ca
    WHERE ca.plan_id = plan_record.id 
    AND ca.estado = 'disponible'
    ORDER BY ca.created_at DESC
    LIMIT cantidad;
END;
$$ LANGUAGE plpgsql;

-- Ejemplo de uso:
-- SELECT * FROM generar_codigos_batch('Mensual', 5);
