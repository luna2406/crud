-- Configurar Row Level Security (RLS) para las tablas existentes

-- Habilitar RLS en la tabla profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla profiles
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_delete_own" ON profiles
  FOR DELETE USING (auth.uid() = id);

-- Habilitar RLS en la tabla clientes
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla clientes
CREATE POLICY "clientes_select_own" ON clientes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "clientes_insert_own" ON clientes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "clientes_update_own" ON clientes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "clientes_delete_own" ON clientes
  FOR DELETE USING (auth.uid() = user_id);

-- Habilitar RLS en la tabla documentos
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla documentos
CREATE POLICY "documentos_select_own" ON documentos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "documentos_insert_own" ON documentos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "documentos_update_own" ON documentos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "documentos_delete_own" ON documentos
  FOR DELETE USING (auth.uid() = user_id);
