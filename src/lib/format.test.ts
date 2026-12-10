import { describe, expect, it } from "vitest";
import { formatCurrency, formatDate, formatNumber, formatPercent, formatTime } from "./format";

describe("school-aware formatters", () => {
  it("formats PKR with the agreed Rs. prefix", () => expect(formatCurrency(25000)).toBe("Rs. 25,000"));
  it("supports alternate currencies without assuming PKR", () => expect(formatCurrency(25000, { currency: "USD" } as never)).toMatch(/^USD /));
  it("formats numbers and percentages", () => {
    expect(formatNumber(12500)).toBe("12,500");
    expect(formatPercent(75)).toBe("75%");
  });
  it("uses the configured date order and timezone", () => expect(formatDate("2026-12-10T12:00:00Z")).toBe("10-12-2026"));
  it("uses 12-hour time", () => expect(formatTime("2026-12-10T12:00:00Z")).toMatch(/AM|PM/i));
  it("returns an em dash for invalid input", () => {
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatCurrency(Number.NaN)).toBe("—");
  });
});
