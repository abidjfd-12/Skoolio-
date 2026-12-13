import "fake-indexeddb/auto";
import {beforeEach,describe,expect,it} from "vitest";
import {db,seedDemoData} from "@/demo/db";
import {calculateInvoiceBalance} from "@/shared/finance";
import {generateInvoices,saveFeeStructure,listFees} from "@/services/fees-service";
import {approvePayrollRun,markPayrollPaid,preparePayrollRun} from "@/services/payroll-service";
import {approveFeeRefund,collectFeePayment,getInvoiceBalance,listFinance,markReceiptReprint,requestFeeRefund,reverseFeePayment,sendDefaulterReminders} from "@/services/finance-service";
beforeEach(async()=>{await db.delete();await db.open();await seedDemoData();});
async function invoiceFor(studentId="school-elite-student-1"){
 const session=(await db.sessions.where("schoolId").equals("school-elite").first())!;
 const section=(await db.sections.where("classId").equals("school-elite-class-1").filter(x=>x.name==="A").first())!;
 const structure=await saveFeeStructure("school-elite","demo-user-accountant","accountant",{sessionId:session.id,classId:"school-elite-class-1",sectionId:section.id,headId:"school-elite-feehead-tuition",amountPaisa:2500000,frequency:"monthly",dueDay:10});
 expect(structure.ok).toBe(true);
 const generated=await generateInvoices("school-elite","demo-user-accountant","accountant",{sessionId:session.id,periodKey:"2026-12",dueDate:"2026-12-10",classId:"school-elite-class-1",sectionId:section.id});
 expect(generated.ok).toBe(true);
 const invoice=(await db.feeInvoices.where("schoolId").equals("school-elite").filter(x=>x.studentId===studentId).first())!;
 return invoice;
}
async function pay(invoiceId:string,studentId="school-elite-student-1",amountPaisa=500000,idempotencyKey="demo-idempotency-key-0001"){
 return collectFeePayment("school-elite","demo-user-accountant","accountant",{studentId,invoiceIds:[invoiceId],amountPaisa,method:"cash",idempotencyKey});
}
describe("fee collection, receipts and immutable ledger",()=>{
 it("records partial payments once for a repeated idempotency key",async()=>{const invoice=await invoiceFor();const input={studentId:invoice.studentId,invoiceIds:[invoice.id],amountPaisa:500000,method:"cash",idempotencyKey:"replay-key-00000000001"};const first=await collectFeePayment("school-elite","demo-user-accountant","accountant",input);const replay=await collectFeePayment("school-elite","demo-user-accountant","accountant",input);expect(first.ok&&replay.ok).toBe(true);if(!first.ok||!replay.ok)return;expect(first.data.payment.id).toBe(replay.data.payment.id);expect(replay.data.duplicate).toBe(true);expect(await db.feePayments.where("schoolId").equals("school-elite").count()).toBe(1);expect(await db.financeLedger.where("schoolId").equals("school-elite").count()).toBe(1);expect((await getInvoiceBalance("school-elite",invoice)).balancePaisa).toBe(2000000);});
 it("blocks overpayments and requires a bank reference",async()=>{const invoice=await invoiceFor();const tooMuch=await pay(invoice.id,invoice.studentId,2600000,"overpay-key-00000000001");expect(tooMuch.ok).toBe(false);const bank=await collectFeePayment("school-elite","demo-user-accountant","accountant",{studentId:invoice.studentId,invoiceIds:[invoice.id],amountPaisa:10000,method:"bank_transfer",idempotencyKey:"bank-key-000000000001"});expect(bank.ok).toBe(false);});
 it("labels online entries as manually recorded and issues sequential receipts",async()=>{const invoice1=await invoiceFor();const invoice2=await invoiceFor("school-elite-student-2");const first=await collectFeePayment("school-elite","demo-user-accountant","accountant",{studentId:invoice1.studentId,invoiceIds:[invoice1.id],amountPaisa:10000,method:"online_recorded",idempotencyKey:"online-key-00000000001"});const second=await collectFeePayment("school-elite","demo-user-accountant","accountant",{studentId:invoice2.studentId,invoiceIds:[invoice2.id],amountPaisa:10000,method:"cash",idempotencyKey:"second-key-000000000001"});expect(first.ok&&second.ok).toBe(true);if(first.ok&&second.ok){expect(first.data.payment.note).toContain("no payment gateway connected");expect(first.data.receipt.receiptNo).toBe("RCPT-2026-0001");expect(second.data.receipt.receiptNo).toBe("RCPT-2026-0002");}});
 it("marks receipt reprints as duplicate copies",async()=>{const invoice=await invoiceFor();const result=await pay(invoice.id);expect(result.ok).toBe(true);if(!result.ok)return;const reprint=await markReceiptReprint("school-elite","demo-user-accountant","accountant",result.data.receipt.id);expect(reprint.ok&&reprint.data.duplicatePrintCount).toBe(1);const duplicate=await markReceiptReprint("school-elite","demo-user-accountant","accountant",result.data.receipt.id);expect(duplicate.ok&&duplicate.data.duplicatePrintCount).toBe(2);});
 it("scopes payment history to linked parents and students",async()=>{const invoice=await invoiceFor();await pay(invoice.id);const parent=await listFinance("school-elite","demo-user-parent","parent");expect(parent.payments).toHaveLength(1);const student=await listFinance("school-elite","demo-user-student","student");expect(student.payments).toHaveLength(1);const otherSchool=await listFinance("school-noor","demo-user-parent","parent");expect(otherSchool.payments).toHaveLength(0);});
});
describe("refund approval and payment reversal",()=>{
 it("requires a different approver and prevents refund beyond collected amount",async()=>{const invoice=await invoiceFor();const payment=await pay(invoice.id,invoice.studentId,300000,"refund-key-00000000001");expect(payment.ok).toBe(true);if(!payment.ok)return;const excessive=await requestFeeRefund("school-elite","demo-user-accountant","accountant",{invoiceId:invoice.id,paymentId:payment.data.payment.id,amountPaisa:400000,reason:"Excess refund test"});expect(excessive.ok).toBe(false);const request=await requestFeeRefund("school-elite","demo-user-accountant","accountant",{invoiceId:invoice.id,paymentId:payment.data.payment.id,amountPaisa:200000,reason:"Approved refund test"});expect(request.ok).toBe(true);if(!request.ok)return;const self=await approveFeeRefund("school-elite","demo-user-accountant","accountant",request.data.id,true);expect(self.ok).toBe(false);const approved=await approveFeeRefund("school-elite","demo-user-school_owner","school_owner",request.data.id,true);expect(approved.ok).toBe(true);expect((await getInvoiceBalance("school-elite",invoice)).balancePaisa).toBe(2400000);});
 it("records approved reversals as new ledger entries and prevents a second reversal",async()=>{const invoice=await invoiceFor();const payment=await pay(invoice.id,invoice.studentId,300000,"reverse-key-0000000001");expect(payment.ok).toBe(true);if(!payment.ok)return;const reversed=await reverseFeePayment("school-elite","demo-user-school_owner","school_owner",payment.data.payment.id,"Duplicate receipt correction");expect(reversed.ok).toBe(true);const again=await reverseFeePayment("school-elite","demo-user-school_owner","school_owner",payment.data.payment.id,"Second reversal attempt");expect(again.ok).toBe(false);expect((await getInvoiceBalance("school-elite",invoice)).balancePaisa).toBe(2500000);});
});

describe("phase 2 end-to-end workflow across both demo schools",()=>{
 it("collects two partial payments, issues receipts, refunds with separate approval and completes payroll in each school",async()=>{
  for(const schoolId of ["school-elite","school-noor"]){
   const student=(await db.students.where("schoolId").equals(schoolId).filter(s=>s.status==="active").first())!;
   const enrollment=(await db.enrollments.where("schoolId").equals(schoolId).filter(e=>e.studentId===student.id&&e.status==="active").first())!;
   const session=(await db.sessions.where("schoolId").equals(schoolId).filter(s=>s.status==="active").first())!;
   const head=(await db.feeHeads.where("schoolId").equals(schoolId).filter(h=>h.active).first())!;
   const structure=await saveFeeStructure(schoolId,"demo-user-accountant","accountant",{sessionId:session.id,classId:enrollment.classId,sectionId:enrollment.sectionId,headId:head.id,amountPaisa:1000000,frequency:"monthly",dueDay:10});
   expect(structure.ok).toBe(true);
   const generated=await generateInvoices(schoolId,"demo-user-accountant","accountant",{sessionId:session.id,periodKey:"2026-12",dueDate:"2026-12-10",classId:enrollment.classId,sectionId:enrollment.sectionId});
   expect(generated.ok).toBe(true);
   const invoice=(await db.feeInvoices.where("schoolId").equals(schoolId).filter(i=>i.studentId===student.id&&i.periodKey==="2026-12").first())!;
   const first=await collectFeePayment(schoolId,"demo-user-accountant","accountant",{studentId:student.id,invoiceIds:[invoice.id],amountPaisa:200000,method:"cash",idempotencyKey:schoolId+"-e2e-first-payment-key"});
   const second=await collectFeePayment(schoolId,"demo-user-accountant","accountant",{studentId:student.id,invoiceIds:[invoice.id],amountPaisa:300000,method:"bank_transfer",referenceNumber:"BANK-"+schoolId,idempotencyKey:schoolId+"-e2e-second-payment-key"});
   expect(first.ok&&second.ok).toBe(true);
   if(!first.ok||!second.ok)return;
   expect(first.data.receipt.receiptNo).toBe("RCPT-2026-0001");
   expect(second.data.receipt.receiptNo).toBe("RCPT-2026-0002");
   const request=await requestFeeRefund(schoolId,"demo-user-accountant","accountant",{invoiceId:invoice.id,paymentId:second.data.payment.id,amountPaisa:50000,reason:"E2E partial refund"});
   expect(request.ok).toBe(true);
   if(!request.ok)return;
   const refund=await approveFeeRefund(schoolId,"demo-user-school_owner","school_owner",request.data.id,true);
   expect(refund.ok).toBe(true);
   expect((await getInvoiceBalance(schoolId,invoice)).balancePaisa).toBe(550000);
   const prepared=await preparePayrollRun(schoolId,"demo-user-hr_manager","hr_manager","2026-12");
   expect(prepared.ok).toBe(true);
   if(!prepared.ok)return;
   const approved=await approvePayrollRun(schoolId,"demo-user-school_owner","school_owner",prepared.data.run.id);
   expect(approved.ok).toBe(true);
   const paid=await markPayrollPaid(schoolId,"demo-user-school_owner","school_owner",prepared.data.run.id,{method:"bank_transfer",reference:"PAYROLL-"+schoolId});
   expect(paid.ok).toBe(true);
   const otherSchool=schoolId==="school-elite"?"school-noor":"school-elite";
   const otherFinance=await listFinance(otherSchool,undefined,"accountant");
   expect(otherFinance.payments.some(p=>p.id===first.data.payment.id||p.id===second.data.payment.id)).toBe(false);
  }
 });
});

describe("idempotent in-app defaulter reminders",()=>{
 it("creates at most one reminder per linked parent, invoice and month",async()=>{const invoice=await invoiceFor();const first=await sendDefaulterReminders("school-elite","demo-user-accountant","accountant","2026-12-11");const second=await sendDefaulterReminders("school-elite","demo-user-accountant","accountant","2026-12-20");expect(first.ok).toBe(true);expect(second.ok).toBe(true);const rows=await db.notifications.where("schoolId").equals("school-elite").filter(n=>Boolean(n.dedupeKey?.includes(invoice.id))).toArray();expect(rows.length).toBeGreaterThan(0);expect(rows.every(n=>n.dedupeKey?.endsWith("2026-12"))).toBe(true);if(first.ok&&second.ok)expect(second.data.created).toBe(0);});
});

describe("finance data role isolation",()=>{
 it("does not expose fee or finance records to teacher, HR Manager or principal",async()=>{for(const [userId,role] of [["demo-user-teacher","teacher"],["demo-user-hr_manager","hr_manager"],["demo-user-principal","principal"]] as const){const fees=await listFees("school-elite",userId,role);const finance=await listFinance("school-elite",userId,role);expect(fees.invoices).toHaveLength(0);expect(fees.structures).toHaveLength(0);expect(finance.payments).toHaveLength(0);expect(finance.ledger).toHaveLength(0);}});
 it("keeps full finance data limited to Accountant and School Owner",async()=>{const accountant=await listFinance("school-elite","demo-user-accountant","accountant");const owner=await listFinance("school-elite","demo-user-school_owner","school_owner");expect(accountant).toHaveProperty("payments");expect(owner).toHaveProperty("ledger");});
});


describe("ledger reconciliation under mixed payment activity",()=>{
 it("reconciles deterministic randomized partial payments, one refund and one reversal",async()=>{
  const invoice=await invoiceFor();
  let seed=731;
  const amounts:number[]=[];
  for(let index=0;index<7;index++){
   seed=(seed*48271)%2147483647;
   amounts.push(50000+(seed%100000));
  }
  const payments:{id:string;amountPaisa:number}[]=[];
  for(let index=0;index<amounts.length;index++){
   const result=await pay(invoice.id,invoice.studentId,amounts[index],`random-ledger-key-${String(index).padStart(4,"0")}`);
   expect(result.ok).toBe(true);
   if(!result.ok)return;
   payments.push(result.data.payment);
  }
  const refundAmount=Math.min(25000,Math.floor(payments[0].amountPaisa/2));
  const request=await requestFeeRefund("school-elite","demo-user-accountant","accountant",{
   invoiceId:invoice.id,paymentId:payments[0].id,amountPaisa:refundAmount,reason:"Deterministic ledger reconciliation"
  });
  expect(request.ok).toBe(true);
  if(!request.ok)return;
  const refund=await approveFeeRefund("school-elite","demo-user-school_owner","school_owner",request.data.id,true);
  expect(refund.ok).toBe(true);
  const reversed=await reverseFeePayment("school-elite","demo-user-school_owner","school_owner",payments[payments.length-1].id,"Ledger reconciliation reversal");
  expect(reversed.ok).toBe(true);
  const entries=await db.financeLedger.where("invoiceId").equals(invoice.id).toArray();
  const paymentIds=new Set(payments.map(payment=>payment.id));
  const ownPaymentEntries=entries.filter(entry=>entry.kind==="payment"&&entry.paymentId&&paymentIds.has(entry.paymentId));
  const ownReversalEntries=entries.filter(entry=>entry.kind==="payment_reversal"&&entry.paymentId===payments[payments.length-1].id);
  const ownRefundEntries=entries.filter(entry=>entry.kind==="refund"&&entry.paymentId===payments[0].id);
  expect(ownPaymentEntries).toHaveLength(payments.length);
  expect(ownReversalEntries.reduce((sum,entry)=>sum+Math.abs(entry.amountPaisa),0)).toBe(payments[payments.length-1].amountPaisa);
  expect(ownRefundEntries.reduce((sum,entry)=>sum+Math.abs(entry.amountPaisa),0)).toBe(refundAmount);
  const lines=await db.feeInvoiceLines.where("invoiceId").equals(invoice.id).toArray();
  const balance=await getInvoiceBalance("school-elite",invoice);
  const reconciled=calculateInvoiceBalance({invoiceLinesPaisa:lines.reduce((sum,line)=>sum+line.amountPaisa,0),entries:entries.map(entry=>({kind:entry.kind,amountPaisa:entry.amountPaisa}))});
  expect(balance).toEqual(reconciled);
  expect(balance.paidPaisa).toBeGreaterThanOrEqual(0);
  expect(balance.refundedPaisa).toBeGreaterThanOrEqual(refundAmount);
 });
});

describe("parent fee statement isolation",()=>{
 it("shows only linked children's invoices and never another school's fees",async()=>{
  await invoiceFor();
  const parentFees=await listFees("school-elite","demo-user-parent","parent");
  expect(parentFees.students).toHaveLength(1);
  expect(parentFees.invoices.length).toBeGreaterThan(0);
  expect(parentFees.invoices.every(invoice=>invoice.studentId===parentFees.students[0].id)).toBe(true);
  const schoolInvoices=await db.feeInvoices.where("schoolId").equals("school-elite").toArray();
  expect(schoolInvoices.some(invoice=>invoice.studentId!==parentFees.students[0].id)).toBe(true);
  const otherSchoolFees=await listFees("school-noor","demo-user-parent","parent");
  expect(otherSchoolFees.invoices).toHaveLength(0);
  expect(otherSchoolFees.lines).toHaveLength(0);
 });
});
