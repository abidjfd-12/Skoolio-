import type { DemoRole, PermissionAction, PermissionKey, PermissionModule } from "./demo-types";
export const MODULES: PermissionModule[] = ["dashboard","students","staff","academics","attendance","fees","exams","timetable","homework","library","transport","communication","payroll","inventory","events","reports","roles","settings","portals","platform"];
export const ACTIONS: PermissionAction[] = ["view","create","edit","delete","approve","reject","publish","export","print","manage"];
const keys = (modules: PermissionModule[], actions: PermissionAction[] = ["view"]): PermissionKey[] => modules.flatMap(m => actions.map(a => `${m}.${a}` as PermissionKey));
const common = ["dashboard","portals"] as PermissionModule[];
const owner = keys(MODULES.filter(m => m !== "platform"), ACTIONS).concat(["fees.collect_payment","fees.issue_refund","fees.request_refund","fees.send_reminders","fees.reverse_payment","fees.apply_discount","exams.modify_marks","exams.publish_results","attendance.correct","payroll.process","payroll.approve_salary","users.manage","roles.assign","settings.change","audit.view","communication.manage"]);
export const ROLE_PERMISSIONS: Record<DemoRole, PermissionKey[]> = {
 school_owner: owner,
 principal: [...keys([...common,"students","staff","academics","attendance","timetable","exams","homework","communication","events","reports"],["view","create","edit","approve","publish","export","print"]), "attendance.correct","communication.manage"],
 school_admin: [...keys(["dashboard","students","staff","academics","timetable","communication","events","reports"],["view","create","edit","approve","reject","export","print"]), "communication.manage"],
 accountant: [...keys(["dashboard","fees","reports"],["view","create","edit","export","print"]), "fees.collect_payment","fees.request_refund","fees.send_reminders"],
 teacher: [...keys(["dashboard","academics","attendance","homework","timetable","communication","exams"],["view","create","edit","publish"]), "payroll.self_view"],
 parent: [...keys(["dashboard","portals","communication","attendance","students","reports","timetable","homework","fees"],["view"]), "communication.create","events.book_ptm"],
 student: [...keys(["dashboard","portals","academics","homework","attendance","library","timetable","fees"],["view"]), "homework.create"],
 librarian: keys(["dashboard","library"],["view","create","edit","delete","manage"]),
 transport_manager: keys(["dashboard","transport"],["view","create","edit","manage"]),
 hr_manager: [...keys(["dashboard","staff","attendance","payroll","reports"],["view","create","edit","export","print"]), "payroll.process"],
 receptionist: keys(["dashboard","students","communication"],["view","create","edit","approve"]),
 platform_super_admin: keys(["platform"],["view","manage"])
};
export function hasPermission(role: DemoRole, permission: PermissionKey): boolean { return ROLE_PERMISSIONS[role].includes(permission); }
export function canAssignRole(actor: DemoRole, target: DemoRole): boolean {
 if (actor === "platform_super_admin") return false;
 if (target === "school_owner") return actor === "school_owner";
 if(actor==="school_owner")return true;return hasPermission(actor,"roles.assign") && ROLE_PERMISSIONS[target].every(p=>ROLE_PERMISSIONS[actor].includes(p));
}
export function canDeactivateMembership(actor: DemoRole, target: DemoRole, activeOwnerCount: number, isSelf: boolean): boolean {
 return !isSelf && !(target === "school_owner" && activeOwnerCount <= 1) && actor === "school_owner";
}
