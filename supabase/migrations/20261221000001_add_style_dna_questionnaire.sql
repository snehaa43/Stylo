-- Add structured Style DNA 10-question responses and AI-generated insights
-- to public.style_profiles (already protected by RLS scoped to auth.uid()).

alter table public.style_profiles
  add column if not exists questionnaire_responses jsonb,
  add column if not exists questionnaire_analysis jsonb;

comment on column public.style_profiles.questionnaire_responses is
  'Structured Style DNA questionnaire payload: { questionnaireVersion: "1.0", responses: { ... } } using unique option IDs.';

comment on column public.style_profiles.questionnaire_analysis is
  'Structured AI-generated Style DNA profile & 7-part styling insights derived strictly from questionnaire_responses.';
