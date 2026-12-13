import type {ExamRecord,ExamMark} from "@/shared/exams-types";
export type ResultBand={label:string;min:number;max:number};
export interface ExamStudentResult{studentId:string;total:number;max:number;percentage:number;grade:string;gpa:number;passed:boolean;rank:number;subjects:number}
export function calculateExamResults(exams:ExamRecord[],marks:ExamMark[],bands:ResultBand[],gpaScale:Record<string,number>={}):ExamStudentResult[]{
 const totals=new Map<string,{total:number;max:number;passed:boolean;subjects:number}>();
 for(const exam of exams){for(const mark of marks.filter(m=>m.examId===exam.id)){if(mark.flag!=="present"||mark.marks===null)continue;const old=totals.get(mark.studentId)??{total:0,max:0,passed:true,subjects:0};old.total+=mark.marks;old.max+=exam.maxMarks;old.passed=old.passed&&mark.marks>=exam.passingMarks;old.subjects++;totals.set(mark.studentId,old);}}
 const rows=[...totals].map(([studentId,v])=>{const percentage=v.max?v.total/v.max*100:0;const band=[...bands].sort((a,b)=>b.min-a.min).find(x=>percentage>=x.min&&percentage<=x.max);const grade=band?.label??"N/A";return{studentId,...v,percentage,grade,gpa:gpaScale[grade]??0};}).sort((a,b)=>b.percentage-a.percentage||a.studentId.localeCompare(b.studentId));
 let rank=0,last:number|null=null;return rows.map((row,index)=>{if(last===null||row.percentage!==last)rank=index+1;last=row.percentage;return{...row,rank};});
}
