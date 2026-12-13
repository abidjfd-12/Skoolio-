import {describe,it,expect} from "vitest";
import {calculateExamResults} from "@/shared/exam-results";
import type {ExamRecord,ExamMark} from "@/shared/exams-types";
const base={schoolId:"s",termId:"t",sessionId:"y",kind:"unit_test" as const,title:"Math",classId:"c",subjectId:"m",date:"2026-12-01",startTime:"09:00",endTime:"10:00",maxMarks:100,passingMarks:40,weightage:100,status:"scheduled" as const,createdAt:"x",updatedAt:"x",createdBy:"x"};
const exam=(id:string):ExamRecord=>({...base,id});
const mark=(id:string,studentId:string,marks:number):ExamMark=>({id,schoolId:"s",examId:id.startsWith("b")?"b":"a",studentId,marks,flag:"present",status:"submitted",createdAt:"x",updatedAt:"x",createdBy:"x"});
describe("exam result calculations",()=>{
 it("calculates grades, GPA, pass/fail and competition ranks with ties",()=>{
  const rows=calculateExamResults([exam("a")],[mark("a1","one",90),mark("a2","two",90),mark("a3","three",35)],[{label:"A+",min:90,max:100},{label:"F",min:0,max:49}],{"A+":4,F:0});
  expect(rows.map(r=>({student:r.studentId,rank:r.rank,grade:r.grade,passed:r.passed,gpa:r.gpa}))).toEqual([{student:"one",rank:1,grade:"A+",passed:true,gpa:4},{student:"two",rank:1,grade:"A+",passed:true,gpa:4},{student:"three",rank:3,grade:"F",passed:false,gpa:0}]);
 });
 it("ignores absent and exempt marks in numeric totals",()=>{
  const absent:ExamMark={...mark("a4","four",0),flag:"absent",marks:null};const exempt:ExamMark={...mark("a5","five",0),flag:"exempt",marks:null};
  expect(calculateExamResults([exam("a")],[absent,exempt],[{label:"A",min:0,max:100}])).toEqual([]);
 });
});
