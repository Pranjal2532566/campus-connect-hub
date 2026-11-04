-- Close the open profile read: a signed-in user can read only their own profile
DROP POLICY IF EXISTS "profiles readable by authenticated" ON public.profiles;
CREATE POLICY "own profile readable"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Bind item-photo reads to the file owner (admins included) instead of
-- letting anyone with an account download every file in the bucket.
-- Public viewers of approved items get short-lived signed URLs through the
-- server route /api/public/item-photo, which signs only photos attached to
-- an approved item.
DROP POLICY IF EXISTS "item photos readable" ON storage.objects;
CREATE POLICY "item photos readable by owner"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'item-photos'
    AND (
      owner_id = (SELECT auth.uid()::text)
      OR public.has_role((SELECT auth.uid()), 'admin'::app_role)
    )
  );