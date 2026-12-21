import { listPhase2 } from "@/services/phase2-service";
import { listTimetable } from "@/services/timetable-service";
import { listHomework } from "@/services/homework-service";
import { listFees } from "@/services/fees-service";
import { listFinance } from "@/services/finance-service";
import { listPayroll } from "@/services/payroll-service";
import { db, seedDemoData } from "@/demo/db";
export async function initializeDemo(){await seedDemoData();return db.schools.toArray();}
export async function getSchoolData(schoolId:string,userId?:string){
 await seedDemoData();
 const [school,settings,users,roles,memberships,allMemberships,sessions,classes,sections,subjects,auditLogs,notifications]=await Promise.all([
  db.schools.get(schoolId),
  db.settings.where("schoolId").equals(schoolId).first(),
  db.users.toArray(),
  db.roles.where("schoolId").equals(schoolId).toArray(),
  db.memberships.where("schoolId").equals(schoolId).toArray(),
  userId?db.memberships.where("userId").equals(userId).toArray():Promise.resolve([]),
  db.sessions.where("schoolId").equals(schoolId).toArray(),
  db.classes.where("schoolId").equals(schoolId).sortBy("sortOrder"),
  db.sections.where("schoolId").equals(schoolId).toArray(),
  db.subjects.where("schoolId").equals(schoolId).toArray(),
  db.auditLogs.where("schoolId").equals(schoolId).toArray(),
  db.notifications.where("schoolId").equals(schoolId).toArray()
 ]);
 const currentUser=userId?await db.users.get(userId):undefined;
 const phase2=await listPhase2(schoolId,userId,currentUser?.role);
 const timetable=await listTimetable(schoolId,userId,currentUser?.role);
 const homework=await listHomework(schoolId,userId,currentUser?.role);
 const fees=await listFees(schoolId,userId,currentUser?.role);
 const finance=await listFinance(schoolId,userId,currentUser?.role);
 const payroll=await listPayroll(schoolId,userId,currentUser?.role);
 return {...phase2,timetable,homework,fees,finance,payroll,school,settings,users:users.filter(u=>memberships.some(m=>m.userId===u.id)),schoolUsers:users.filter(u=>memberships.some(m=>m.userId===u.id)),roles,memberships,allMemberships,sessions,classes,sections,subjects,auditLogs,notifications};
}
export async function demoLogin(userId:string,schoolId?:string){
 await seedDemoData();const user=await db.users.get(userId);if(!user)throw new Error("Demo user not found.");
 if(user.isPlatformAdmin)return {user,school:null,membership:null};
 const membership=await db.memberships.where("[schoolId+userId]").equals([schoolId??"",userId]).first();
 if(!membership||membership.status!=="active")throw new Error("No active membership found for this school.");
 const school=await db.schools.get(membership.schoolId);if(!school)throw new Error("School not found.");return {user,school,membership};
}

export async function validatePlatformDemoUser(userId:string){const user=await db.users.get(userId);return !!user?.isPlatformAdmin;}
export async function switchDemoSchool(userId:string,schoolId:string){const membership=await db.memberships.where("[schoolId+userId]").equals([schoolId,userId]).first();return !!membership&&membership.status==="active";}
export async function markDemoNotificationRead(schoolId:string,id:string){const item=await db.notifications.get(id);if(!item||item.schoolId!==schoolId)throw new Error("Notification is not in the active school.");await db.notifications.update(id,{readAt:new Date().toISOString(),updatedAt:new Date().toISOString()});}
export async function resetDemoWorkspace(){await seedDemoData(true);}

export async function markDemoNotificationUnread(schoolId:string,id:string){const item=await db.notifications.get(id);if(!item||item.schoolId!==schoolId)throw new Error("Notification is not in the active school.");await db.notifications.update(id,{readAt:undefined,updatedAt:new Date().toISOString()});}

export async function getDemoLoginAccounts() {
  await seedDemoData();
  const users = await db.users.toArray();
  const ids = ["platform-super-admin", "demo-user-school_owner", "demo-user-principal", "demo-user-accountant", "demo-user-teacher", "demo-user-parent", "demo-user-student", "demo-user-no-school"];
  return ids.map(id => users.find(user => user.id === id)).filter((user): user is NonNullable<typeof user> => !!user).map(({ id, name, email }) => ({ id, name, email }));
}

export async function getDemoMemberships(userId: string) {
  await seedDemoData();
  const rows = await db.memberships.where("userId").equals(userId).toArray();
  return Promise.all(rows.filter(row => row.status === "active").map(async row => ({
    schoolId: row.schoolId,
    school: await db.schools.get(row.schoolId),
    role: row.role,
  })));
}
