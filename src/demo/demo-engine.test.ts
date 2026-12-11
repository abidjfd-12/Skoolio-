import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db, seedDemoData } from "@/demo/db";
import { getSchoolData } from "@/api/demo";
import { closeSession, settingsSchema, createCustomRole, assignMembershipRole, setMembershipStatus } from "@/services/demo-service";

beforeEach(async () => { await db.delete(); await db.open(); await seedDemoData(); });

describe("Skoolio browser demo engine", () => {
  it("keeps each school's academic records in its own school scope", async () => {
    const a = await getSchoolData("school-elite", "demo-user-school_owner");
    const b = await getSchoolData("school-noor", "demo-user-school_owner");
    expect(a.classes).toHaveLength(11);
    expect(b.classes).toHaveLength(11);
    expect(a.classes.every(row => row.schoolId === "school-elite")).toBe(true);
    expect(b.classes.every(row => row.schoolId === "school-noor")).toBe(true);
    expect(a.roles).toHaveLength(11);
    expect(b.roles).toHaveLength(11);
    expect(a.classes[0].id).not.toBe(b.classes[0].id);
  });
  it("rejects invalid settings with Zod", () => {
    expect(settingsSchema.safeParse({ schoolName: "" }).success).toBe(false);
  });
  it("prevents custom roles from exceeding the creator permissions", async () => {
    const allowed = await createCustomRole("school-elite", "demo-user-school_owner", "school_owner", { name: "Exam Coordinator", description: "Local demo role", permissions: ["dashboard.view"] });
    expect(allowed.ok).toBe(true);
    const denied = await createCustomRole("school-elite", "demo-user-school_owner", "school_owner", { name: "Unsafe Role", description: "Should fail", permissions: ["platform.manage"] });
    expect(denied.ok).toBe(false);
  });
  it("blocks self-promotion and protects the last active owner", async () => {
    const owner = await db.memberships.where("[schoolId+userId]").equals(["school-elite", "demo-user-school_owner"]).first();
    expect(owner).toBeTruthy();
    const self = await assignMembershipRole("school-elite", "demo-user-school_owner", "school_owner", owner!.id, "principal");
    expect(self.ok).toBe(false);
    const lastOwner = await setMembershipStatus("school-elite", "demo-user-school_owner", "school_owner", owner!.id, "inactive");
    expect(lastOwner.ok).toBe(false);
  });
  it("locks a session after it is closed", async () => {
    const row = await db.sessions.where("schoolId").equals("school-elite").first();
    expect(row).toBeTruthy();
    const first = await closeSession("school-elite", "demo-user-school_owner", "school_owner", row!.id);
    expect(first.ok).toBe(true);
    const second = await closeSession("school-elite", "demo-user-school_owner", "school_owner", row!.id);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.message).toContain("locked");
  });
});
