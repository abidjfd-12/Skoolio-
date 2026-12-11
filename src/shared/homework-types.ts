import type { RecordBase } from "@/shared/demo-types";
export interface DemoAttachment { name:string; mimeType:string; size:number; dataUrl:string }
export type HomeworkStatus = "draft" | "published";
export type SubmissionStatus = "submitted" | "late" | "graded" | "returned";
export interface HomeworkAssignment extends RecordBase { sessionId:string; classId:string; sectionId:string; subjectId:string; teacherId:string; title:string; instructions:string; dueAt:string; maxMarks?:number; status:HomeworkStatus; allowResubmit:boolean; attachments:DemoAttachment[] }
export interface HomeworkSubmission extends RecordBase { assignmentId:string; studentId:string; text:string; attachments:DemoAttachment[]; submittedAt:string; status:SubmissionStatus; marks?:number; feedback?:string }
export interface StudyMaterial extends RecordBase { classId:string; sectionId:string; subjectId:string; teacherId:string; title:string; description:string; attachments:DemoAttachment[] }
