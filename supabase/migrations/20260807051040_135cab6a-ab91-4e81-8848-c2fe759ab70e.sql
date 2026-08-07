ALTER TABLE public.article_views
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS section text,
  ADD COLUMN IF NOT EXISTS session_id text,
  ADD COLUMN IF NOT EXISTS is_subscriber boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS article_views_slug_idx ON public.article_views (slug);
CREATE INDEX IF NOT EXISTS article_views_created_at_idx ON public.article_views (created_at);

ALTER TABLE public.commissions
  ADD COLUMN IF NOT EXISTS referral_code text,
  ADD COLUMN IF NOT EXISTS commission_rate numeric NOT NULL DEFAULT 0.30,
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS payment_date date;

CREATE UNIQUE INDEX IF NOT EXISTS commissions_subscription_id_key
  ON public.commissions (subscription_id) WHERE subscription_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.create_referral_commission()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  ref RECORD;
  rate numeric;
  paid numeric;
  pay RECORD;
BEGIN
  -- only confirmed / active access earns a commission
  IF NEW.status <> 'active' THEN RETURN NEW; END IF;

  SELECT r.id AS referral_id, r.ambassador_id, r.referral_code, a.commission_rate, a.status
    INTO ref
  FROM public.referrals r
  JOIN public.ambassadors a ON a.id = r.ambassador_id
  WHERE r.user_id = NEW.user_id;

  IF ref.referral_id IS NULL OR ref.status = 'suspended' THEN RETURN NEW; END IF;

  -- idempotency: never a second commission for the same subscription
  IF EXISTS (SELECT 1 FROM public.commissions c WHERE c.subscription_id = NEW.id) THEN
    RETURN NEW;
  END IF;

  rate := COALESCE(ref.commission_rate, 0.30);

  -- amount actually paid + transaction reference from the approved payment
  SELECT ps.amount, ps.mpesa_code, ps.payment_date
    INTO pay
  FROM public.payment_submissions ps
  WHERE ps.id = NEW.submission_id AND ps.status = 'approved';

  paid := COALESCE(pay.amount, CASE WHEN NEW.category = 'professional' THEN 300 ELSE 150 END);

  INSERT INTO public.commissions (
    ambassador_id, referral_id, subscription_id, subscriber_id,
    category, plan_amount, amount, commission_rate, referral_code,
    payment_reference, payment_date, period_month
  ) VALUES (
    ref.ambassador_id, ref.referral_id, NEW.id, NEW.user_id,
    NEW.category, paid, round(paid * rate), rate, ref.referral_code,
    pay.mpesa_code, COALESCE(pay.payment_date, current_date),
    date_trunc('month', now())::date
  )
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END; $function$;

REVOKE EXECUTE ON FUNCTION public.create_referral_commission() FROM PUBLIC, anon, authenticated;