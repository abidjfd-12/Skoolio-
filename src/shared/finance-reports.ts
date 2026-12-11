import { ageingBucket } from "@/shared/finance";
export interface ReportPayment { id:string; amountPaisa:number; method:"cash"|"bank_transfer"|"online_recorded"; collectorId:string; createdAt:string }
export interface ReportAllocation { invoiceId:string; amountPaisa:number; paymentId:string }
export interface ReportInvoice { id:string; dueDate:string; balancePaisa:number; classId:string }
export interface ReportRefund { amountPaisa:number; createdAt:string }
export interface ReportAdjustment { kind:string; amountPaisa:number; status:string }
export interface FinanceReportInput { asOf:string; payments:ReportPayment[]; allocations:ReportAllocation[]; invoices:ReportInvoice[]; refunds:ReportRefund[]; adjustments:ReportAdjustment[] }
export interface FinanceReport { dailyCollectionPaisa:number; monthlyCollectionPaisa:number; outstandingDuesPaisa:number; discountsAndWaiversPaisa:number; refundsPaisa:number; collectionByClass:{label:string;amountPaisa:number}[]; collectionByMethod:{label:string;amountPaisa:number}[]; collectorTotals:{label:string;amountPaisa:number}[]; ageing:{label:string;amountPaisa:number}[]; monthlyCollection:{label:string;amountPaisa:number}[] }
export function buildFinanceReport(input:FinanceReportInput):FinanceReport {
 const month=input.asOf.slice(0,7),day=input.asOf.slice(0,10);
 const sum=(rows:{amountPaisa:number}[])=>rows.reduce((total,row)=>total+row.amountPaisa,0);
 const daily=input.payments.filter(p=>p.createdAt.slice(0,10)===day);
 const monthly=input.payments.filter(p=>p.createdAt.slice(0,7)===month);
 const methodMap=new Map<string,number>(),collectorMap=new Map<string,number>(),classMap=new Map<string,number>();
 for(const payment of input.payments){methodMap.set(payment.method,(methodMap.get(payment.method)??0)+payment.amountPaisa);collectorMap.set(payment.collectorId,(collectorMap.get(payment.collectorId)??0)+payment.amountPaisa);}
 const paymentById=new Map(input.payments.map(p=>[p.id,p]));
 const invoiceById=new Map(input.invoices.map(i=>[i.id,i]));
 for(const allocation of input.allocations){const payment=paymentById.get(allocation.paymentId),invoice=invoiceById.get(allocation.invoiceId);if(payment&&invoice)classMap.set(invoice.classId,(classMap.get(invoice.classId)??0)+allocation.amountPaisa);}
 const ageingMap=new Map<string,number>();for(const invoice of input.invoices){if(invoice.balancePaisa<=0)continue;const bucket=ageingBucket(invoice.dueDate,input.asOf);ageingMap.set(bucket,(ageingMap.get(bucket)??0)+invoice.balancePaisa);}
 const months:string[]=[];const [year,monthNumber]=month.split("-").map(Number);for(let offset=5;offset>=0;offset--){const d=new Date(Date.UTC(year,monthNumber-1-offset,1));months.push(d.toISOString().slice(0,7));}
 const monthRows=months.map(key=>({label:key,amountPaisa:sum(input.payments.filter(p=>p.createdAt.slice(0,7)===key))}));
 const labels=["current","0-30","31-60","60+"];
 return {dailyCollectionPaisa:sum(daily),monthlyCollectionPaisa:sum(monthly),outstandingDuesPaisa:sum(input.invoices.map(i=>({amountPaisa:Math.max(0,i.balancePaisa)}))),discountsAndWaiversPaisa:sum(input.adjustments.filter(a=>a.status==="applied"&&["discount","concession","scholarship","waiver"].includes(a.kind)).map(a=>({amountPaisa:Math.abs(a.amountPaisa)}))),refundsPaisa:sum(input.refunds),collectionByClass:[...classMap].map(([label,amountPaisa])=>({label,amountPaisa})).sort((a,b)=>b.amountPaisa-a.amountPaisa),collectionByMethod:[...methodMap].map(([label,amountPaisa])=>({label,amountPaisa})),collectorTotals:[...collectorMap].map(([label,amountPaisa])=>({label,amountPaisa})).sort((a,b)=>b.amountPaisa-a.amountPaisa),ageing:labels.map(label=>({label,amountPaisa:ageingMap.get(label)??0})),monthlyCollection:monthRows};
}
