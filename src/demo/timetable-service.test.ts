import "fake-indexeddb/auto";
import {beforeEach,describe,expect,it} from "vitest";
import {db,seedDemoData} from "@/demo/db";
import {saveTimetableSettings,saveTimetableSlot,listTimetable} from "@/services/timetable-service";
beforeEach(async()=>{await db.delete();await db.open();await seedDemoData();});
describe("timetable service school and role scope",()=>{
 it("shows a teacher only their own assigned timetable and parent only linked children",async()=>{const assignment=(await db.assignments.where("schoolId").equals("school-elite").first())!;const session=(await db.sessions.get(assignment.academicSessionId))!;const section=(await db.sections.get(assignment.sectionId))!;const subject=(await db.subjects.get(assignment.subjectId))!;const teacher=(await db.staff.get(assignment.staffId))!;const settings=await saveTimetableSettings("school-elite","demo-user-school_owner","school_owner",{workingDays:["monday"],periods:[{id:"p1",label:"Period 1",startTime:"09:00",endTime:"09:40",kind:"lesson"}]});expect(settings.ok).toBe(true);const saved=await saveTimetableSlot("school-elite","demo-user-teacher","teacher",{sessionId:session.id,classId:assignment.classId,sectionId:section.id,day:"monday",periodId:"p1",subjectId:subject.id,teacherId:teacher.id});expect(saved.ok,saved.ok?"":saved.error.message).toBe(true);const teacherView=await listTimetable("school-elite","demo-user-teacher","teacher");expect(teacherView.slots).toHaveLength(1);const parentView=await listTimetable("school-elite","demo-user-parent","parent");expect(parentView.slots).toHaveLength(1);const unrelated=await listTimetable("school-noor","demo-user-parent","parent");expect(unrelated.slots).toHaveLength(0);});
 it("prevents a teacher from changing school-wide period settings",async()=>{const result=await saveTimetableSettings("school-elite","demo-user-teacher","teacher",{workingDays:["monday"],periods:[{id:"p1",label:"P1",startTime:"09:00",endTime:"09:40",kind:"lesson"}]});expect(result.ok).toBe(false);});
});

it("exposes only scheduled school holidays as timetable exceptions",async()=>{
 const {createSchoolEvent}=await import("@/services/events-service");
 await createSchoolEvent("school-elite","demo-user-school_owner","school_owner",{title:"Winter closure",description:"Campus closed",eventType:"holiday",startDate:"2026-12-21",endDate:"2026-12-22",audience:"all"});
 await createSchoolEvent("school-elite","demo-user-school_owner","school_owner",{title:"Cancelled closure",description:"No longer closed",eventType:"holiday",startDate:"2026-12-23",endDate:"2026-12-23",audience:"all"}).then(async r=>{if(r.ok)await db.events.update(r.data.id,{status:"cancelled"});});
 const view=await listTimetable("school-elite","demo-user-parent","parent");
 expect(view.holidays.map(h=>h.title)).toEqual(["Winter closure"]);
 const other=await listTimetable("school-noor","demo-user-parent","parent");
 expect(other.holidays).toEqual([]);
});
