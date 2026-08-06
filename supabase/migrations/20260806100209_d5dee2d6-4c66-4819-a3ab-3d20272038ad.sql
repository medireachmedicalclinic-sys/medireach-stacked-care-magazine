-- Roles
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'ambassador';

CREATE TYPE public.ambassador_status AS ENUM ('invited', 'active', 'suspended');
CREATE TYPE public.commission_status AS ENUM ('pending', 'approved', 'paid');

-- Ambassadors
CREATE TABLE public.ambassadors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ambassador_code text NOT NULL UNIQUE,
  referral_code text NOT NULL UNIQUE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  institution text,
  course text,
  cohort text NOT NULL DEFAULT 'cohort-1',
  commission_rate numeric NOT NULL DEFAULT 0.30,
  status public.ambassador_status NOT NULL DEFAULT 'invited',
  invite_token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  invited_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ambassadors TO authenticated;
GRANT ALL ON public.ambassadors TO service_role;
ALTER TABLE public.ambassadors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ambassador read" ON public.ambassadors FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.has_role(auth.uid(), 'admin'));

CREATE TRIGGER ambassadors_touch BEFORE UPDATE ON public.ambassadors
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Referral link clicks
CREATE TABLE public.referral_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  referral_code text NOT NULL,
  landing_path text,
  source text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.referral_clicks TO authenticated;
GRANT ALL ON public.referral_clicks TO service_role;
ALTER TABLE public.referral_clicks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own clicks read" ON public.referral_clicks FOR SELECT TO authenticated
USING (
  private.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.ambassadors a WHERE a.id = ambassador_id AND a.user_id = auth.uid())
);
CREATE INDEX referral_clicks_ambassador_idx ON public.referral_clicks (ambassador_id, created_at DESC);

-- Referrals (subscriber -> ambassador)
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own referrals read" ON public.referrals FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR private.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.ambassadors a WHERE a.id = ambassador_id AND a.user_id = auth.uid())
);

-- Commissions
CREATE TABLE public.commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  referral_id uuid NOT NULL REFERENCES public.referrals(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  subscriber_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  category public.subscriber_category NOT NULL,
  plan_amount numeric NOT NULL,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'KES',
  period_month date NOT NULL DEFAULT date_trunc('month', now())::date,
  status public.commission_status NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  paid_reference text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (referral_id, period_month)
);
GRANT SELECT ON public.commissions TO authenticated;
GRANT ALL ON public.commissions TO service_role;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own commissions read" ON public.commissions FOR SELECT TO authenticated
USING (
  private.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.ambassadors a WHERE a.id = ambassador_id AND a.user_id = auth.uid())
);
CREATE TRIGGER commissions_touch BEFORE UPDATE ON public.commissions
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Automatic commission creation when a referred subscriber gains access
CREATE OR REPLACE FUNCTION public.create_referral_commission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  ref RECORD;
  rate numeric;
  plan numeric;
BEGIN
  IF NEW.status <> 'active' THEN RETURN NEW; END IF;

  SELECT r.id AS referral_id, r.ambassador_id, a.commission_rate, a.status
    INTO ref
  FROM public.referrals r
  JOIN public.ambassadors a ON a.id = r.ambassador_id
  WHERE r.user_id = NEW.user_id;

  IF ref.referral_id IS NULL OR ref.status = 'suspended' THEN RETURN NEW; END IF;

  rate := COALESCE(ref.commission_rate, 0.30);
  plan := CASE WHEN NEW.category = 'professional' THEN 300 ELSE 150 END;

  INSERT INTO public.commissions (
    ambassador_id, referral_id, subscription_id, subscriber_id,
    category, plan_amount, amount, period_month
  ) VALUES (
    ref.ambassador_id, ref.referral_id, NEW.id, NEW.user_id,
    NEW.category, plan, round(plan * rate), date_trunc('month', now())::date
  )
  ON CONFLICT (referral_id, period_month) DO NOTHING;

  RETURN NEW;
END; $$;

CREATE TRIGGER subscriptions_commission AFTER INSERT OR UPDATE OF status ON public.subscriptions
FOR EACH ROW EXECUTE FUNCTION public.create_referral_commission();

-- Article views (audience intelligence)
CREATE TABLE public.article_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  edition text NOT NULL DEFAULT 'august-2026',
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  referral_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.article_views TO authenticated;
GRANT ALL ON public.article_views TO service_role;
ALTER TABLE public.article_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin views read" ON public.article_views FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin'));
CREATE INDEX article_views_slug_idx ON public.article_views (slug, created_at DESC);

-- Private competitor / market research
CREATE TABLE public.competitor_research (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'healthcare_magazine',
  region text,
  website text,
  pricing_model text,
  audience_strategy text,
  content_categories text,
  opportunity text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.competitor_research TO authenticated;
GRANT ALL ON public.competitor_research TO service_role;
ALTER TABLE public.competitor_research ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin research all" ON public.competitor_research FOR ALL TO authenticated
USING (private.has_role(auth.uid(), 'admin'))
WITH CHECK (private.has_role(auth.uid(), 'admin'));
CREATE TRIGGER competitor_research_touch BEFORE UPDATE ON public.competitor_research
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Internal notification log (automation ready)
CREATE TABLE public.admin_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  title text NOT NULL,
  body text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  delivered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_notifications TO authenticated;
GRANT ALL ON public.admin_notifications TO service_role;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin notifications read" ON public.admin_notifications FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin'));