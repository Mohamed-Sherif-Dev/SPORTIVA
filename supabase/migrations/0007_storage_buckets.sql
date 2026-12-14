-- Create public read-only buckets with strict MIME type and size limits (5 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'products',
    'products',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'categories',
    'categories',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for product and category images
CREATE POLICY "Public can view product and category images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('products', 'categories'));

-- Admin-only upload, update, and delete
CREATE POLICY "Admins can upload product and category images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('products', 'categories')
    AND public.is_admin()
  );

CREATE POLICY "Admins can update product and category images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('products', 'categories')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('products', 'categories')
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete product and category images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('products', 'categories')
    AND public.is_admin()
  );