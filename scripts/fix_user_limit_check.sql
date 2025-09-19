-- Script para verificar y limpiar datos de usuarios si es necesario

-- Verificar cuántos usuarios hay en auth.users
SELECT COUNT(*) as total_auth_users FROM auth.users;

-- Verificar cuántos perfiles hay en profiles
SELECT COUNT(*) as total_profiles FROM profiles;

-- Limpiar perfiles huérfanos si los hay (opcional)
-- DELETE FROM profiles WHERE id NOT IN (SELECT id FROM auth.users);

-- Verificar que el trigger para crear perfiles funcione correctamente
-- Este trigger debería existir para crear automáticamente un perfil cuando se registra un usuario
