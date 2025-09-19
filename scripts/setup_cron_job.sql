-- Crear extensión pg_cron si no existe (solo si tienes permisos de superusuario)
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Función para ejecutar la expiración de suscripciones automáticamente
-- Esta función se puede llamar desde un cron job externo o desde la aplicación
CREATE OR REPLACE FUNCTION auto_expire_subscriptions()
RETURNS TABLE(expired_count INTEGER, message TEXT) AS $$
DECLARE
  count_expired INTEGER;
BEGIN
  -- Expirar suscripciones que han vencido
  UPDATE suscripciones_usuario 
  SET estado = 'expirada',
      updated_at = timezone('utc'::text, now())
  WHERE estado = 'activa' 
  AND fecha_fin <= timezone('utc'::text, now());
  
  GET DIAGNOSTICS count_expired = ROW_COUNT;
  
  -- Log de la operación
  INSERT INTO subscription_logs (operation, count_affected, created_at)
  VALUES ('auto_expire', count_expired, timezone('utc'::text, now()));
  
  RETURN QUERY SELECT count_expired, 
    CASE 
      WHEN count_expired > 0 THEN format('Se expiraron %s suscripciones automáticamente', count_expired)
      ELSE 'No hay suscripciones para expirar'
    END;
END;
$$ LANGUAGE plpgsql;

-- Crear tabla de logs para las operaciones automáticas
CREATE TABLE IF NOT EXISTS subscription_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  operation VARCHAR(50) NOT NULL,
  count_affected INTEGER DEFAULT 0,
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS en la tabla de logs
ALTER TABLE subscription_logs ENABLE ROW LEVEL SECURITY;

-- Solo administradores pueden ver los logs (opcional)
CREATE POLICY "Solo administradores pueden ver logs" ON subscription_logs
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.email = 'cesar10_52@hotmail.com'
    )
  );

-- Programar la ejecución automática cada hora (requiere pg_cron)
-- SELECT cron.schedule('expire-subscriptions', '0 * * * *', 'SELECT auto_expire_subscriptions();');

-- Alternativa: crear una función que se puede llamar desde la aplicación
CREATE OR REPLACE FUNCTION check_and_expire_subscriptions()
RETURNS JSON AS $$
DECLARE
  result RECORD;
BEGIN
  SELECT * INTO result FROM auto_expire_subscriptions();
  
  RETURN json_build_object(
    'success', true,
    'expired_count', result.expired_count,
    'message', result.message,
    'timestamp', timezone('utc'::text, now())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
