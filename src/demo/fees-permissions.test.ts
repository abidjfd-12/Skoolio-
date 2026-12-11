import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db, seedDemoData } from "@/demo/db";
import { runLateFees, saveLateFeeRule } from "@/services/fees-service";

beforeEach(async () => {
  await db.delete();
  await db.open();
  await seedDemoData();
});

describe("late-fee management permissions", () => {
  it("requires fees.manage to configure and run late fees", async () => {
    const accountantRule = await saveLateFeeRule("school-elite", "demo-user-accountant", "accountant", {
      mode: "flat", flatAmountPaisa: 5000, perDayPaisa: 0, graceDays: 3, capPaisa: 50000, active: true,
    });
    expect(accountantRule.ok).toBe(false);

    const accountantRun = await runLateFees("school-elite", "demo-user-accountant", "accountant", "2026-12-11");
    expect(accountantRun.ok).toBe(false);

    const ownerRule = await saveLateFeeRule("school-elite", "demo-user-school_owner", "school_owner", {
      mode: "flat", flatAmountPaisa: 5000, perDayPaisa: 0, graceDays: 3, capPaisa: 50000, active: true,
    });
    expect(ownerRule.ok).toBe(true);
    const ownerRun = await runLateFees("school-elite", "demo-user-school_owner", "school_owner", "2026-12-11");
    expect(ownerRun.ok).toBe(true);
  });
});
