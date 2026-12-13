import type {RecordBase} from "@/shared/demo-types";
export interface StudentLeaveRequest extends RecordBase {studentId:string;sessionId:string;classId:string;sectionId:string;startDate:string;endDate:string;reason:string;status:"pending"|"approved"|"rejected";requestedBy:string;decidedBy?:string}
