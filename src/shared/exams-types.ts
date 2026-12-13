import type { RecordBase } from "@/shared/demo-types";
export type ExamKind = "unit_test" | "mid_term" | "final" | "custom";
export type ExamStatus = "draft" | "scheduled" | "completed" | "cancelled";
export type MarkStatus = "draft" | "submitted";
export type MarkFlag = "present" | "absent" | "exempt";
export interface ExamTerm extends RecordBase { sessionId:string; name:string; startDate:string; endDate:string; status:"planned"|"active"|"closed" }
export interface ExamRecord extends RecordBase { termId:string; sessionId:string; kind:ExamKind; title:string; classId:string; subjectId:string; date:string; startTime:string; endTime:string; roomId?:string; maxMarks:number; passingMarks:number; weightage:number; status:ExamStatus; resultsPublished?:boolean; resultsPublishedAt?:string; resultsPublishedBy?:string }
export interface ExamMark extends RecordBase { examId:string; studentId:string; marks:number|null; flag:MarkFlag; status:MarkStatus; submittedAt?:string; submittedBy?:string }
