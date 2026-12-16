import type {RecordBase} from "@/shared/demo-types";
export interface LibraryBook extends RecordBase {isbn:string;title:string;author:string;category:string;copies:number;status:"active"|"archived"}
export interface LibraryLoan extends RecordBase {bookId:string;studentId:string;sessionId:string;issuedAt:string;dueDate:string;returnedAt?:string;finePaisa:number;status:"issued"|"returned"|"overdue"}
