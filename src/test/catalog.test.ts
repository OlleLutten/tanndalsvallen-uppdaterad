import { describe, expect, it } from "vitest";
import { cabins, getCabinBySlug } from "@/data/cabins";
import { activities } from "@/data/activities";
import { contact, guestLinks, menu } from "@/data/site";
describe("Public catalog",()=>{
  it("contains the nine accommodation choices from the old website, with unique slugs",()=>{
    expect(cabins.map(c=>c.slug).sort()).toEqual(["algen","berget","hamrastugan","lillhamra","rodfjallet","skoterstugan","storstugan","timmerstugan","utsikten"]);
    for(const c of cabins){ expect(getCabinBySlug(c.slug)).toBe(c); expect(c.images[0]).toBe(c.image); expect(c.plan).toBe(`/planritningar/${c.slug}.pdf`); }
  });
  it("keeps unchanged booking keys, and doesn't promise availability for overlapping or unconfigured units",()=>{
    expect(cabins.filter(c=>c.onlineBooking).map(c=>c.name)).toEqual(["Älgen – 6 bäddar","Timmerstugan – 5 bäddar"]);
  });
  it("includes seven activity pages and a dialable verified contact number",()=>{
    expect(new Set(activities.map(a=>a.slug)).size).toBe(7);
    expect(contact.tel).toBe("tel:+46705444045");
    expect(new Set([...menu,...guestLinks].map(l=>l.to)).size).toBe(menu.length+guestLinks.length);
  });
});
