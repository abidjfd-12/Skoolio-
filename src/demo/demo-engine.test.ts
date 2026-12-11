import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db, seedDemoData } from "@/demo/db";
import { getSchoolData } from "@/api/demo";
import { closeSession, settingsSchema, createCustomRole, updateCustomRole, deactivateCustomRole, assignMembershipRole, setMembershipStatus, addClass, addSection, addSession, activateSession } from "@/services/demo-service";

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
  it("activates a planned session and closes the previous active session", async () => {
    const created = await addSession("school-elite", "demo-user-school_owner", "school_owner", { name: "2027-28", startDate: "2027-04-01", endDate: "2028-03-31", status: "planned" });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const activated = await activateSession("school-elite", "demo-user-school_owner", "school_owner", created.data.id);
    expect(activated.ok).toBe(true);
    const sessions = await db.sessions.where("schoolId").equals("school-elite").toArray();
    expect(sessions.filter(x => x.status === "active")).toHaveLength(1);
    expect(sessions.find(x => x.name === "2026-27")?.status).toBe("closed");
  });
  it("validates section capacity against the selected class", async () => {
    const createdClass = await addClass("school-elite", "demo-user-school_owner", "school_owner", { name: "Class 11", capacity: 30, status: "active" });
    expect(createdClass.ok).toBe(true);
    if (!createdClass.ok) return;
    const section = await addSection("school-elite", "demo-user-school_owner", "school_owner", { classId: createdClass.data.id, name: "A", capacity: 20 });
    expect(section.ok).toBe(true);
    const overCapacity = await addSection("school-elite", "demo-user-school_owner", "school_owner", { classId: createdClass.data.id, name: "B", capacity: 20 });
    expect(overCapacity.ok).toBe(false);
  });
  it("allows custom-role edits only within the creator's original permission ceiling", async () => {
    const created = await createCustomRole("school-elite", "demo-user-school_owner", "school_owner", { name: "Coordinator", description: "Demo role", permissions: ["dashboard.view"] });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const updated = await updateCustomRole("school-elite", "demo-user-school_owner", "school_owner", created.data.id, { name: "Academic Coordinator", description: "Updated demo role", permissions: ["dashboard.view", "platform.manage"] });
    expect(updated.ok).toBe(false);
    const renamed = await updateCustomRole("school-elite", "demo-user-school_owner", "school_owner", created.data.id, { name: "Academic Coordinator", description: "Updated demo role", permissions: ["dashboard.view"] });
    expect(renamed.ok).toBe(true);
    const deactivated = await deactivateCustomRole("school-elite", "demo-user-school_owner", "school_owner", created.data.id);
    expect(deactivated.ok).toBe(true);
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
