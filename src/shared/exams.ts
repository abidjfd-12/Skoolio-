import type { ExamRecord, ExamMark } from "@/shared/exams-types";
export interface GradeBand { label:string; min:number; max:number }
export interface SubjectResult { examId:string; subjectId:string; studentId:string; total:number; max:number; percentage:number; grade:string; passed:boolean; gpa:number }
export function gradeForPercentage(value:number,bands:GradeBand[]):string {
 const band=[...bands].sort((a,b)=>b.min-a.min).find(x=>value>=x.min&&value<=x.max);
 return band?.label ?? "N/A";
}
export function calculateSubjectResult(exam:ExamRecord,mark:ExamMark,bands:GradeBand[],gpaScale:Record<string,number>={}):SubjectResult|null {
 if(mark.flag!=="present"||mark.marks===null)return null;
 if(!Number.isFinite(mark.marks)||mark.marks<0||mark.marks>exam.maxMarks)return null;
 const percentage=exam.maxMarks===0?0:mark.marks/exam.maxMarks*100;
 const grade=gradeForPercentage(percentage,bands);
 return {examId:exam.id,subjectId:exam.subjectId,studentId:mark.studentId,total:mark.marks,max:exam.maxMarks,percentage,grade,passed:mark.marks>=exam.passingMarks,gpa:gpaScale[grade]??0};
}
export function validateMarkValue(value:number|null,flag:"present"|"absent"|"exempt",maxMarks:number):boolean {
 if(flag!=="present")return value===null;
 return value!==null&&Number.isFinite(value)&&value>=0&&value<=maxMarks;
}
export function weightedPercentage(results:Array<{percentage:number;weightage:number}>):number {
 const valid=results.filter(x=>Number.isFinite(x.percentage)&&Number.isFinite(x.weightage)&&x.weightage>0);
 const weight=valid.reduce((s,x)=>s+x.weightage,0);
 return weight===0?0:valid.reduce((s,x)=>s+x.percentage*x.weightage,0)/weight;
}
