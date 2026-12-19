-- Staged Migration: Dimension 4 High-Entropy Access Token & Tier Reconciliation
-- Target Project: Psypher (sseqwhfpudbohcylclpy)
-- Idempotent & backward-compatible with legacy tier values ('quick', 'deep', 'full_decode').

ALTER TABLE public.assessments
  ADD COLUMN IF NOT EXISTS access_token TEXT;

ALTER TABLE public.assessments
  ADD COLUMN IF NOT EXISTS email_sent_at TIMESTAMPTZ;

-- Expand tier check constraint to accept both canonical Prestige tiers and legacy aliases
ALTER TABLE public.assessments
  DROP CONSTRAINT IF EXISTS assessments_tier_check;

ALTER TABLE public.assessments
  ADD CONSTRAINT assessments_tier_check
  CHECK (tier = ANY (ARRAY[
    'core'::text,
    'dossier'::text,
    'executive'::text,
    'quick'::text,
    'basic'::text,
    'deep'::text,
    'compatibility'::text,
    'full_decode'::text
  ]));

-- Cosmetic clearance codes are display identifiers only (~712 combos); drop unique constraint to avoid random collisions
ALTER TABLE public.assessments
  DROP CONSTRAINT IF EXISTS assessments_clearance_code_key;

-- Backfill existing rows lacking a high-entropy access_token
UPDATE public.assessments
SET access_token = COALESCE(recovery_token::text, gen_random_uuid()::text)
WHERE access_token IS NULL;

-- Enforce uniqueness on high-entropy bearer access tokens
CREATE UNIQUE INDEX IF NOT EXISTS idx_assessments_access_token
  ON public.assessments (access_token)
  WHERE access_token IS NOT NULL;

-- Speed up magic-link recovery lookups by Stripe receipt email
CREATE INDEX IF NOT EXISTS idx_assessments_stripe_email
  ON public.assessments (stripe_email);
