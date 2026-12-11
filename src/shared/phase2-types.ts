import type { RecordBase } from "@/shared/demo-types";
export type StaffStatus = "active" | "on_leave" | "inactive";
export interface StaffRecord extends RecordBase { employeeNo:string; fullName:string; email:string; phone:string; designation:string; department:string; qualification:string; joiningDate:string; status:StaffStatus; linkedUserId?:string; bankName?:string; bankAccountTitle?:string; bankAccountNumber?:string; iban?:string }
export interface TeachingAssignment extends RecordBase { staffId:string; classId:string; sectionId:string; subjectId:string; academicSessionId:string }
export type StudentStatus = "applicant" | "admitted" | "active" | "withdrawn" | "graduated";
export interface StudentRecord extends RecordBase { admissionNo:string; fullName:string; dateOfBirth:string; gender:"male"|"female"|"other"; guardianName:string; guardianPhone:string; guardianEmail:string; address:string; previousSchool:string; status:StudentStatus; admissionDate:string; photoDataUrl?:string; studentUserId?:string; parentUserIds?:string[] }
export interface Enrollment extends RecordBase { studentId:string; sessionId:string; classId:string; sectionId:string; rollNumber:string; status:"active"|"promoted"|"withdrawn" }
export type AttendanceStatus = "present"|"absent"|"late"|"leave";
export interface AttendanceRecord extends RecordBase { studentId:string; sessionId:string; classId:string; sectionId:string; date:string; status:AttendanceStatus; note:string; markedBy:string }
export interface PortalProfile { userId:string; role:string; label:string; description:string; visibleModules:string[] }
