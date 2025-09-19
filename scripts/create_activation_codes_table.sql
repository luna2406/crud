-- Crear tabla de códigos de activación
CREATE TABLE IF NOT EXISTS activation_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code VARCHAR(20) UNIQUE NOT NULL,
  plan_type VARCHAR(20) NOT NULL CHECK (plan_type IN ('semanal', 'quincenal', 'mensual')),
  duration_days INTEGER NOT NULL,
  used BOOLEAN DEFAULT false,
  used_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_activation_codes_code ON activation_codes(code);
CREATE INDEX IF NOT EXISTS idx_activation_codes_used ON activation_codes(used);
CREATE INDEX IF NOT EXISTS idx_activation_codes_plan_type ON activation_codes(plan_type);

-- Habilitar RLS
ALTER TABLE activation_codes ENABLE ROW LEVEL SECURITY;

-- Política RLS para códigos de activación (solo usuarios autenticados pueden usarlos)
CREATE POLICY "Los usuarios pueden usar códigos de activación" ON activation_codes
  FOR SELECT TO authenticated USING (NOT used OR used_by = auth.uid());

CREATE POLICY "Los usuarios pueden actualizar códigos que usan" ON activation_codes
  FOR UPDATE TO authenticated USING (NOT used) WITH CHECK (used_by = auth.uid());

-- Función para validar y usar un código de activación
CREATE OR REPLACE FUNCTION validate_and_use_activation_code(
  codigo VARCHAR(20),
  usuario_id UUID
)
RETURNS JSON AS $$
DECLARE
  codigo_record activation_codes%ROWTYPE;
  nueva_fecha_fin TIMESTAMP WITH TIME ZONE;
  suscripcion_existente suscripciones_usuario%ROWTYPE;
BEGIN
  -- Buscar el código
  SELECT * INTO codigo_record 
  FROM activation_codes 
  WHERE code = codigo AND NOT used;
  
  -- Verificar si el código existe y no está usado
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'message', 'Código inválido o ya utilizado');
  END IF;
  
  -- Verificar si el código ha expirado (si tiene fecha de expiración)
  IF codigo_record.expires_at IS NOT NULL AND codigo_record.expires_at < timezone('utc'::text, now()) THEN
    RETURN json_build_object('success', false, 'message', 'El código ha expirado');
  END IF;
  
  -- Calcular nueva fecha de fin
  nueva_fecha_fin := timezone('utc'::text, now()) + (codigo_record.duration_days || ' days')::INTERVAL;
  
  -- Verificar si el usuario ya tiene una suscripción activa
  SELECT * INTO suscripcion_existente
  FROM suscripciones_usuario 
  WHERE user_id = usuario_id 
  AND estado = 'activa' 
  AND fecha_fin > timezone('utc'::text, now())
  ORDER BY fecha_fin DESC
  LIMIT 1;
  
  -- Si tiene suscripción activa, extender desde la fecha actual de fin
  IF FOUND THEN
    nueva_fecha_fin := suscripcion_existente.fecha_fin + (codigo_record.duration_days || ' days')::INTERVAL;
    
    -- Actualizar la suscripción existente
    UPDATE suscripciones_usuario 
    SET fecha_fin = nueva_fecha_fin,
        updated_at = timezone('utc'::text, now())
    WHERE id = suscripcion_existente.id;
  ELSE
    -- Crear nueva suscripción
    INSERT INTO suscripciones_usuario (
      user_id, 
      plan_id, 
      fecha_inicio, 
      fecha_fin, 
      estado, 
      metodo_pago
    ) 
    SELECT 
      usuario_id,
      p.id,
      timezone('utc'::text, now()),
      nueva_fecha_fin,
      'activa',
      'codigo_activacion'
    FROM planes_suscripcion p 
    WHERE p.nombre = INITCAP(codigo_record.plan_type)
    LIMIT 1;
  END IF;
  
  -- Marcar el código como usado
  UPDATE activation_codes 
  SET used = true, 
      used_by = usuario_id, 
      used_at = timezone('utc'::text, now())
  WHERE id = codigo_record.id;
  
  RETURN json_build_object(
    'success', true, 
    'message', 'Código activado correctamente',
    'plan_type', codigo_record.plan_type,
    'duration_days', codigo_record.duration_days,
    'valid_until', nueva_fecha_fin
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para expirar suscripciones automáticamente
CREATE OR REPLACE FUNCTION expire_subscriptions()
RETURNS INTEGER AS $$
DECLARE
  expired_count INTEGER;
BEGIN
  UPDATE suscripciones_usuario 
  SET estado = 'expirada',
      updated_at = timezone('utc'::text, now())
  WHERE estado = 'activa' 
  AND fecha_fin <= timezone('utc'::text, now());
  
  GET DIAGNOSTICS expired_count = ROW_COUNT;
  RETURN expired_count;
END;
$$ LANGUAGE plpgsql;

-- Insertar algunos códigos de ejemplo (opcional - puedes eliminar esto)
INSERT INTO activation_codes (code, plan_type, duration_days) VALUES
('DEMO7DIAS', 'semanal', 7),
('DEMO15DIAS', 'quincenal', 15),
('DEMO30DIAS', 'mensual', 30)
ON CONFLICT (code) DO NOTHING;
