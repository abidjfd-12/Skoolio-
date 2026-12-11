import Dexie, { type Table } from "dexie";
import type { School, DemoUser, Membership, SchoolSettingsRecord, AcademicSession, ClassRecord, SectionRecord, SubjectRecord, AuditLog, DemoNotification, DemoFile, DemoRole, DemoRoleRecord } from "@/shared/demo-types";
import { ROLES, ROLE_LABELS } from "@/shared/demo-types";
import { ROLE_PERMISSIONS } from "@/shared/permissions";
import { defaultSchoolSettings } from "@/types/settings";
export class SkoolioDemoDB extends Dexie {
 schools!: Table<School,string>; users!: Table<DemoUser,string>; roles!: Table<DemoRoleRecord,string>; memberships!: Table<Membership,string>; settings!: Table<SchoolSettingsRecord,string>; sessions!: Table<AcademicSession,string>; classes!: Table<ClassRecord,string>; sections!: Table<SectionRecord,string>; subjects!: Table<SubjectRecord,string>; auditLogs!: Table<AuditLog,string>; notifications!: Table<DemoNotification,string>; files!: Table<DemoFile,string>;
 constructor(){ super("skoolio-demo-v1"); this.version(1).stores({schools:"id,slug",users:"id,email,role",roles:"id,schoolId,roleKey,isSystem,active",memberships:"id,schoolId,userId,[schoolId+userId],status",settings:"id,schoolId",sessions:"id,schoolId,status",classes:"id,schoolId,sortOrder",sections:"id,schoolId,classId,[schoolId+classId]",subjects:"id,schoolId,classId,code",auditLogs:"id,schoolId,actorId,createdAt,entityType",notifications:"id,schoolId,userId,readAt",files:"id,schoolId"}); }
}
export const db = new SkoolioDemoDB();
export const newId = () => globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const names = ["Ayesha Khan","Muhammad Hamza","Sara Ahmed","Omar Shah","Fatima Bibi","Bilal Hussain","Zainab Ali","Usman Tariq","Hira Malik","Danish Raza","Maryam Noor"];
const subjects = [["English","ENG"],["Urdu","URD"],["Mathematics","MTH"],["General Science","SCI"],["Islamiat","ISL"],["Pakistan Studies","PST"],["Computer Studies","CST"],["Physics","PHY"],["Chemistry","CHM"],["Biology","BIO"],["Social Studies","SST"],["Art & Drawing","ART"]];
const stamp = () => new Date().toISOString();
export async function seedDemoData(force = false): Promise<void> {
 if (!force && await db.schools.count()) return;
 if (force) await db.transaction("rw",db.schools,db.users,db.roles,db.memberships,db.settings,db.sessions,db.classes,db.sections,db.subjects,db.auditLogs,db.notifications,db.files,async()=>{await Promise.all([db.schools.clear(),db.users.clear(),db.roles.clear(),db.memberships.clear(),db.settings.clear(),db.sessions.clear(),db.classes.clear(),db.sections.clear(),db.subjects.clear(),db.auditLogs.clear(),db.notifications.clear(),db.files.clear()]);});
 const schools: School[] = [{id:"school-elite",name:"Elite Public School, Quetta",slug:"elite-public-quetta"},{id:"school-noor",name:"Al-Noor Academy, Dera Allah Yar",slug:"al-noor-dera-allah-yar"}];
 await db.schools.bulkPut(schools);
 const users: DemoUser[]=[]; const roleRows: DemoRoleRecord[]=[]; const notificationRows: DemoNotification[]=[]; const memberships: Membership[]=[]; const settings: SchoolSettingsRecord[]=[]; const sessions: AcademicSession[]=[]; const classes: ClassRecord[]=[]; const sections: SectionRecord[]=[]; const subjectRows: SubjectRecord[]=[];
 for (const school of schools) {
  for(const role of ROLES)roleRows.push({id:`${school.id}-role-${role}`,schoolId:school.id,roleKey:role,name:ROLE_LABELS[role],description:`System role: ${ROLE_LABELS[role]}`,permissions:ROLE_PERMISSIONS[role],isSystem:true,active:true,createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});
  for (let i=0;i<ROLES.length;i++){const role=ROLES[i];const userId=`demo-user-${role}`;if(!users.some(u=>u.id===userId))users.push({id:userId,name:names[i],email:`${role.replaceAll("_",".")}@skoolio.demo`,role});memberships.push({id:newId(),schoolId:school.id,userId,role,status:"active",createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});}
  for(const role of ROLES)notificationRows.push({id:newId(),schoolId:school.id,userId:`demo-user-${role}`,title:"Welcome to Skoolio Demo",message:"Your browser-only school workspace is ready to explore.",createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});
  const sid=newId();sessions.push({id:sid,schoolId:school.id,name:"2026-27",startDate:"2026-04-01",endDate:"2027-03-31",status:"active",createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});
  const settingsId=newId();settings.push({id:settingsId,schoolId:school.id,schoolName:school.name,address:school.slug==="elite-public-quetta"?"Jinnah Road, Quetta":"Main Bazaar, Dera Allah Yar",phone:"+92 300 0000000",email:`office@${school.slug}.demo`,currency:"PKR",...defaultSchoolSettings,timeFormat:"12h",weekStart:"monday",gradingBands:[{label:"A+",min:90,max:100},{label:"A",min:80,max:89},{label:"B",min:70,max:79},{label:"C",min:60,max:69},{label:"D",min:50,max:59},{label:"F",min:0,max:49}],attendanceRules:{lateAfter:"08:15",lowAttendancePercent:75},notifications:{admissions:true,attendance:true,announcements:true},createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});
  for(let c=0;c<=10;c++){const name=c===0?"Nursery":`Class ${c}`;const classId=`${school.id}-class-${c}`;classes.push({id:classId,schoolId:school.id,name,sortOrder:c,capacity:40,status:"active",createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});for(const section of ["A","B"])sections.push({id:newId(),schoolId:school.id,classId,name:section,capacity:20,createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});for(const [idx,[subject,code]] of subjects.entries())subjectRows.push({id:newId(),schoolId:school.id,name:subject,code:`${code}-${c+1}`,classId,type:idx<6?"core":"elective",createdAt:stamp(),updatedAt:stamp(),createdBy:"seed"});}
 }
 users.push({id:"platform-super-admin",name:"Platform Super Admin",email:"superadmin@skoolio.demo",role:"platform_super_admin",isPlatformAdmin:true});
 await Promise.all([db.users.bulkPut(users),db.roles.bulkPut(roleRows),db.memberships.bulkPut(memberships),db.settings.bulkPut(settings),db.sessions.bulkPut(sessions),db.classes.bulkPut(classes),db.sections.bulkPut(sections),db.subjects.bulkPut(subjectRows),db.notifications.bulkPut(notificationRows)]);
}
export const demoRoleLabel = (role: DemoRole) => ROLE_LABELS[role];
