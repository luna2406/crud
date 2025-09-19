-- Habilitar Row Level Security en todas las tablas
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla clientes
CREATE POLICY "clientes_select_own" ON clientes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "clientes_insert_own" ON clientes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "clientes_update_own" ON clientes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "clientes_delete_own" ON clientes FOR DELETE USING (auth.uid() = user_id);

-- Políticas para la tabla documentos
CREATE POLICY "documentos_select_own" ON documentos FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "documentos_insert_own" ON documentos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "documentos_update_own" ON documentos FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "documentos_delete_own" ON documentos FOR DELETE USING (auth.uid() = user_id);

-- Políticas para la tabla profiles
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE USING (auth.uid() = id);

-- Comentarios para documentar las políticas
COMMENT ON POLICY "clientes_select_own" ON clientes IS 'Los usuarios solo pueden ver sus propios clientes';
COMMENT ON POLICY "clientes_insert_own" ON clientes IS 'Los usuarios solo pueden crear clientes para sí mismos';
COMMENT ON POLICY "clientes_update_own" ON clientes IS 'Los usuarios solo pueden actualizar sus propios clientes';
COMMENT ON POLICY "clientes_delete_own" ON clientes IS 'Los usuarios solo pueden eliminar sus propios clientes';

COMMENT ON POLICY "documentos_select_own" ON documentos IS 'Los usuarios solo pueden ver sus propios documentos';
COMMENT ON POLICY "documentos_insert_own" ON documentos IS 'Los usuarios solo pueden crear documentos para sí mismos';
COMMENT ON POLICY "documentos_update_own" ON documentos IS 'Los usuarios solo pueden actualizar sus propios documentos';
COMMENT ON POLICY "documentos_delete_own" ON documentos IS 'Los usuarios solo pueden eliminar sus propios documentos';

COMMENT ON POLICY "profiles_select_own" ON profiles IS 'Los usuarios solo pueden ver su propio perfil';
COMMENT ON POLICY "profiles_insert_own" ON profiles IS 'Los usuarios solo pueden crear su propio perfil';
COMMENT ON POLICY "profiles_update_own" ON profiles IS 'Los usuarios solo pueden actualizar su propio perfil';
COMMENT ON POLICY "profiles_delete_own" ON profiles IS 'Los usuarios solo pueden eliminar su propio perfil';
