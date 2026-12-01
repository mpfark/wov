CREATE TABLE public.combat2_prediction_snapshots (
  encounter_id uuid PRIMARY KEY,
  tick integer NOT NULL,
  snapshot jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.combat2_prediction_snapshots TO authenticated;
GRANT ALL ON public.combat2_prediction_snapshots TO service_role;
ALTER TABLE public.combat2_prediction_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "participants read prediction snapshots" ON public.combat2_prediction_snapshots
  FOR SELECT TO authenticated USING (public.combat2_delivery_visible(encounter_id));