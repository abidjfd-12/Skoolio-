import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db, seedDemoData } from "@/demo/db";
import { saveTimetableSettings, saveTimetableSlot } from "@/services/timetable-service";

beforeEach(async () => {
  await db.delete();
  await db.open();
  await seedDemoData();
});

describe("Phase 1 timetable conflict QA", () => {
  it("blocks a second slot for the same teacher and period with an actionable message", async () => {
    const assignment = (await db.assignments.where("schoolId").equals("school-elite").first())!;
    const session = (await db.sessions.get(assignment.academicSessionId))!;
    const section = (await db.sections.get(assignment.sectionId))!;
    const subject = (await db.subjects.get(assignment.subjectId))!;
    const teacher = (await db.staff.get(assignment.staffId))!;
    const settings = await saveTimetableSettings("school-elite", "demo-user-school_owner", "school_owner", {
      workingDays: ["monday"],
      periods: [{ id: "qa-p1", label: "QA Period 1", startTime: "09:00", endTime: "09:40", kind: "lesson" }],
    });
    expect(settings.ok).toBe(true);
    const input = {
      sessionId: session.id,
      classId: assignment.classId,
      sectionId: section.id,
      day: "monday" as const,
      periodId: "qa-p1",
      subjectId: subject.id,
      teacherId: teacher.id,
    };
    const first = await saveTimetableSlot("school-elite", "demo-user-school_owner", "school_owner", input);
    expect(first.ok).toBe(true);
    const conflict = await saveTimetableSlot("school-elite", "demo-user-school_owner", "school_owner", input);
    expect(conflict.ok).toBe(false);
    if (!conflict.ok) expect(conflict.error.message.toLowerCase()).toMatch(/teacher|already|conflict/);
  });
});
