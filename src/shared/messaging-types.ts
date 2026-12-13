import type {RecordBase} from "@/shared/demo-types";
export interface MessageEntry {id:string;senderId:string;body:string;createdAt:string}
export interface MessageThread extends RecordBase {studentId:string;parentUserId:string;teacherUserId:string;teacherStaffId:string;subject:string;messages:MessageEntry[];flagged:boolean;reportedBy?:string;reportReason?:string;reportedAt?:string}
