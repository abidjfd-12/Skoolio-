export type DemoRole = "school_owner" | "principal" | "school_admin" | "accountant" | "teacher" | "parent" | "student" | "librarian" | "transport_manager" | "hr_manager" | "receptionist" | "platform_super_admin";
export type PermissionAction = "view" | "create" | "edit" | "delete" | "approve" | "reject" | "publish" | "export" | "print" | "manage";
export type PermissionModule = "dashboard" | "students" | "staff" | "academics" | "attendance" | "fees" | "exams" | "timetable" | "homework" | "library" | "transport" | "communication" | "payroll" | "inventory" | "events" | "reports" | "roles" | "settings" | "portals" | "platform";
export type PermissionKey = `${PermissionModule}.${PermissionAction}` | "fees.collect_payment" | "fees.issue_refund" | "fees.request_refund" | "fees.send_reminders" | "fees.reverse_payment" | "payroll.self_view" | "fees.apply_discount" | "exams.modify_marks" | "exams.publish_results" | "attendance.correct" | "payroll.process" | "payroll.approve_salary" | "users.manage" | "roles.assign" | "settings.change" | "audit.view" | "events.book_ptm" | "communication.manage";
export interface RecordBase { id: string; schoolId: string; createdAt: string; updatedAt: string; createdBy: string }
export interface School { id: string; name: string; slug: string }
export interface DemoUser { id: string; name: string; email: string; role: DemoRole; isPlatformAdmin?: boolean }
export interface DemoRoleRecord extends RecordBase { roleKey: string; name: string; description: string; permissions: PermissionKey[]; authoritySnapshot?: PermissionKey[]; isSystem: boolean; active: boolean }
export interface Membership extends RecordBase { userId: string; role: DemoRole; customRoleId?: string; status: "active" | "inactive" }
export interface SchoolSettingsRecord extends RecordBase { schoolName: string; logoDataUrl?: string; address: string; phone: string; email: string; currency: "PKR"; locale: string; language: string; timezone: string; dateFormat: "DD-MM-YYYY"; timeFormat: "12h"; weekStart: "monday"; gradingBands: { label: string; min: number; max: number }[]; gpaScale?: Record<string,number>; attendanceRules: { lateAfter: string; lowAttendancePercent: number }; notifications: { admissions: boolean; attendance: boolean; announcements: boolean }; messagingEnabled?: boolean; waiverApprovalPercent?: number }
export interface AcademicSession extends RecordBase { name: string; startDate: string; endDate: string; status: "active" | "planned" | "closed" }
export interface ClassRecord extends RecordBase { name: string; sortOrder: number; capacity: number; status: "active" | "inactive" }
export interface SectionRecord extends RecordBase { classId: string; name: string; capacity: number }
export interface SubjectRecord extends RecordBase { name: string; code: string; classId: string; type: "core" | "elective" }
export interface AuditLog extends RecordBase { actorId: string; action: string; entityType: string; entityId: string; details: string }
export interface DemoNotification extends RecordBase { userId: string; title: string; message: string; readAt?: string; dedupeKey?:string }
export interface DemoFile extends RecordBase { name: string; mimeType: string; size: number; dataUrl: string }
export type Result<T> = { ok: true; data: T } | { ok: false; error: { code: string; message: string } };
export const ROLES: DemoRole[] = ["school_owner","principal","school_admin","accountant","teacher","parent","student","librarian","transport_manager","hr_manager","receptionist"];
export const ROLE_LABELS: Record<DemoRole,string> = { school_owner:"School Owner", principal:"Principal", school_admin:"School Administrator", accountant:"Accountant", teacher:"Teacher", parent:"Parent", student:"Student", librarian:"Librarian", transport_manager:"Transport Manager", hr_manager:"HR Manager", receptionist:"Admission Officer", platform_super_admin:"Platform Super Admin" };
