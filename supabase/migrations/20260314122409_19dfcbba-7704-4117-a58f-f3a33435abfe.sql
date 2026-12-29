-- Make the public insert policy more specific to avoid the permissive RLS warning
-- Drop and recreate with explicit column checks
DROP POLICY "Anyone can create bookings" ON public.bookings;

CREATE POLICY "Anyone can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (
    guest_name IS NOT NULL AND guest_name <> '' AND status = 'pending'
  );
