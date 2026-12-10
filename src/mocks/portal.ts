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
