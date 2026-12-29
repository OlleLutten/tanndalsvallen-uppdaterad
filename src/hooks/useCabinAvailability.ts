import { useQuery } from "@tanstack/react-query";
import { addMonths, endOfMonth, format, startOfDay } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import type { OccupiedStay } from "@/lib/availability";

export async function fetchCabinAvailability(cabinName: string, from: Date, to: Date): Promise<OccupiedStay[]> {
  const { data, error } = await supabase.rpc("get_cabin_occupied_dates", {
    p_cabin_name: cabinName,
    p_from: format(from, "yyyy-MM-dd"),
    p_to: format(to, "yyyy-MM-dd"),
  });
  if (error) throw error;
  const result: unknown = data;
  if (!Array.isArray(result) || !result.every(stay => stay && typeof stay.check_in === "string" && typeof stay.check_out === "string")) {
    throw new Error("Invalid availability response");
  }
  return result as OccupiedStay[];
}
export function useCabinAvailability(cabinName: string) {
  const from = startOfDay(new Date());
  const to = endOfMonth(addMonths(from, 12));
  const query = useQuery({
    queryKey: ["cabin-availability", cabinName, format(from, "yyyy-MM-dd"), format(to, "yyyy-MM-dd")],
    queryFn: () => fetchCabinAvailability(cabinName, from, to),
    staleTime: 0,
    retry: 1,
  });
  return { ...query, from, to };
}
