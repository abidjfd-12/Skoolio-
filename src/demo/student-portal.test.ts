import "fake-indexeddb/auto";
import {beforeEach,describe,expect,it} from "vitest";
import {db,seedDemoData} from "@/demo/db";
import {getStudentPortalSnapshot,requestStudentLeave,decideStudentLeave} from "@/services/student-portal-service";
import {setExamResultsPublished} from "@/services/exam-results-service";
import {scheduleExam,createExamTerm,saveExamMark,submitExamMarks} from "@/services/exams-service";
beforeEach(async()=>{await db.delete();await db.open();await seedDemoData();});
describe("parent and student portal scope",()=>{
 it("returns only a student's own record and only parent-linked children",async()=>{
  const student=await getStudentPortalSnapshot("school-elite","demo-user-student","student");
  const parent=await getStudentPortalSnapshot("school-elite","demo-user-parent","parent");
  expect(student.students.map(s=>s.id)).toEqual(["school-elite-student-1"]);
  expect(parent.students.map(s=>s.id)).toEqual(["school-elite-student-1"]);
  const otherSchool=await getStudentPortalSnapshot("school-noor","demo-user-parent","parent");expect(otherSchool.students.map(s=>s.id)).toEqual(["school-noor-student-1"]);expect(otherSchool.students.some(s=>s.id==="school-elite-student-1")).toBe(false);
 });
 it("returns only fee receipts belonging to the student's own or parent-linked records",async()=>{
  const stamp="2026-12-13T00:00:00.000Z";
  await db.feePayments.bulkAdd([
   {id:"portal-payment-1",schoolId:"school-elite",paymentNo:"PAY-1",studentId:"school-elite-student-1",amountPaisa:125000,method:"cash",collectorId:"demo-user-accountant",idempotencyKey:"portal-pay-1",createdAt:stamp,updatedAt:stamp,createdBy:"demo-user-accountant"},
   {id:"portal-payment-2",schoolId:"school-elite",paymentNo:"PAY-2",studentId:"school-elite-student-2",amountPaisa:90000,method:"bank_transfer",collectorId:"demo-user-accountant",idempotencyKey:"portal-pay-2",createdAt:stamp,updatedAt:stamp,createdBy:"demo-user-accountant"}
  ]);
  await db.feeReceipts.bulkAdd([
   {id:"portal-receipt-1",schoolId:"school-elite",receiptNo:"RCPT-PORTAL-1",paymentId:"portal-payment-1",studentId:"school-elite-student-1",schoolName:"Elite Public School",schoolAddress:"Quetta",schoolPhone:"",schoolEmail:"",duplicatePrintCount:0,createdAt:stamp,updatedAt:stamp,createdBy:"demo-user-accountant"},
   {id:"portal-receipt-2",schoolId:"school-elite",receiptNo:"RCPT-PORTAL-2",paymentId:"portal-payment-2",studentId:"school-elite-student-2",schoolName:"Elite Public School",schoolAddress:"Quetta",schoolPhone:"",schoolEmail:"",duplicatePrintCount:0,createdAt:stamp,updatedAt:stamp,createdBy:"demo-user-accountant"}
  ]);
  const parent=await getStudentPortalSnapshot("school-elite","demo-user-parent","parent");
  const student=await getStudentPortalSnapshot("school-elite","demo-user-student","student");
  expect(parent.receipts.map(x=>x.receipt.receiptNo)).toEqual(["RCPT-PORTAL-1"]);
  expect(parent.receipts[0].payment.amountPaisa).toBe(125000);
  expect(student.receipts.map(x=>x.receipt.receiptNo)).toEqual(["RCPT-PORTAL-1"]);
 });
 it("rejects a leave request for a child not linked to the parent",async()=>{
  const result=await requestStudentLeave("school-elite","demo-user-parent","parent",{studentId:"school-elite-student-2",startDate:"2026-12-20",endDate:"2026-12-21",reason:"Family travel"});
  expect(result.ok).toBe(false);
 });
 it("approved leave updates attendance and records an audit event",async()=>{
  const request=await requestStudentLeave("school-elite","demo-user-parent","parent",{studentId:"school-elite-student-1",startDate:"2026-12-22",endDate:"2026-12-22",reason:"Medical appointment"});
  expect(request.ok).toBe(true);if(!request.ok)return;
  const approved=await decideStudentLeave("school-elite","demo-user-school_owner","school_owner",request.data.id,true);
  expect(approved.ok).toBe(true);
  expect(await db.attendance.where("[schoolId+studentId+date]").equals(["school-elite","school-elite-student-1","2026-12-22"]).first()).toMatchObject({status:"leave"});
  expect(await db.auditLogs.where("schoolId").equals("school-elite").filter(x=>x.action==="attendance.student_leave_approved").count()).toBe(1);
 });
 it("keeps unpublished exam results out of the parent snapshot",async()=>{
  const assignment=(await db.assignments.where("schoolId").equals("school-elite").first())!,session=assignment.academicSessionId;
  const term=await createExamTerm("school-elite","demo-user-school_owner","school_owner",{sessionId:session,name:"Portal Test Term",startDate:"2026-04-01",endDate:"2027-03-31"});
  expect(term.ok).toBe(true);if(!term.ok)return;
  const exam=await scheduleExam("school-elite","demo-user-school_owner","school_owner",{termId:term.data.id,kind:"unit_test",title:"Hidden until published",classId:assignment.classId,subjectId:assignment.subjectId,date:"2026-12-20",startTime:"09:00",endTime:"10:00",maxMarks:50,passingMarks:20,weightage:100});
  expect(exam.ok).toBe(true);if(!exam.ok)return;
  const enrollment=await db.enrollments.where("schoolId").equals("school-elite").filter(e=>e.classId===assignment.classId&&e.sessionId===session&&e.status==="active").first();if(!enrollment)return;
  const saved=await saveExamMark("school-elite","demo-user-school_owner","school_owner",{examId:exam.data.id,studentId:enrollment.studentId,marks:40,flag:"present"});expect(saved.ok).toBe(true);
  await submitExamMarks("school-elite","demo-user-school_owner","school_owner",exam.data.id);
  const published=await getStudentPortalSnapshot("school-elite","demo-user-parent","parent");expect(published.exams.some(e=>e.id===exam.data.id)).toBe(false);
  const incomplete=await setExamResultsPublished("school-elite","demo-user-school_owner","school_owner",exam.data.id,true);expect(incomplete.ok).toBe(false);
 });
 it("blocks a teacher from entering marks for an unassigned subject",async()=>{
  const assignment=(await db.assignments.where("schoolId").equals("school-elite").first())!,subject=(await db.subjects.where("schoolId").equals("school-elite").filter(s=>s.classId===assignment.classId&&s.id!==assignment.subjectId).first())!;
  const term=await createExamTerm("school-elite","demo-user-school_owner","school_owner",{sessionId:assignment.academicSessionId,name:"Assignment Test Term",startDate:"2026-04-01",endDate:"2027-03-31"});if(!term.ok)return;
  const exam=await scheduleExam("school-elite","demo-user-school_owner","school_owner",{termId:term.data.id,kind:"unit_test",title:"Unassigned subject",classId:assignment.classId,subjectId:subject.id,date:"2026-12-20",startTime:"09:00",endTime:"10:00",maxMarks:50,passingMarks:20,weightage:100});if(!exam.ok)return;
  const student=(await db.students.where("schoolId").equals("school-elite").first())!;
  const denied=await saveExamMark("school-elite","demo-user-teacher","teacher",{examId:exam.data.id,studentId:student.id,marks:20,flag:"present"});expect(denied.ok).toBe(false);
 });
});
