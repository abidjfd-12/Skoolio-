import {z} from "zod";
import {db,newId} from "@/demo/db";
import type {DemoRole} from "@/shared/demo-types";
import type {StudentLeaveRequest} from "@/shared/student-portal-types";
const now=()=>new Date().toISOString();
const schema=z.object({studentId:z.string(),startDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),endDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),reason:z.string().trim().min(5).max(500)}).refine(v=>v.endDate>=v.startDate,{message:"End date must be on or after start date."});
async function linked(schoolId:string,userId:string,role:DemoRole){const rows=await db.students.where("schoolId").equals(schoolId).toArray();return role==="student"?rows.filter(s=>s.studentUserId===userId):role==="parent"?rows.filter(s=>(s.parentUserIds??[]).includes(userId)):[];}
export async function getStudentPortalSnapshot(schoolId:string,userId:string,role:DemoRole){
 if(role!=="student"&&role!=="parent")throw Error("Only linked student and parent accounts can open this portal.");
 const students=await linked(schoolId,userId,role),ids=new Set(students.map(s=>s.id));
 const [enrollments,attendance,invoices,allReceipts,allPayments,exams,allMarks,allAssignments,submissions,allMaterials,allSlots,subjects,classes,sections,leaves]=await Promise.all([
 db.enrollments.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)&&x.status==="active").toArray(),
 db.attendance.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray(),
 db.feeInvoices.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray(),
 db.feeReceipts.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray(),
 db.feePayments.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray(),
 db.exams.where("schoolId").equals(schoolId).filter(x=>x.resultsPublished===true).toArray(),
 db.examMarks.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray(),
 db.homeworkAssignments.where("schoolId").equals(schoolId).filter(x=>x.status==="published").toArray(),
 db.homeworkSubmissions.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray(),
 db.studyMaterials.where("schoolId").equals(schoolId).toArray(),
 db.timetableSlots.where("schoolId").equals(schoolId).toArray(),
 db.subjects.where("schoolId").equals(schoolId).toArray(),db.classes.where("schoolId").equals(schoolId).toArray(),db.sections.where("schoolId").equals(schoolId).toArray(),
 db.studentLeaves.where("schoolId").equals(schoolId).filter(x=>ids.has(x.studentId)).toArray()
 ]);
 const classesFor=new Set(enrollments.map(e=>e.classId)),sectionsFor=new Set(enrollments.map(e=>e.sectionId)),sessionsFor=new Set(enrollments.map(e=>e.sessionId)),published=new Set(exams.map(e=>e.id));
 const receipts=allReceipts.flatMap(receipt=>{const payment=allPayments.find(row=>row.id===receipt.paymentId);return payment?[{receipt,payment}]:[];});
 return {students,enrollments,attendance,invoices,receipts,exams,marks:allMarks.filter(m=>published.has(m.examId)),assignments:allAssignments.filter(a=>classesFor.has(a.classId)&&sectionsFor.has(a.sectionId)&&sessionsFor.has(a.sessionId)),submissions,materials:allMaterials.filter(m=>classesFor.has(m.classId)&&sectionsFor.has(m.sectionId)),slots:allSlots.filter(s=>classesFor.has(s.classId)&&sectionsFor.has(s.sectionId)&&sessionsFor.has(s.sessionId)),subjects,classes,sections,leaves};
}
export async function requestStudentLeave(schoolId:string,userId:string,role:DemoRole,input:unknown){
 if(role!=="student"&&role!=="parent")return{ok:false as const,error:{code:"FORBIDDEN" as const,message:"Only a linked student or parent can request leave."}};
 try{const v=schema.parse(input),student=(await linked(schoolId,userId,role)).find(s=>s.id===v.studentId);if(!student)throw Error("Student is not linked to this account and school.");
 const enrollment=await db.enrollments.where("[schoolId+studentId]").equals([schoolId,student.id]).filter(e=>e.status==="active").first();if(!enrollment)throw Error("Active student enrollment not found.");
 const stamp=now(),row:StudentLeaveRequest={id:newId(),schoolId,studentId:student.id,sessionId:enrollment.sessionId,classId:enrollment.classId,sectionId:enrollment.sectionId,startDate:v.startDate,endDate:v.endDate,reason:v.reason,status:"pending",requestedBy:userId,createdAt:stamp,updatedAt:stamp,createdBy:userId};await db.studentLeaves.add(row);return{ok:true as const,data:row};
 }catch(e){return{ok:false as const,error:{code:"INVALID_OPERATION" as const,message:e instanceof Error?e.message:"Leave request failed."}};}
}
export async function decideStudentLeave(schoolId:string,actorId:string,role:DemoRole,id:string,approve:boolean){
 if(!["school_owner","principal","school_admin"].includes(role))return{ok:false as const,error:{code:"FORBIDDEN" as const,message:"Only school leadership can approve leave."}};
 try{const row=await db.studentLeaves.get(id);if(!row||row.schoolId!==schoolId||row.status!=="pending")throw Error("Pending leave request not found in this school.");
 const stamp=now(),next={...row,status:approve?"approved" as const:"rejected" as const,decidedBy:actorId,updatedAt:stamp};
 if(approve){for(let d=row.startDate;d<=row.endDate;){const holiday=await db.events.where("schoolId").equals(schoolId).filter(e=>e.eventType==="holiday"&&e.status==="scheduled"&&e.startDate<=d&&e.endDate>=d).first();if(!holiday){const old=await db.attendance.where("[schoolId+studentId+date]").equals([schoolId,row.studentId,d]).first();if(old)await db.attendance.update(old.id,{status:"leave",note:"Approved student leave",updatedAt:stamp});else await db.attendance.add({id:newId(),schoolId,studentId:row.studentId,sessionId:row.sessionId,classId:row.classId,sectionId:row.sectionId,date:d,status:"leave",note:"Approved student leave",markedBy:actorId,createdAt:stamp,updatedAt:stamp,createdBy:actorId});}const dt=new Date(d+"T12:00:00Z");dt.setUTCDate(dt.getUTCDate()+1);d=dt.toISOString().slice(0,10);}}
 await db.studentLeaves.put(next);await db.auditLogs.add({id:newId(),schoolId,actorId,action:approve?"attendance.student_leave_approved":"attendance.student_leave_rejected",entityType:"student_leave",entityId:id,details:row.reason,createdAt:stamp,updatedAt:stamp,createdBy:actorId});return{ok:true as const,data:next};
 }catch(e){return{ok:false as const,error:{code:"INVALID_OPERATION" as const,message:e instanceof Error?e.message:"Leave decision failed."}};}
}

export async function listPendingStudentLeaves(schoolId:string,role:DemoRole){
 if(!["school_owner","principal","school_admin"].includes(role))return [];
 return db.studentLeaves.where("schoolId").equals(schoolId).filter(x=>x.status==="pending").toArray();
}
