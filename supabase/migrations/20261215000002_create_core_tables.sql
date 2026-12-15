-- ============================================================================
-- Stylo Stage B Migration: Core Relational Schema & Row Level Security
-- Source of truth: Stylo PRD v1.0 (§9, §9.1, §9.2, §12.1)
-- Depends on: 20261215000001_create_profiles.sql
-- ============================================================================

-- 1. style_profiles (1:1 with profiles)
CREATE TABLE IF NOT EXISTS public.style_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
  preferred_styles TEXT[] NOT NULL DEFAULT '{}',
  preferred_colors TEXT[] NOT NULL DEFAULT '{}',
  preferred_fits TEXT[] NOT NULL DEFAULT '{}',
  disliked_styles TEXT[] NOT NULL DEFAULT '{}',
  comfort_preferences TEXT[] NOT NULL DEFAULT '{}',
  summary TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_style_profiles_user_id
  ON public.style_profiles (user_id);

DROP TRIGGER IF EXISTS set_style_profiles_updated_at ON public.style_profiles;
CREATE TRIGGER set_style_profiles_updated_at
  BEFORE UPDATE ON public.style_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 2. wardrobe_items
CREATE TABLE IF NOT EXISTS public.wardrobe_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,
  color TEXT NOT NULL,
  pattern TEXT,
  style TEXT,
  fit TEXT,
  occasions TEXT[] NOT NULL DEFAULT '{}',
  image_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'in_laundry', 'archived', 'unavailable')),
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  price NUMERIC(10, 2) CHECK (price IS NULL OR price >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_wardrobe_items_user_id
  ON public.wardrobe_items (user_id);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_user_status
  ON public.wardrobe_items (user_id, status);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_user_category
  ON public.wardrobe_items (user_id, category);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_user_created
  ON public.wardrobe_items (user_id, created_at DESC);

DROP TRIGGER IF EXISTS set_wardrobe_items_updated_at ON public.wardrobe_items;
CREATE TRIGGER set_wardrobe_items_updated_at
  BEFORE UPDATE ON public.wardrobe_items
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 3. outfits
CREATE TABLE IF NOT EXISTS public.outfits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  occasion TEXT NOT NULL,
  style TEXT NOT NULL,
  explanation TEXT NOT NULL,
  styling_tip TEXT,
  context_used JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_saved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_outfits_user_id
  ON public.outfits (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_outfits_user_saved
  ON public.outfits (user_id, is_saved);

-- 4. outfit_items (many-to-many join between outfits and wardrobe_items)
CREATE TABLE IF NOT EXISTS public.outfit_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outfit_id UUID NOT NULL REFERENCES public.outfits (id) ON DELETE CASCADE,
  wardrobe_item_id UUID NOT NULL REFERENCES public.wardrobe_items (id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
  UNIQUE (outfit_id, wardrobe_item_id)
);

CREATE INDEX IF NOT EXISTS idx_outfit_items_outfit_id
  ON public.outfit_items (outfit_id);
CREATE INDEX IF NOT EXISTS idx_outfit_items_wardrobe_item_id
  ON public.outfit_items (wardrobe_item_id);

-- 5. outfit_feedback
CREATE TABLE IF NOT EXISTS public.outfit_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  outfit_id UUID NOT NULL REFERENCES public.outfits (id) ON DELETE CASCADE,
  feedback_type TEXT NOT NULL
    CHECK (feedback_type IN ('like', 'dislike', 'save', 'reject')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_outfit_feedback_user_outfit
  ON public.outfit_feedback (user_id, outfit_id, created_at DESC);

-- 6. outfit_history (actual confirmed wear events)
CREATE TABLE IF NOT EXISTS public.outfit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  outfit_id UUID NOT NULL REFERENCES public.outfits (id) ON DELETE CASCADE,
  worn_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_outfit_history_user_worn
  ON public.outfit_history (user_id, worn_at DESC);
CREATE INDEX IF NOT EXISTS idx_outfit_history_outfit_id
  ON public.outfit_history (outfit_id);

-- 7. outfit_calendar (future outfit plans, separate from wear history)
CREATE TABLE IF NOT EXISTS public.outfit_calendar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  outfit_id UUID NOT NULL REFERENCES public.outfits (id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  event_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'worn', 'skipped', 'changed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_outfit_calendar_user_date
  ON public.outfit_calendar (user_id, scheduled_date ASC);

DROP TRIGGER IF EXISTS set_outfit_calendar_updated_at ON public.outfit_calendar;
CREATE TRIGGER set_outfit_calendar_updated_at
  BEFORE UPDATE ON public.outfit_calendar
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 8. shopping_items (Smart Buy assessments & wishlist)
CREATE TABLE IF NOT EXISTS public.shopping_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  image_path TEXT NOT NULL,
  price NUMERIC(10, 2) CHECK (price IS NULL OR price >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  report JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'undecided'
    CHECK (status IN ('wishlist', 'bought', 'skipped', 'undecided')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_shopping_items_user_status
  ON public.shopping_items (user_id, status, created_at DESC);

-- 9. style_preferences (timestamped preference signals & source)
CREATE TABLE IF NOT EXISTS public.style_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  preference_type TEXT NOT NULL,
  preference_value TEXT NOT NULL,
  sentiment TEXT NOT NULL DEFAULT 'like'
    CHECK (sentiment IN ('like', 'dislike', 'neutral')),
  source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_style_preferences_user_created
  ON public.style_preferences (user_id, created_at DESC);

-- 10. chat_sessions
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_created
  ON public.chat_sessions (user_id, created_at DESC);

-- 11. chat_messages
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.chat_sessions (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_created
  ON public.chat_messages (session_id, created_at ASC);

-- ============================================================================
-- Least-privilege table grants & Row Level Security (PRD §9.2, §12.1)
-- ============================================================================

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'style_profiles',
    'wardrobe_items',
    'outfits',
    'outfit_items',
    'outfit_feedback',
    'outfit_history',
    'outfit_calendar',
    'shopping_items',
    'style_preferences',
    'chat_sessions',
    'chat_messages'
  ]
  LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', tbl);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated', tbl);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
  END LOOP;
END
$$;

-- Direct user_id-owned tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'style_profiles',
    'wardrobe_items',
    'outfits',
    'outfit_feedback',
    'outfit_history',
    'outfit_calendar',
    'shopping_items',
    'style_preferences',
    'chat_sessions'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Users manage own %I" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Users manage own %I" ON public.%I FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id)',
      tbl,
      tbl
    );
  END LOOP;
END
$$;

-- Child table RLS: outfit_items scoped via parent outfits AND wardrobe_items ownership
DROP POLICY IF EXISTS "Users select own outfit_items" ON public.outfit_items;
CREATE POLICY "Users select own outfit_items"
  ON public.outfit_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users insert own outfit_items" ON public.outfit_items;
CREATE POLICY "Users insert own outfit_items"
  ON public.outfit_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM public.wardrobe_items w
      WHERE w.id = wardrobe_item_id AND w.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users update own outfit_items" ON public.outfit_items;
CREATE POLICY "Users update own outfit_items"
  ON public.outfit_items
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM public.wardrobe_items w
      WHERE w.id = wardrobe_item_id AND w.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users delete own outfit_items" ON public.outfit_items;
CREATE POLICY "Users delete own outfit_items"
  ON public.outfit_items
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = (SELECT auth.uid())
    )
  );

-- Child table RLS: chat_messages scoped via parent chat_sessions ownership
DROP POLICY IF EXISTS "Users manage own chat_messages" ON public.chat_messages;
CREATE POLICY "Users manage own chat_messages"
  ON public.chat_messages
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_sessions s
      WHERE s.id = session_id AND s.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chat_sessions s
      WHERE s.id = session_id AND s.user_id = (SELECT auth.uid())
    )
  );
