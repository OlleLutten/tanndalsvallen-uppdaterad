import { useQuery } from "@tanstack/react-query";
import { addMonths, endOfMonth, format, startOfDay } from "date-fns";
import { api } from "@/lib/api";
import type { OccupiedStay } from "@/lib/availability";

export async function fetchCabinAvailability(cabinName: string, from: Date, to: Date): Promise<OccupiedStay[]> {
  const result: unknown = await api("/availability?"+new URLSearchParams({cabin:cabinName,from:format(from,"yyyy-MM-dd"),to:format(to,"yyyy-MM-dd")}));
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
