-- Añadir columna avatar_url a la tabla clientes
ALTER TABLE clientes ADD COLUMN avatar_url TEXT;

-- Añadir comentario para documentar el campo
COMMENT ON COLUMN clientes.avatar_url IS 'URL de la foto de perfil del cliente almacenada en Vercel Blob';
