
CREATE POLICY "item photos readable" ON storage.objects FOR SELECT
  USING (bucket_id = 'item-photos');
CREATE POLICY "upload own item photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'item-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "delete own item photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'item-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
