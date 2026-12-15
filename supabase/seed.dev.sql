-- ============================================================================
-- DEVELOPMENT ONLY SEED SCRIPT — NEVER RUN IN PRODUCTION
-- ============================================================================
-- Replace <DEV_USER_UUID> with an existing auth.users UUID from your
-- DEVELOPMENT Supabase project before running in the SQL Editor.
-- ============================================================================

DO $$
DECLARE
  target_user_id UUID := NULL; -- Replace NULL with '<DEV_USER_UUID>'::uuid in dev
BEGIN
  IF target_user_id IS NULL THEN
    RAISE NOTICE 'Seed skipped: set target_user_id to a valid development auth.users UUID before running.';
    RETURN;
  END IF;

  INSERT INTO public.style_profiles (
    user_id,
    preferred_styles,
    preferred_colors,
    preferred_fits,
    disliked_styles,
    comfort_preferences,
    summary,
    onboarding_completed
  )
  VALUES (
    target_user_id,
    ARRAY['minimal', 'indo_western', 'smart_casual'],
    ARRAY['ivory', 'black', 'beige', 'indigo'],
    ARRAY['relaxed', 'regular'],
    ARRAY['neon'],
    ARRAY['breathable_fabrics', 'easy_commute'],
    'Seeded dev Style DNA leaning toward minimal and Indo-western everyday staples.',
    TRUE
  )
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.wardrobe_items (
    user_id, name, category, subcategory, color, pattern, style, fit,
    occasions, image_path, status, is_favorite, price, currency
  )
  VALUES
    (target_user_id, 'Ivory Linen Shirt', 'tops', 'shirt', 'ivory', 'solid', 'minimal', 'relaxed', ARRAY['college','office','casual'], '/images/wardrobe/ivory-linen-shirt.svg', 'available', TRUE, 1899, 'INR'),
    (target_user_id, 'Black Cotton Kurti', 'kurti', 'straight kurti', 'black', 'minimal embroidery', 'indo_western', 'regular', ARRAY['college','traditional_day','casual'], '/images/wardrobe/black-kurti.svg', 'available', TRUE, 1299, 'INR'),
    (target_user_id, 'Indigo Straight Jeans', 'bottoms', 'jeans', 'indigo', 'solid', 'casual', 'regular', ARRAY['college','casual','travel'], '/images/wardrobe/indigo-straight-jeans.svg', 'available', TRUE, 2499, 'INR'),
    (target_user_id, 'Warm Beige Chinos', 'bottoms', 'chinos', 'beige', 'solid', 'smart_casual', 'tailored', ARRAY['office','internship','college'], '/images/wardrobe/beige-chinos.svg', 'available', FALSE, 2199, 'INR'),
    (target_user_id, 'Minimal White Sneakers', 'footwear', 'sneakers', 'white', 'solid', 'minimal', 'regular', ARRAY['college','casual','travel'], '/images/wardrobe/white-sneakers.svg', 'available', TRUE, 2999, 'INR');
END
$$;
