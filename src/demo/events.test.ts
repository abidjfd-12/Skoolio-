import "fake-indexeddb/auto";
import {beforeEach,describe,expect,it} from "vitest";
import {db,seedDemoData} from "@/demo/db";
import {createSchoolEvent,sendEventReminders} from "@/services/events-service";
import {saveAttendance} from "@/services/phase2-service";
beforeEach(async()=>{await db.delete();await db.open();await seedDemoData();});
describe("school calendar event rules",()=>{
 it("deduplicates reminders for the same event and audience",async()=>{
  const created=await createSchoolEvent("school-elite","demo-user-school_owner","school_owner",{title:"Parent meeting",description:"Meet the teacher",eventType:"ptm",startDate:"2026-12-20",endDate:"2026-12-20",audience:"parents"});
  expect(created.ok).toBe(true);if(!created.ok)return;
  const first=await sendEventReminders("school-elite","demo-user-school_owner","school_owner",created.data.id);
  const second=await sendEventReminders("school-elite","demo-user-school_owner","school_owner",created.data.id);
  expect(first.ok&&first.data).toBe(1);expect(second.ok&&second.data).toBe(0);
 });
 it("blocks attendance on a scheduled school holiday",async()=>{
  await createSchoolEvent("school-elite","demo-user-school_owner","school_owner",{title:"Winter break",description:"School closed",eventType:"holiday",startDate:"2026-12-21",endDate:"2026-12-21",audience:"all"});
  const enrollment=(await db.enrollments.where("schoolId").equals("school-elite").first())!,session=(await db.sessions.get(enrollment.sessionId))!;
  const result=await saveAttendance("school-elite","demo-user-school_owner","school_owner",{sessionId:session.id,classId:enrollment.classId,sectionId:enrollment.sectionId,date:"2026-12-21",entries:[{studentId:enrollment.studentId,status:"present"}]});
  expect(result.ok).toBe(false);if(!result.ok)expect(result.error.message).toContain("holiday");
 });
});
