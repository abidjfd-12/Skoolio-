export type PortalRole = "admin"|"teacher"|"student"|"parent"|"superadmin";
export const roleOptions:{value:PortalRole;label:string}[]=[
 {value:"admin",label:"School Administration"},{value:"teacher",label:"Teacher Portal"},{value:"student",label:"Student Portal"},{value:"parent",label:"Parent Portal"},{value:"superadmin",label:"Platform Super Admin"}
];
export const dashboardStats=[
 {label:"Total students",value:"1,248",change:"+8.2%",detail:"vs last month"},
 {label:"Fee collection",value:"Rs. 8.4M",change:"+4.6%",detail:"this month"},
 {label:"Attendance today",value:"92.4%",change:"+1.8%",detail:"vs yesterday"},
 {label:"Teaching staff",value:"86",change:"+3",detail:"this academic year"}
];
export const attendanceWeek=[{day:"Mon",attendance:91},{day:"Tue",attendance:94},{day:"Wed",attendance:89},{day:"Thu",attendance:96},{day:"Fri",attendance:92}];
export const feeBreakdown=[{name:"Paid",value:68},{name:"Pending",value:22},{name:"Overdue",value:10}];
export const enrolmentTrend=[{month:"Aug",students:1120},{month:"Sep",students:1165},{month:"Oct",students:1190},{month:"Nov",students:1214},{month:"Dec",students:1248}];
export const recentActivity=[
 {id:"a1",title:"New student admission",description:"Areeba Khan · Grade 6",time:"12 minutes ago"},
 {id:"a2",title:"Fee payment recorded",description:"Rs. 18,500 · Ali Raza",time:"35 minutes ago"},
 {id:"a3",title:"Attendance submitted",description:"Grade 8 · Ayesha Khan",time:"1 hour ago"},
 {id:"a4",title:"New staff profile",description:"Usman Tariq · Mathematics",time:"2 hours ago"}
];
export const students=[
 {id:"st1",name:"Ayesha Khan",className:"Grade 8 · A",admission:"GF-2026-1042",status:"Active"},
 {id:"st2",name:"Hamza Ali",className:"Grade 7 · B",admission:"GF-2026-1043",status:"Active"},
 {id:"st3",name:"Sara Ahmed",className:"Grade 9 · A",admission:"GF-2026-1044",status:"Pending"},
 {id:"st4",name:"Omar Shah",className:"Grade 6 · C",admission:"GF-2026-1045",status:"Active"}
];

export const roleDashboards={
 teacher:{greeting:"Good morning, Ayesha",subtitle:"Your teaching day, organised.",stats:[{label:"My classes",value:"6",detail:"Across 3 grades"},{label:"Students",value:"184",detail:"In your classes"},{label:"Attendance today",value:"92%",detail:"On track"},{label:"Pending work",value:"12",detail:"Need review"}],heading:"Today's teaching plan",description:"Your next classes and reminders",items:["08:00 AM · Grade 8 Mathematics · Room 204","09:30 AM · Grade 7 Mathematics · Room 102","11:00 AM · Grade 9 Mathematics · Room 301","01:00 PM · Assignment review · Staff room"]},
 student:{greeting:"Welcome back, Hamza",subtitle:"Your learning journey.",stats:[{label:"Attendance",value:"94%",detail:"This academic year"},{label:"Assignments",value:"3",detail:"Due this week"},{label:"Average grade",value:"A−",detail:"Current term"},{label:"Fee status",value:"Paid",detail:"Current month"}],heading:"Your day at school",description:"Classes, deadlines and updates",items:["08:00 AM · English · Room 12","09:00 AM · Mathematics · Room 08","10:30 AM · General Science · Lab 2","02:00 PM · Mathematics assignment due"]},
 parent:{greeting:"Good morning, Sara",subtitle:"Stay close to your child's progress.",stats:[{label:"Children",value:"2",detail:"Enrolled at this school"},{label:"Attendance",value:"96%",detail:"Average this month"},{label:"Fee balance",value:"Rs. 4,500",detail:"Next due 15 Dec"},{label:"Unread messages",value:"2",detail:"From school staff"}],heading:"Family updates",description:"A quick view of your children's school life",items:["Ayesha's attendance was marked present today","Hamza has a Mathematics assignment due Friday","December fee voucher is available","Parent-teacher meeting scheduled for 18 December"]},
 superadmin:{greeting:"Welcome to Skoolio",subtitle:"A view across the Skoolio platform.",stats:[{label:"Registered schools",value:"128",detail:"Across the platform"},{label:"Active users",value:"18,420",detail:"All school portals"},{label:"Monthly revenue",value:"Rs. 8.2M",detail:"Demo metric only"},{label:"Open support tickets",value:"14",detail:"Need attention"}],heading:"Platform activity",description:"High-level operational updates",items:["New school application received · City Grammar","Subscription renewal due · Bright Future Academy","Support ticket escalated · Login assistance","Platform health check completed"]}
} as const;
