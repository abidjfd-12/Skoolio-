import {describe,expect,it} from "vitest";
import {buildInvoiceCandidates,calculateLateFee,deriveInvoiceStatus} from "./fees";
const student={id:"s1",admissionDate:"2026-04-15",status:"active",classId:"c1",sectionId:"a"};
const structure={id:"f1",classId:"c1",headId:"tuition",amountPaisa:2500000,frequency:"monthly" as const,dueDay:10};
describe("pure fee invoice engine",()=>{
 it("creates a monthly invoice line only for admitted active students",()=>{expect(buildInvoiceCandidates({students:[student,{...student,id:"withdrawn",status:"withdrawn"},{...student,id:"future",admissionDate:"2027-01-01"}],structures:[structure],periodKey:"2026-12",existingKeys:[]})[0].totalPaisa).toBe(2500000);});
 it("is idempotent by student, period and fee head",()=>{expect(buildInvoiceCandidates({students:[student],structures:[structure],periodKey:"2026-12",existingKeys:["s1|2026-12|tuition"]})).toEqual([]);});
 it("supports student overrides without floating point money",()=>{const result=buildInvoiceCandidates({students:[student],structures:[structure],periodKey:"2026-12",existingKeys:[],overrides:[{studentId:"s1",headId:"tuition",amountPaisa:1500000}]});expect(result[0].totalPaisa).toBe(1500000);});
 it("does not bill one-time fees before the admission date",()=>{const result=buildInvoiceCandidates({students:[{...student,admissionDate:"2027-01-05"}],structures:[{...structure,frequency:"one_time"}],periodKey:"once",billingDate:"2026-12-31",existingKeys:[]});expect(result).toEqual([]);});
 it("filters monthly, one-time and exam frequencies by period",()=>{expect(buildInvoiceCandidates({students:[student],structures:[structure,{...structure,id:"once",headId:"admission",frequency:"one_time"},{...structure,id:"exam",headId:"exam",frequency:"per_exam"}],periodKey:"once",billingDate:"2026-12-01",existingKeys:[]})[0].lines.map(x=>x.headId)).toEqual(["admission"]);});
 it("derives paid, unpaid and overdue status from amount and due date",()=>{expect(deriveInvoiceStatus(0,"2026-12-01","2026-12-11")).toBe("Paid");expect(deriveInvoiceStatus(100,"2026-12-20","2026-12-11")).toBe("Unpaid");expect(deriveInvoiceStatus(100,"2026-12-01","2026-12-11")).toBe("Overdue");});
 it("calculates flat/per-day late fees with grace and cap",()=>{expect(calculateLateFee({mode:"flat",flatAmountPaisa:50000,perDayPaisa:10000,graceDays:3,capPaisa:100000,dueDate:"2026-12-01",asOf:"2026-12-03"})).toBe(0);expect(calculateLateFee({mode:"per_day",flatAmountPaisa:0,perDayPaisa:10000,graceDays:2,capPaisa:25000,dueDate:"2026-12-01",asOf:"2026-12-10"})).toBe(25000);});
});
