import {z} from "zod";
import {db,newId} from "@/demo/db";
import type {DemoRole} from "@/shared/demo-types";
import type {MessageEntry,MessageThread} from "@/shared/messaging-types";
const startSchema=z.object({studentId:z.string().min(1),teacherUserId:z.string().min(1),subject:z.string().trim().min(3).max(100),body:z.string().trim().min(1).max(2000)});
const bodySchema=z.object({body:z.string().trim().min(1).max(2000)});
const adminRoles:DemoRole[]=["school_owner","principal","school_admin"];
const now=()=>new Date().toISOString();
async function linkedAssignment(schoolId:string,parentId:string,studentId:string,teacherUserId:string){
 const student=await db.students.get(studentId);
 if(!student||student.schoolId!==schoolId||!(student.parentUserIds??[]).includes(parentId))throw Error("Student is not linked to this parent account.");
 const enrollment=await db.enrollments.where("schoolId").equals(schoolId).filter(e=>e.studentId===studentId&&e.status==="active").first();
 if(!enrollment)throw Error("Linked child has no active enrollment.");
 const staff=await db.staff.where("schoolId").equals(schoolId).filter(s=>s.linkedUserId===teacherUserId&&s.status==="active").first();
 if(!staff)throw Error("Teacher is not an active staff member in this school.");
 const assignment=await db.assignments.where("schoolId").equals(schoolId).filter(a=>a.staffId===staff.id&&a.classId===enrollment.classId&&a.sectionId===enrollment.sectionId&&a.academicSessionId===enrollment.sessionId).first();
 if(!assignment)throw Error("You can only contact teachers assigned to your linked child's class.");
 return {student,staff};
}
async function messagingEnabled(schoolId:string){const settings=await db.settings.where("schoolId").equals(schoolId).first();return settings?.messagingEnabled!==false;}
export async function createParentMessage(schoolId:string,parentId:string,role:DemoRole,input:unknown){
 if(role!=="parent")return{ok:false as const,error:{code:"FORBIDDEN",message:"Only parents can start teacher conversations."}};
 try{if(!await messagingEnabled(schoolId))throw Error("School messaging is disabled.");const v=startSchema.parse(input);const {student,staff}=await linkedAssignment(schoolId,parentId,v.studentId,v.teacherUserId);const stamp=now();const entry:MessageEntry={id:newId(),senderId:parentId,body:v.body,createdAt:stamp};const thread:MessageThread={id:newId(),schoolId,studentId:student.id,parentUserId:parentId,teacherUserId:v.teacherUserId,teacherStaffId:staff.id,subject:v.subject,messages:[entry],flagged:false,createdAt:stamp,updatedAt:stamp,createdBy:parentId};await db.messageThreads.add(thread);await db.auditLogs.add({id:newId(),schoolId,actorId:parentId,action:"communication.message_created",entityType:"message_thread",entityId:thread.id,details:"Parent opened a conversation with an assigned teacher",createdAt:stamp,updatedAt:stamp,createdBy:parentId});return{ok:true as const,data:thread};}
 catch(error){return{ok:false as const,error:{code:"INVALID_OPERATION",message:error instanceof Error?error.message:"Unable to send message."}};}
}
export async function replyToMessageThread(schoolId:string,actorId:string,role:DemoRole,threadId:string,input:unknown){
 if(role!=="parent"&&role!=="teacher")return{ok:false as const,error:{code:"FORBIDDEN",message:"Only conversation participants can reply."}};
 try{if(!await messagingEnabled(schoolId))throw Error("School messaging is disabled.");const {body}=bodySchema.parse(input);const thread=await db.messageThreads.get(threadId);if(!thread||thread.schoolId!==schoolId)throw Error("Conversation not found.");if(role==="parent"&&thread.parentUserId!==actorId)throw Error("Conversation is not linked to this parent.");if(role==="teacher"&&thread.teacherUserId!==actorId)throw Error("Only the assigned teacher can reply.");const stamp=now(),entry:MessageEntry={id:newId(),senderId:actorId,body,createdAt:stamp};const updated={...thread,messages:[...thread.messages,entry],updatedAt:stamp};await db.messageThreads.put(updated);await db.auditLogs.add({id:newId(),schoolId,actorId,action:"communication.message_replied",entityType:"message_thread",entityId:thread.id,details:role==="parent"?"Parent replied to a conversation":"Teacher replied to a parent conversation",createdAt:stamp,updatedAt:stamp,createdBy:actorId});return{ok:true as const,data:updated};}
 catch(error){return{ok:false as const,error:{code:"INVALID_OPERATION",message:error instanceof Error?error.message:"Unable to reply."}};}
}
export async function reportMessageThread(schoolId:string,parentId:string,role:DemoRole,threadId:string,reason:string){
 if(role!=="parent")return{ok:false as const,error:{code:"FORBIDDEN",message:"Only the parent participant can report a conversation."}};
 try{const thread=await db.messageThreads.get(threadId);if(!thread||thread.schoolId!==schoolId||thread.parentUserId!==parentId)throw Error("Conversation not found for this parent.");const reportReason=z.string().trim().min(5).max(300).parse(reason);const stamp=now();const updated={...thread,flagged:true,reportedBy:parentId,reportReason,reportedAt:stamp,updatedAt:stamp};await db.messageThreads.put(updated);await db.auditLogs.add({id:newId(),schoolId,actorId:parentId,action:"communication.message_reported",entityType:"message_thread",entityId:thread.id,details:"Parent reported a conversation: "+reportReason,createdAt:stamp,updatedAt:stamp,createdBy:parentId});return{ok:true as const,data:updated};}
 catch(error){return{ok:false as const,error:{code:"INVALID_OPERATION",message:error instanceof Error?error.message:"Unable to report conversation."}};}
}
export async function listMessageThreads(schoolId:string,actorId:string,role:DemoRole){
 if(role==="parent")return db.messageThreads.where("[schoolId+parentUserId]").equals([schoolId,actorId]).toArray();
 if(role==="teacher")return db.messageThreads.where("[schoolId+teacherUserId]").equals([schoolId,actorId]).toArray();
 return [];
}
export async function listFlaggedMessageThreads(schoolId:string,role:DemoRole){
 if(!adminRoles.includes(role))return [];
 return db.messageThreads.where("schoolId").equals(schoolId).filter(thread=>thread.flagged).toArray();
}
export async function setSchoolMessagingEnabled(schoolId:string,actorId:string,role:DemoRole,enabled:boolean){
 if(!adminRoles.includes(role))return{ok:false as const,error:{code:"FORBIDDEN",message:"Only school leadership can change messaging settings."}};
 const settings=await db.settings.where("schoolId").equals(schoolId).first();if(!settings)return{ok:false as const,error:{code:"NOT_FOUND",message:"School settings were not found."}};
 const stamp=now();await db.settings.put({...settings,messagingEnabled:enabled,updatedAt:stamp});await db.auditLogs.add({id:newId(),schoolId,actorId,action:"communication.messaging_toggled",entityType:"school_settings",entityId:settings.id,details:enabled?"School messaging enabled":"School messaging disabled",createdAt:stamp,updatedAt:stamp,createdBy:actorId});return{ok:true as const,data:enabled};
}
