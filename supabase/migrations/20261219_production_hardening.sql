-- Staged Migration: Production Security Hardening (Wave 1)
-- Target Project: Psypher (sseqwhfpudbohcylclpy)
-- Idempotent & backward-compatible with legacy rows.
-- Apply in STAGING first before any production rollout.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Credential digest, ownership, revocation, and retention columns
ALTER TABLE public.assessments
  ADD COLUMN IF NOT EXISTS access_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS owner_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS retention_until TIMESTAMPTZ DEFAULT (now() + interval '180 days');

-- Expand status check to support 'expired' abandoned checkouts
ALTER TABLE public.assessments
  DROP CONSTRAINT IF EXISTS assessments_status_check;

ALTER TABLE public.assessments
  ADD CONSTRAINT assessments_status_check
  CHECK (status = ANY (ARRAY[
    'pending'::text,
    'processing'::text,
    'completed'::text,
    'failed'::text,
    'expired'::text
  ]));

-- Backfill SHA-256 hex digests for existing access_token values
UPDATE public.assessments
SET access_token_hash = encode(digest(trim(access_token), 'sha256'), 'hex')
WHERE access_token IS NOT NULL
  AND access_token_hash IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_assessments_access_token_hash
  ON public.assessments (access_token_hash)
  WHERE access_token_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_assessments_retention_until
  ON public.assessments (retention_until)
  WHERE deleted_at IS NULL;

-- 2. One-time recovery tokens (accountless magic-link recovery)
CREATE TABLE IF NOT EXISTS public.recovery_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_recovery_tokens_assessment_id
  ON public.recovery_tokens (assessment_id);

CREATE INDEX IF NOT EXISTS idx_recovery_tokens_expires_at
  ON public.recovery_tokens (expires_at)
  WHERE used_at IS NULL;

-- 3. Persistent Stripe webhook idempotency ledger
CREATE TABLE IF NOT EXISTS public.stripe_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  assessment_id UUID REFERENCES public.assessments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'processed',
  processed_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Persistent rate-limit buckets for multi-instance deployments
CREATE TABLE IF NOT EXISTS public.rate_limits (
  bucket_key TEXT PRIMARY KEY,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE OR REPLACE FUNCTION public.check_rate_limit_persistent(
  p_key TEXT,
  p_max INTEGER,
  p_window_sec INTEGER
)
RETURNS TABLE(allowed BOOLEAN, remaining INTEGER, retry_after_sec INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_row public.rate_limits%ROWTYPE;
  v_elapsed_sec DOUBLE PRECISION;
BEGIN
  INSERT INTO public.rate_limits (bucket_key, request_count, window_started_at)
  VALUES (p_key, 1, v_now)
  ON CONFLICT (bucket_key) DO UPDATE
  SET
    request_count = CASE
      WHEN EXTRACT(EPOCH FROM (v_now - public.rate_limits.window_started_at)) >= p_window_sec THEN 1
      ELSE public.rate_limits.request_count + 1
    END,
    window_started_at = CASE
      WHEN EXTRACT(EPOCH FROM (v_now - public.rate_limits.window_started_at)) >= p_window_sec THEN v_now
      ELSE public.rate_limits.window_started_at
    END
  RETURNING * INTO v_row;

  v_elapsed_sec := EXTRACT(EPOCH FROM (v_now - v_row.window_started_at));

  IF v_row.request_count > p_max THEN
    RETURN QUERY SELECT
      FALSE,
      0,
      GREATEST(1, CEIL(p_window_sec - v_elapsed_sec)::INTEGER);
  ELSE
    RETURN QUERY SELECT
      TRUE,
      GREATEST(0, p_max - v_row.request_count),
      0;
  END IF;
END;
$$;

-- 5. Hardened Row Level Security (RLS)
-- Fix overly permissive public read policy on public.profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile." ON public.profiles;
CREATE POLICY "Users can view own profile."
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Service-role only tables (no anon/authenticated policies granted)
ALTER TABLE public.recovery_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stripe_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Restrict RPC execution to service_role
REVOKE ALL ON FUNCTION public.check_rate_limit_persistent(TEXT, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_rate_limit_persistent(TEXT, INTEGER, INTEGER) TO service_role;
