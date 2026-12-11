import type { RecordBase } from "@/shared/demo-types";
import type { Weekday } from "@/shared/timetable";
export type PeriodKind = "lesson" | "break" | "lunch";
export interface TimetablePeriod { id:string; label:string; startTime:string; endTime:string; kind:PeriodKind }
export interface TimetableSettingsRecord extends RecordBase { workingDays:Weekday[]; periods:TimetablePeriod[] }
export interface RoomRecord extends RecordBase { name:string; code:string; capacity:number; active:boolean }
export interface TimetableSlot extends RecordBase { sessionId:string; classId:string; sectionId:string; day:Weekday; periodId:string; subjectId:string; teacherId:string; roomId?:string }
