import type { RecordBase } from "@/shared/demo-types";
export type PaymentMethod = "cash" | "bank_transfer" | "online_recorded";
export interface FeePayment extends RecordBase { paymentNo:string; studentId:string; amountPaisa:number; method:PaymentMethod; referenceNumber?:string; collectorId:string; idempotencyKey:string; note?:string }
export interface PaymentAllocation extends RecordBase { paymentId:string; invoiceId:string; studentId:string; amountPaisa:number }
export interface FeeReceipt extends RecordBase { receiptNo:string; paymentId:string; studentId:string; schoolName:string; schoolAddress:string; schoolPhone:string; schoolEmail:string; duplicatePrintCount:number }
export interface ReceiptSequence extends RecordBase { year:number; nextNumber:number }
export interface RefundRequest extends RecordBase { invoiceId:string; paymentId:string; studentId:string; amountPaisa:number; reason:string; requestedBy:string; status:"pending"|"approved"|"rejected"; reviewedBy?:string; reviewedAt?:string }
export interface FeeRefund extends RecordBase { refundNo:string; requestId:string; paymentId:string; invoiceId:string; studentId:string; amountPaisa:number; reason:string; approvedBy:string }
export interface PaymentReversal extends RecordBase { paymentId:string; reason:string; approvedBy:string; reversedAmountPaisa:number }
export type FinanceLedgerKind = "invoice_line" | "payment" | "payment_reversal" | "refund";
export interface FinanceLedgerEntry extends RecordBase { invoiceId:string; studentId:string; kind:FinanceLedgerKind; amountPaisa:number; paymentId?:string; refundId?:string; idempotencyKey?:string; description:string }
