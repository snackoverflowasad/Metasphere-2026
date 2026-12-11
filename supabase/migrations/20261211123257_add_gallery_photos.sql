-- Edition-aware photo gallery metadata and publishing access.

CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES public.conference_editions(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  caption text,
  alt_text text NOT NULL CHECK (length(btrim(alt_text)) BETWEEN 1 AND 250),
  photo_date date,
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  status public.publication_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gallery_photos_image_path_valid CHECK (
    btrim(storage_path) ~* '^[0-9]{4}/[a-zA-Z0-9._-]+\.(png|jpe?g|webp)$'
  ),
  CONSTRAINT gallery_photos_caption_length CHECK (
    caption IS NULL OR length(caption) <= 500
  )
);

CREATE INDEX IF NOT EXISTS gallery_photos_edition_status_sort_idx
  ON public.gallery_photos (edition_id, status, sort_order, created_at);

DROP TRIGGER IF EXISTS set_gallery_photos_updated_at ON public.gallery_photos;
CREATE TRIGGER set_gallery_photos_updated_at
  BEFORE UPDATE ON public.gallery_photos
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.gallery_photos FROM anon, authenticated;
GRANT SELECT ON TABLE public.gallery_photos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.gallery_photos TO authenticated;

DROP POLICY IF EXISTS "gallery_photos_public_read" ON public.gallery_photos;
CREATE POLICY "gallery_photos_public_read"
  ON public.gallery_photos
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('published', 'archived'));

DROP POLICY IF EXISTS "gallery_photos_admin_read" ON public.gallery_photos;
CREATE POLICY "gallery_photos_admin_read"
  ON public.gallery_photos
  FOR SELECT
  TO authenticated
  USING (public.current_admin_role() IN ('super_admin', 'content_admin', 'editor'));

DROP POLICY IF EXISTS "gallery_photos_require_aal2_for_draft_read" ON public.gallery_photos;
CREATE POLICY "gallery_photos_require_aal2_for_draft_read"
  ON public.gallery_photos
  AS RESTRICTIVE
  FOR SELECT
  TO authenticated
  USING (
    status IN ('published', 'archived')
    OR (select auth.jwt()->>'aal') = 'aal2'
  );

DROP POLICY IF EXISTS "gallery_photos_require_aal2_for_insert" ON public.gallery_photos;
CREATE POLICY "gallery_photos_require_aal2_for_insert"
  ON public.gallery_photos
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.jwt()->>'aal') = 'aal2');

DROP POLICY IF EXISTS "gallery_photos_require_aal2_for_update" ON public.gallery_photos;
CREATE POLICY "gallery_photos_require_aal2_for_update"
  ON public.gallery_photos
  AS RESTRICTIVE
  FOR UPDATE
  TO authenticated
  USING ((select auth.jwt()->>'aal') = 'aal2')
  WITH CHECK ((select auth.jwt()->>'aal') = 'aal2');

DROP POLICY IF EXISTS "gallery_photos_require_aal2_for_delete" ON public.gallery_photos;
CREATE POLICY "gallery_photos_require_aal2_for_delete"
  ON public.gallery_photos
  AS RESTRICTIVE
  FOR DELETE
  TO authenticated
  USING ((select auth.jwt()->>'aal') = 'aal2');

DROP POLICY IF EXISTS "gallery_photos_admin_insert" ON public.gallery_photos;
CREATE POLICY "gallery_photos_admin_insert"
  ON public.gallery_photos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_admin_role() IN ('super_admin', 'content_admin')
    OR (public.current_admin_role() = 'editor' AND status = 'draft')
  );

DROP POLICY IF EXISTS "gallery_photos_admin_update" ON public.gallery_photos;
CREATE POLICY "gallery_photos_admin_update"
  ON public.gallery_photos
  FOR UPDATE
  TO authenticated
  USING (
    public.current_admin_role() IN ('super_admin', 'content_admin')
    OR (public.current_admin_role() = 'editor' AND status = 'draft')
  )
  WITH CHECK (
    public.current_admin_role() IN ('super_admin', 'content_admin')
    OR (public.current_admin_role() = 'editor' AND status = 'draft')
  );

DROP POLICY IF EXISTS "gallery_photos_admin_delete" ON public.gallery_photos;
CREATE POLICY "gallery_photos_admin_delete"
  ON public.gallery_photos
  FOR DELETE
  TO authenticated
  USING (
    public.current_admin_role() IN ('super_admin', 'content_admin')
    OR (public.current_admin_role() = 'editor' AND status = 'draft')
  );