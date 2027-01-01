-- ============================================================================
-- Server-side per-user outfit generation counter & Gemini API usage telemetry
-- ============================================================================

-- 1. Per-user outfit generation usage counter
CREATE TABLE IF NOT EXISTS public.user_outfit_usage (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_generations INTEGER NOT NULL DEFAULT 0 CHECK (total_generations >= 0),
  total_outfits_generated INTEGER NOT NULL DEFAULT 0 CHECK (total_outfits_generated >= 0),
  gemini_generations INTEGER NOT NULL DEFAULT 0 CHECK (gemini_generations >= 0),
  fallback_generations INTEGER NOT NULL DEFAULT 0 CHECK (fallback_generations >= 0),
  last_occasion TEXT,
  last_generated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_outfit_usage_total
  ON public.user_outfit_usage (total_generations DESC);

CREATE INDEX IF NOT EXISTS idx_user_outfit_usage_last_generated
  ON public.user_outfit_usage (last_generated_at DESC);

ALTER TABLE public.user_outfit_usage ENABLE ROW LEVEL SECURITY;

-- Users may read only their own counter; writes are strictly server-side (service_role).
DROP POLICY IF EXISTS "Users can view own outfit usage" ON public.user_outfit_usage;
CREATE POLICY "Users can view own outfit usage"
  ON public.user_outfit_usage
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Atomic server-side increment function so concurrent outfit generations never race.
CREATE OR REPLACE FUNCTION public.increment_user_outfit_usage(
  p_user_id UUID,
  p_outfits_count INTEGER,
  p_used_fallback BOOLEAN,
  p_occasion TEXT DEFAULT NULL
)
RETURNS TABLE (
  total_generations INTEGER,
  total_outfits_generated INTEGER,
  gemini_generations INTEGER,
  fallback_generations INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO public.user_outfit_usage AS u (
    user_id,
    total_generations,
    total_outfits_generated,
    gemini_generations,
    fallback_generations,
    last_occasion,
    last_generated_at,
    updated_at
  )
  VALUES (
    p_user_id,
    1,
    GREATEST(COALESCE(p_outfits_count, 0), 0),
    CASE WHEN p_used_fallback THEN 0 ELSE 1 END,
    CASE WHEN p_used_fallback THEN 1 ELSE 0 END,
    p_occasion,
    now(),
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    total_generations = u.total_generations + 1,
    total_outfits_generated = u.total_outfits_generated + GREATEST(COALESCE(p_outfits_count, 0), 0),
    gemini_generations = u.gemini_generations + CASE WHEN p_used_fallback THEN 0 ELSE 1 END,
    fallback_generations = u.fallback_generations + CASE WHEN p_used_fallback THEN 1 ELSE 0 END,
    last_occasion = COALESCE(p_occasion, u.last_occasion),
    last_generated_at = now(),
    updated_at = now()
  RETURNING
    u.total_generations,
    u.total_outfits_generated,
    u.gemini_generations,
    u.fallback_generations;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_user_outfit_usage(UUID, INTEGER, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_user_outfit_usage(UUID, INTEGER, BOOLEAN, TEXT) TO service_role;

-- 2. Server-side Gemini API usage log ledger (admin-only via service_role)
CREATE TABLE IF NOT EXISTS public.gemini_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  operation TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ok', 'fallback', 'error', 'cache_hit')),
  prompt_tokens INTEGER NOT NULL DEFAULT 0 CHECK (prompt_tokens >= 0),
  output_tokens INTEGER NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
  total_tokens INTEGER NOT NULL DEFAULT 0 CHECK (total_tokens >= 0),
  latency_ms INTEGER NOT NULL DEFAULT 0 CHECK (latency_ms >= 0),
  error_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gemini_usage_logs_created_at
  ON public.gemini_usage_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gemini_usage_logs_operation_created
  ON public.gemini_usage_logs (operation, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gemini_usage_logs_user_created
  ON public.gemini_usage_logs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gemini_usage_logs_status_created
  ON public.gemini_usage_logs (status, created_at DESC);

ALTER TABLE public.gemini_usage_logs ENABLE ROW LEVEL SECURITY;

-- Intentionally NO policies for anon or authenticated users:
-- only the server-side service_role client can insert or query gemini_usage_logs.
