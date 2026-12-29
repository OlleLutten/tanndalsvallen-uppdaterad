import { format, startOfDay } from "date-fns";

export interface OccupiedStay { check_in: string; check_out: string }
const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const isOccupiedNight = (date: Date, stays: OccupiedStay[]) => {
  const key = dateKey(date);
  return stays.some(stay => stay.check_in <= key && key < stay.check_out);
};
export const overlapsOccupiedStay = (checkIn: Date, checkOut: Date, stays: OccupiedStay[]) => {
  const start = dateKey(checkIn), end = dateKey(checkOut);
  return stays.some(stay => start < stay.check_out && end > stay.check_in);
};
export const isValidStay = (checkIn: Date, checkOut: Date, stays: OccupiedStay[], today = new Date()) =>
  startOfDay(checkIn) >= startOfDay(today) && checkOut > checkIn && !overlapsOccupiedStay(checkIn, checkOut, stays);
