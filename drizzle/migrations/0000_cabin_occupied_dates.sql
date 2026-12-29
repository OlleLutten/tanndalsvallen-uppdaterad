CREATE OR REPLACE FUNCTION public.get_cabin_occupied_dates(p_cabin_name text, p_from date, p_to date)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_cabin_name IS NULL OR length(p_cabin_name) > 200 OR p_from IS NULL OR p_to IS NULL OR p_to <= p_from OR p_to - p_from > 730 THEN
    RAISE EXCEPTION 'Invalid availability range' USING ERRCODE = '22023';
  END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('check_in', s.check_in, 'check_out', s.check_out) ORDER BY s.check_in, s.check_out), '[]'::jsonb)
    FROM (SELECT DISTINCT b.check_in, b.check_out FROM public.bookings b
      WHERE b.status = 'confirmed' AND b.check_in IS NOT NULL AND b.check_out > b.check_in
      AND (b.cabin_name = p_cabin_name OR b.cabin_id IN (SELECT c.id FROM public.cabins c WHERE c.name = p_cabin_name))
      AND b.check_in < p_to AND b.check_out > p_from) s);
END;
$$;
REVOKE ALL ON FUNCTION public.get_cabin_occupied_dates(text,date,date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_cabin_occupied_dates(text,date,date) TO anon, authenticated, service_role;
CREATE INDEX IF NOT EXISTS bookings_confirmed_cabin_dates_idx ON public.bookings(cabin_name,check_in,check_out) WHERE status='confirmed';
CREATE INDEX IF NOT EXISTS bookings_cabin_id_idx ON public.bookings(cabin_id);
CREATE OR REPLACE FUNCTION public.validate_cabin_booking_dates()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_name text;
BEGIN
  IF NEW.status NOT IN ('pending','confirmed') THEN RETURN NEW; END IF;
  IF (NEW.check_in IS NULL) <> (NEW.check_out IS NULL) OR (NEW.check_in IS NOT NULL AND NEW.check_out <= NEW.check_in) THEN
    RAISE EXCEPTION 'Checkout must be after checkin' USING ERRCODE='22023';
  END IF;
  IF NEW.check_in IS NULL THEN RETURN NEW; END IF;
  SELECT name INTO v_name FROM public.cabins WHERE id=NEW.cabin_id;
  v_name := coalesce(v_name, NEW.cabin_name);
  IF v_name = '' THEN RETURN NEW; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(v_name, 0));
  IF EXISTS (SELECT 1 FROM public.bookings b LEFT JOIN public.cabins c ON c.id=b.cabin_id
    WHERE b.id <> NEW.id AND b.status='confirmed'
    AND (coalesce(c.name,b.cabin_name)=v_name)
    AND b.check_in < NEW.check_out AND b.check_out > NEW.check_in) THEN
    RAISE EXCEPTION 'These dates are occupied' USING ERRCODE='23P01';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_cabin_booking_dates() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER validate_cabin_booking_dates BEFORE INSERT OR UPDATE OF cabin_id,cabin_name,check_in,check_out,status ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.validate_cabin_booking_dates();