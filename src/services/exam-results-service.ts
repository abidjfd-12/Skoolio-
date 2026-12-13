import {db} from "@/demo/db";
import {runDemo} from "@/services/demo-service";
import type {DemoRole,Result} from "@/shared/demo-types";
export async function setExamResultsPublished(schoolId:string,actorId:string,role:DemoRole,examId:string,published:boolean):Promise<Result<boolean>>{
 return runDemo(role,"exams.publish_results",async()=>{const exam=await db.exams.get(examId);if(!exam||exam.schoolId!==schoolId||exam.status!=="scheduled")throw Error("Scheduled exam not found in this school.");const marks=await db.examMarks.where("[schoolId+examId]").equals([schoolId,examId]).toArray();const enrollments=await db.enrollments.where("schoolId").equals(schoolId).filter(e=>e.sessionId===exam.sessionId&&e.classId===exam.classId&&e.status==="active").toArray();if(published&&(marks.some(m=>m.status!=="submitted")||enrollments.some(e=>!marks.some(m=>m.studentId===e.studentId))))throw Error("Submit and lock marks for every enrolled student before publishing results.");const now=new Date().toISOString();await db.exams.put({...exam,resultsPublished:published,resultsPublishedAt:published?now:undefined,resultsPublishedBy:published?actorId:undefined,updatedAt:now});await db.auditLogs.add({id:crypto.randomUUID(),schoolId,actorId,action:published?"exams.results_published":"exams.results_unpublished",entityType:"exam",entityId:examId,details:published?"Results published":"Results unpublished",createdAt:now,updatedAt:now,createdBy:actorId});return published;});
}

import {z} from "zod";
export async function saveExamGpaScale(schoolId:string,actorId:string,role:DemoRole,input:unknown):Promise<Result<Record<string,number>>>{
 return runDemo(role,"settings.change",async()=>{
  const scale=z.record(z.string().trim().min(1).max(12),z.number().min(0).max(4)).refine(v=>Object.keys(v).length>0,{message:"Add at least one grade-to-GPA mapping."}).parse(input);
  const settings=await db.settings.where("schoolId").equals(schoolId).first();if(!settings)throw Error("School settings not found.");
  const stamp=new Date().toISOString();await db.settings.put({...settings,gpaScale:scale,updatedAt:stamp});
  await db.auditLogs.add({id:crypto.randomUUID(),schoolId,actorId,action:"settings.gpa_scale_updated",entityType:"school_settings",entityId:settings.id,details:Object.entries(scale).map(([grade,gpa])=>grade+"="+gpa).join(", "),createdAt:stamp,updatedAt:stamp,createdBy:actorId});
  return scale;
 });
}
