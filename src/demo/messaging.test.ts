import "fake-indexeddb/auto";
import {beforeEach,describe,expect,it} from "vitest";
import {db,seedDemoData} from "@/demo/db";
import {createParentMessage,listFlaggedMessageThreads,reportMessageThread,setSchoolMessagingEnabled} from "@/services/messaging-service";
beforeEach(async()=>{await db.delete();await db.open();await seedDemoData();});
describe("parent-teacher messaging controls",()=>{
 it("prevents a parent from messaging an unrelated teacher",async()=>{
  const unrelated=await db.staff.where("schoolId").equals("school-elite").filter(s=>s.fullName==="Hamza Ahmed").first();expect(unrelated).toBeTruthy();if(!unrelated)return;
  await db.staff.update(unrelated.id,{linkedUserId:"demo-user-school_admin"});
  const result=await createParentMessage("school-elite","demo-user-parent","parent",{studentId:"school-elite-student-1",teacherUserId:"demo-user-school_admin",subject:"Homework question",body:"Please call me."});
  expect(result.ok).toBe(false);if(!result.ok)expect(result.error.message).toMatch(/assigned to your linked child/i);
 });
 it("blocks new parent messages when school messaging is disabled",async()=>{
  const toggle=await setSchoolMessagingEnabled("school-elite","demo-user-school_owner","school_owner",false);expect(toggle.ok).toBe(true);
  const result=await createParentMessage("school-elite","demo-user-parent","parent",{studentId:"school-elite-student-1",teacherUserId:"demo-user-teacher",subject:"Homework question",body:"Please call me."});
  expect(result.ok).toBe(false);if(!result.ok)expect(result.error.message).toMatch(/disabled/i);
 });
 it("shows flagged threads only to school admin roles",async()=>{
  const created=await createParentMessage("school-elite","demo-user-parent","parent",{studentId:"school-elite-student-1",teacherUserId:"demo-user-teacher",subject:"Homework question",body:"Please call me."});expect(created.ok).toBe(true);if(!created.ok)return;
  const reported=await reportMessageThread("school-elite","demo-user-parent","parent",created.data.id,"Please review this conversation");expect(reported.ok).toBe(true);
  const audit=await db.auditLogs.where("schoolId").equals("school-elite").toArray();expect(audit.map(x=>x.action)).toContain("communication.message_created");expect(audit.map(x=>x.action)).toContain("communication.message_reported");
  expect(await listFlaggedMessageThreads("school-elite","parent")).toHaveLength(0);
  expect(await listFlaggedMessageThreads("school-elite","teacher")).toHaveLength(0);
  expect(await listFlaggedMessageThreads("school-elite","accountant")).toHaveLength(0);
  expect(await listFlaggedMessageThreads("school-elite","school_owner")).toHaveLength(1);
  expect(await listFlaggedMessageThreads("school-elite","principal")).toHaveLength(1);
  expect(await listFlaggedMessageThreads("school-elite","school_admin")).toHaveLength(1);
 });
});
