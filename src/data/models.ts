import type { SkiResort } from "./ski-resorts";
import type { Cabin } from "./cabins";
import type { Activity } from "./activities";
import type { contact, usefulLinks } from "./site";
export type Price = { label: string; amount: string; unit: string; note: string };
export type ManagedCabin = Cabin & { prices?: Price[]; hidden?: boolean };
export type Site = {
  cabins: ManagedCabin[];
  activities: Activity[];
  contact: typeof contact;
  usefulLinks: typeof usefulLinks;
  texts: Record<string, string>;
  heroImage: string;
  photos: Record<string,string>;
  otherPrices: Price[];
  skiResorts: SkiResort[];
};
export type Booking = {
  id: string; cabin_slug: string; cabin_name: string; guest_name: string;
  email: string; phone: string; message: string; notes: string;
  check_in: string; check_out: string; status: "pending"|"confirmed"|"cancelled"|"blocked";
  price: string; created_at: string;
};
