-- ============================================================================
-- Stylo Migration: Amazon Affiliate Products Catalogue & Click Tracking
-- ============================================================================
-- Creates:
--   1. public.affiliate_products  - Curated affiliate catalogue (admin-managed)
--   2. public.affiliate_clicks    - Privacy-preserving click telemetry (no PII)
--
-- Security model:
--   - Public / authenticated users can ONLY SELECT active affiliate_products.
--   - All INSERT / UPDATE / DELETE on affiliate_products require authorized
--     admin / service-role access (no write policies for anon/authenticated).
--   - Authenticated users may record anonymous click events only for active
--     products; click rows contain no personal user identifiers.
-- ============================================================================

-- 1. affiliate_products
CREATE TABLE IF NOT EXISTS public.affiliate_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  color TEXT NOT NULL DEFAULT '' ,
  style TEXT NOT NULL DEFAULT '',
  keywords TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  affiliate_url TEXT NOT NULL CHECK (affiliate_url ~* '^https://'),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_affiliate_products_active
  ON public.affiliate_products (is_active)
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_affiliate_products_active_category
  ON public.affiliate_products (lower(category))
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_affiliate_products_keywords_gin
  ON public.affiliate_products USING GIN (keywords);

DROP TRIGGER IF EXISTS set_affiliate_products_updated_at ON public.affiliate_products;
CREATE TRIGGER set_affiliate_products_updated_at
  BEFORE UPDATE ON public.affiliate_products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.affiliate_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active affiliate products" ON public.affiliate_products;
CREATE POLICY "Public read active affiliate products"
  ON public.affiliate_products
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

-- Explicitly no INSERT / UPDATE / DELETE policies for anon or authenticated:
-- product catalogue mutations are restricted to authorized admin/service-role
-- operations (e.g., Supabase Dashboard or server-side admin tooling).

-- 2. affiliate_clicks (aggregate click tracking without personal user data)
CREATE TABLE IF NOT EXISTS public.affiliate_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.affiliate_products (id) ON DELETE CASCADE,
  matched_category TEXT,
  occasion TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_product_created
  ON public.affiliate_clicks (product_id, created_at DESC);

ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users record active affiliate clicks" ON public.affiliate_clicks;
CREATE POLICY "Authenticated users record active affiliate clicks"
  ON public.affiliate_clicks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.affiliate_products p
      WHERE p.id = affiliate_clicks.product_id
        AND p.is_active = TRUE
    )
  );
