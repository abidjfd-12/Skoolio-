import type { RecordBase } from "@/shared/demo-types";
export type FeeFrequency = "monthly" | "one_time" | "per_exam";
export type FeeAdjustmentKind = "discount" | "concession" | "scholarship" | "waiver" | "late_fee";
export interface FeeHead extends RecordBase { name:string; code:string; active:boolean }
export interface FeeStructure extends RecordBase { sessionId:string; classId:string; sectionId?:string; headId:string; amountPaisa:number; frequency:FeeFrequency; dueDay:number }
export interface StudentFeeOverride extends RecordBase { studentId:string; headId:string; amountPaisa:number; reason:string }
export interface FeeInvoice extends RecordBase { invoiceNo:string; studentId:string; sessionId:string; periodKey:string; dueDate:string; totalPaisa:number; status:"Unpaid"|"Partial"|"Paid"|"Overdue"|"Cancelled" }
export interface FeeInvoiceLine extends RecordBase { invoiceId:string; studentId:string; sessionId:string; periodKey:string; headId:string; description:string; amountPaisa:number; kind:"fee"|"adjustment"|"late_fee" }
export interface FeeAdjustment extends RecordBase { invoiceId:string; studentId:string; kind:FeeAdjustmentKind; amountPaisa:number; reason:string; status:"applied"|"pending_approval"|"rejected"; requestedBy:string; approvedBy?:string; approvalPercent?:number; cycleKey?:string }
export interface LateFeeRule extends RecordBase { mode:"flat"|"per_day"; flatAmountPaisa:number; perDayPaisa:number; graceDays:number; capPaisa:number; active:boolean }
export interface InvoiceSequence extends RecordBase { year:number; nextNumber:number }
