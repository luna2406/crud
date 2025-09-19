-- Crear tabla de planes de suscripción
CREATE TABLE IF NOT EXISTS planes_suscripcion (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL,
  duracion_dias INTEGER NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  descripcion TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insertar los planes predefinidos
INSERT INTO planes_suscripcion (nombre, duracion_dias, precio, descripcion) VALUES
('Semanal', 7, 15.00, 'Plan semanal - Clientes ilimitados por 7 días'),
('Quincenal', 15, 30.00, 'Plan quincenal - Clientes ilimitados por 15 días'),
('Mensual', 30, 60.00, 'Plan mensual - Clientes ilimitados por 30 días')
ON CONFLICT DO NOTHING;

-- Crear tabla de suscripciones de usuarios
CREATE TABLE IF NOT EXISTS suscripciones_usuario (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES planes_suscripcion(id) ON DELETE CASCADE,
  fecha_inicio TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  fecha_fin TIMESTAMP WITH TIME ZONE NOT NULL,
  estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'activa', 'expirada', 'cancelada')),
  comprobante_pago TEXT,
  metodo_pago VARCHAR(20) DEFAULT 'yape',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_suscripciones_user_id ON suscripciones_usuario(user_id);
CREATE INDEX IF NOT EXISTS idx_suscripciones_estado ON suscripciones_usuario(estado);
CREATE INDEX IF NOT EXISTS idx_suscripciones_fecha_fin ON suscripciones_usuario(fecha_fin);

-- Crear función para verificar si un usuario tiene suscripción activa
CREATE OR REPLACE FUNCTION tiene_suscripcion_activa(usuario_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM suscripciones_usuario 
    WHERE user_id = usuario_id 
    AND estado = 'activa' 
    AND fecha_fin > timezone('utc'::text, now())
  );
END;
$$ LANGUAGE plpgsql;

-- Crear función para obtener el límite de clientes de un usuario
CREATE OR REPLACE FUNCTION obtener_limite_clientes(usuario_id UUID)
RETURNS INTEGER AS $$
BEGIN
  IF tiene_suscripcion_activa(usuario_id) THEN
    RETURN -1; -- Sin límite
  ELSE
    RETURN 2; -- Límite gratuito
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Habilitar RLS en las nuevas tablas
ALTER TABLE planes_suscripcion ENABLE ROW LEVEL SECURITY;
ALTER TABLE suscripciones_usuario ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para planes_suscripcion (solo lectura para usuarios autenticados)
CREATE POLICY "Los usuarios pueden ver los planes" ON planes_suscripcion
  FOR SELECT TO authenticated USING (activo = true);

-- Políticas RLS para suscripciones_usuario
CREATE POLICY "Los usuarios pueden ver sus propias suscripciones" ON suscripciones_usuario
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden crear sus propias suscripciones" ON suscripciones_usuario
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden actualizar sus propias suscripciones" ON suscripciones_usuario
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);
