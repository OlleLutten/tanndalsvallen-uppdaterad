import { describe, it, expect } from "vitest";
import { isOccupiedNight, isValidStay, overlapsOccupiedStay } from "@/lib/availability";
const date = (day: number) => new Date(2027, 0, day);
const stays = [{ check_in: "2027-01-10", check_out: "2027-01-15" }];
describe("cabin availability", () => {
  it("marks occupied nights, but permits arrival on a previous guest's departure date", () => {
    expect(isOccupiedNight(date(10), stays)).toBe(true);
    expect(isOccupiedNight(date(14), stays)).toBe(true);
    expect(isOccupiedNight(date(15), stays)).toBe(false);
  });
  it("rejects stays that cross an occupied night even if endpoints are available", () => {
    expect(overlapsOccupiedStay(date(8), date(17), stays)).toBe(true);
    expect(isValidStay(date(8), date(17), stays, date(1))).toBe(false);
  });
  it("allows checkout when the next confirmed stay starts", () => {
    expect(isValidStay(date(8), date(10), stays, date(1))).toBe(true);
  });
  it("rejects same-day, reversed, and past stays", () => {
    expect(isValidStay(date(8), date(8), [], date(1))).toBe(false);
    expect(isValidStay(date(8), date(7), [], date(1))).toBe(false);
    expect(isValidStay(date(8), date(9), [], date(10))).toBe(false);
  });
  it("allows today and an unoccupied stay", () => {
    expect(isValidStay(date(1), date(3), stays, date(1))).toBe(true);
  });
});
