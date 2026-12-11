import type { RecordBase } from "@/shared/demo-types";
export type StaffAttendanceStatus = "present" | "absent" | "leave";
export interface StaffAttendanceRecord extends RecordBase { staffId:string; date:string; status:StaffAttendanceStatus; note?:string }
export interface StaffLeaveRequest extends RecordBase { staffId:string; startDate:string; endDate:string; days:number; paid:boolean; reason:string; status:"pending"|"approved"|"rejected"; approvedBy?:string }
export interface SalaryStructure extends RecordBase { staffId:string; basicPaisa:number; allowances:{name:string;amountPaisa:number}[]; deductions:{name:string;amountPaisa:number}[]; effectiveFrom:string; effectiveTo?:string; workingDaysPerMonth:number }
export interface PayrollAdvance extends RecordBase { staffId:string; kind:"advance"|"loan"; principalPaisa:number; outstandingPaisa:number; installmentPaisa:number; startMonth:string; status:"active"|"settled" }
export interface PayrollBonus extends RecordBase { staffId:string; payrollMonth:string; amountPaisa:number; reason:string; status:"pending"|"included" }
export interface PayrollAdjustment extends RecordBase { staffId:string; payrollMonth:string; kind:"earning"|"deduction"; amountPaisa:number; reason:string; previousRunId?:string }
export interface PayrollRun extends RecordBase { payrollMonth:string; status:"prepared"|"approved"|"paid"; preparedBy:string; approvedBy?:string; paidBy?:string; paymentMethod?:"cash"|"bank_transfer"; paymentReference?:string; paidAt?:string; totalGrossPaisa:number; totalDeductionsPaisa:number; totalNetPaisa:number }
export interface PayrollLine extends RecordBase { runId:string; staffId:string; basicPaisa:number; allowancesPaisa:number; bonusPaisa:number; adjustmentEarningsPaisa:number; adjustmentDeductionsPaisa:number; statutoryDeductionsPaisa:number; attendanceDeductionPaisa:number; advanceRecoveryPaisa:number; grossPaisa:number; totalDeductionsPaisa:number; netPaisa:number; scheduledDays:number; absentDays:number; unpaidLeaveDays:number; payslipNo:string }
export interface PayrollSequence extends RecordBase { year:number; nextNumber:number }
