-- Crear bucket para documentos si no existe
INSERT INTO storage.buckets (id, name, public)
VALUES ('documentos', 'documentos', true)
ON CONFLICT (id) DO NOTHING;

-- Configurar políticas de storage para el bucket documentos
CREATE POLICY "documentos_bucket_select" ON storage.objects
  FOR SELECT USING (bucket_id = 'documentos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "documentos_bucket_insert" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'documentos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "documentos_bucket_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'documentos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "documentos_bucket_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'documentos' AND auth.uid()::text = (storage.foldername(name))[1]);
