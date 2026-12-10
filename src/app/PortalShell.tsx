import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, BookOpen, CalendarDays, ChartNoAxesCombined, CheckSquare, ChevronDown, CircleHelp,
  CreditCard, GraduationCap, LayoutDashboard, Menu, MessageSquare, MoreHorizontal, Plus,
  Search, Settings, ShieldCheck, Users, Wallet, Bell, FileText, Library, BriefcaseBusiness,
  Building2, ClipboardCheck, X, LogOut
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { Avatar, AvatarStack, BottomSheet, Card, DataTable, EmptyState, StatusChip, ThemeToggle, Toast } from "@/components/ui";
import { AreaChart, BarChart, DonutChart } from "@/components/charts";
import type { PortalRole } from "@/mocks/portal";
import { usePortalMocks } from "@/hooks/usePortalMocks";

type NavItem={label:string;path:string;icon:typeof LayoutDashboard;group:string};
const navByRole:Record<PortalRole,NavItem[]>={
 admin:[
  {label:"Overview",path:"/admin",icon:LayoutDashboard,group:"Workspace"},{label:"Students",path:"/admin/students",icon:Users,group:"People"},{label:"Teachers & Staff",path:"/admin/staff",icon:BriefcaseBusiness,group:"People"},
  {label:"Classes & Sections",path:"/admin/classes",icon:BookOpen,group:"Academics"},{label:"Attendance",path:"/admin/attendance",icon:ClipboardCheck,group:"Academics"},{label:"Timetable",path:"/admin/timetable",icon:CalendarDays,group:"Academics"},{label:"Examinations",path:"/admin/exams",icon:CheckSquare,group:"Academics"},
  {label:"Fee Management",path:"/admin/fees",icon:Wallet,group:"Finance"},{label:"Reports",path:"/admin/reports",icon:ChartNoAxesCombined,group:"Finance"},{label:"Messages",path:"/admin/messages",icon:MessageSquare,group:"Communication"},{label:"Settings",path:"/admin/settings",icon:Settings,group:"System"}
 ],
 teacher:[
  {label:"My Overview",path:"/teacher",icon:LayoutDashboard,group:"Workspace"},{label:"My Classes",path:"/teacher/classes",icon:BookOpen,group:"Teaching"},{label:"Attendance",path:"/teacher/attendance",icon:ClipboardCheck,group:"Teaching"},{label:"Assignments",path:"/teacher/assignments",icon:FileText,group:"Teaching"},{label:"Examinations",path:"/teacher/exams",icon:CheckSquare,group:"Teaching"},{label:"Timetable",path:"/teacher/timetable",icon:CalendarDays,group:"Teaching"},{label:"Messages",path:"/teacher/messages",icon:MessageSquare,group:"Communication"}
 ],
 student:[
  {label:"My Overview",path:"/student",icon:LayoutDashboard,group:"Workspace"},{label:"My Subjects",path:"/student/subjects",icon:BookOpen,group:"Learning"},{label:"Assignments",path:"/student/assignments",icon:FileText,group:"Learning"},{label:"Examinations",path:"/student/exams",icon:CheckSquare,group:"Learning"},{label:"Attendance",path:"/student/attendance",icon:ClipboardCheck,group:"Learning"},{label:"Fee Vouchers",path:"/student/fees",icon:Wallet,group:"My Account"},{label:"Library",path:"/student/library",icon:Library,group:"My Account"}
 ],
 parent:[
  {label:"Family Overview",path:"/parent",icon:LayoutDashboard,group:"Workspace"},{label:"My Children",path:"/parent/children",icon:Users,group:"Family"},{label:"Attendance",path:"/parent/attendance",icon:ClipboardCheck,group:"Family"},{label:"Fee & Payments",path:"/parent/fees",icon:Wallet,group:"Finance"},{label:"Progress Reports",path:"/parent/reports",icon:ChartNoAxesCombined,group:"Academics"},{label:"Messages",path:"/parent/messages",icon:MessageSquare,group:"Communication"}
 ],
 superadmin:[
  {label:"Platform Overview",path:"/platform",icon:LayoutDashboard,group:"Platform"},{label:"Schools",path:"/platform/schools",icon:Building2,group:"Management"},{label:"Subscriptions",path:"/platform/subscriptions",icon:CreditCard,group:"Management"},{label:"Platform Users",path:"/platform/users",icon:Users,group:"Management"},{label:"Activity & Audit",path:"/platform/audit",icon:Activity,group:"Monitoring"},{label:"Support Tickets",path:"/platform/support",icon:CircleHelp,group:"Monitoring"},{label:"Platform Settings",path:"/platform/settings",icon:Settings,group:"System"}
 ]
};
const meta:Record<PortalRole,{title:string;name:string}>={admin:{title:"School Administration",name:"Abid Ali"},teacher:{title:"Teacher Portal",name:"Ayesha Khan"},student:{title:"Student Portal",name:"Hamza Ali"},parent:{title:"Parent Portal",name:"Sara Ahmed"},superadmin:{title:"Platform Super Admin",name:"Platform Admin"}};
function getRole(path:string):PortalRole{if(path.startsWith("/teacher"))return"teacher";if(path.startsWith("/student"))return"student";if(path.startsWith("/parent"))return"parent";if(path.startsWith("/platform"))return"superadmin";return"admin";}
function Metric({label,value,change,detail,icon:Icon}:{label:string;value:string;change:string;detail:string;icon:typeof Users}){return <Card className="portal-metric"><div className="portal-metric-top"><span>{label}</span><span className="portal-metric-icon"><Icon size={18}/></span></div><strong>{value}</strong><div className="portal-metric-foot"><span className="metric-change">{change}</span><span>{detail}</span></div></Card>;}
function Dashboard({role,mocks}:{role:PortalRole;mocks:ReturnType<typeof usePortalMocks>}){
 const {dashboardStats,attendanceWeek,feeBreakdown,enrolmentTrend,recentActivity,students,roleDashboards}=mocks;
 if(role==="admin")return <div className="dashboard-content">
  <div className="welcome-row"><div><p className="eyebrow">TUESDAY, 10 DECEMBER 2026</p><h1>Good morning, Abid</h1><p className="muted">Here is what's happening at your school today.</p></div></div>
  <div className="metric-grid portal-kpis">{dashboardStats.map((s,i)=><Metric key={s.label} {...s} icon={[Users,Wallet,ClipboardCheck,BookOpen][i]}/>)}</div>
  <div className="dashboard-two-col"><BarChart title="Weekly attendance" summary="Average student attendance · this week" data={attendanceWeek} xKey="day" dataKey="attendance"/><DonutChart title="Fee collection" summary="Collection status for current month" data={feeBreakdown} nameKey="name" valueKey="value" total="68%"/></div>
  <div className="dashboard-two-col"><AreaChart title="Student enrolment" summary="Enrolment movement · current academic year" data={enrolmentTrend} xKey="month" dataKeys={["students"]}/><Card className="activity-card"><div className="section-heading"><div><h2>Recent activity</h2><p className="muted">Latest updates from your school</p></div><span className="text-link">This week</span></div>{recentActivity.map(item=><div className="activity-item" key={item.id}><span className="activity-dot"/><div><strong>{item.title}</strong><p>{item.description}</p><small>{item.time}</small></div></div>)}</Card></div>
  <Card><div className="section-heading"><div><h2>Recently enrolled students</h2><p className="muted">A quick look at the latest student records</p></div></div><DataTable rows={students} columns={[{key:"name",label:"Student"},{key:"className",label:"Class"},{key:"admission",label:"Admission no."},{key:"status",label:"Status",render:r=><StatusChip status={r.status==="Active"?"present":"pending"} label={r.status}/>}]}/></Card>
 </div>;
 const data=roleDashboards[role];
 return <div className="dashboard-content"><div className="welcome-row"><div><p className="eyebrow">{meta[role].title.toUpperCase()}</p><h1>{data.greeting}</h1><p className="muted">{data.subtitle}</p></div></div>
  <div className="metric-grid portal-kpis">{data.stats.map((s,i)=><Card className="portal-metric" key={s.label}><div className="portal-metric-top"><span>{s.label}</span><span className="portal-metric-icon">{[<Users/>,<BookOpen/>,<CalendarDays/>,<Wallet/>][i]}</span></div><strong>{s.value}</strong><div className="portal-metric-foot"><span>{s.detail}</span></div></Card>)}</div>
  <div className="dashboard-two-col"><Card><div className="section-heading"><div><h2>{data.heading}</h2><p className="muted">{data.description}</p></div></div>{data.items.map((item,i)=><div className="schedule-item" key={item}><span className="schedule-time">{String(i+1).padStart(2,"0")}</span><span>{item}</span><StatusChip status={i===0?"success":"info"} label={i===0?"Upcoming":"Scheduled"}/></div>)}</Card>
   <Card><h2>Quick links</h2><div className="quick-links">{navByRole[role].slice(1,5).map(n=><NavLink to={n.path} key={n.path}><n.icon size={18}/><span>{n.label}</span></NavLink>)}</div><div className="portal-note"><ShieldCheck size={18}/><span>Demo portal · sample information only. No live school records are connected.</span></div></Card>
  </div>
 </div>;
}
function ModulePage({item}:{item:NavItem}){return <div className="dashboard-content"><div className="welcome-row"><div><p className="eyebrow">SKOOLIO MODULE</p><h1>{item.label}</h1><p className="muted">This module is included in the Skoolio workspace navigation.</p></div></div><Card><EmptyState title="This module is coming in a later prompt" description="The portal shell and navigation are ready. Module workflows, connected data and permissions will be implemented in upcoming prompts."/></Card></div>;}
export default function PortalShell(){
 const location=useLocation(),navigate=useNavigate(),{resolvedTheme,toggleTheme}=useTheme(),role=getRole(location.pathname),items=navByRole[role],active=items.find(n=>n.path===location.pathname)||items[0],profile=meta[role],mocks=usePortalMocks();
 const [collapsed,setCollapsed]=useState(false),[moreOpen,setMoreOpen]=useState(false),[roleOpen,setRoleOpen]=useState(false),[search,setSearch]=useState(""),[toast,setToast]=useState(""),[notifications,setNotifications]=useState(false),[quickAdd,setQuickAdd]=useState(false),[quickContext,setQuickContext]=useState("Quick add");
 const scrollPositions=useRef<Record<string,number>>({}),pressTimer=useRef<number|undefined>(undefined),longPressed=useRef(false);
 const grouped=useMemo(()=>items.reduce<Record<string,NavItem[]>>((acc,item)=>{(acc[item.group]??=[]).push(item);return acc;},{}),[items]);
 const filtered=items.filter(item=>item.label.toLowerCase().includes(search.toLowerCase()));
 const saveScroll=()=>{scrollPositions.current[location.pathname]=window.scrollY;};
 const openQuick=(context:string)=>{setQuickContext(context);setQuickAdd(true);};
 const clearPress=()=>{if(pressTimer.current!==undefined){window.clearTimeout(pressTimer.current);pressTimer.current=undefined;}};
 const beginPress=(item:NavItem)=>{clearPress();longPressed.current=false;pressTimer.current=window.setTimeout(()=>{longPressed.current=true;openQuick("Quick actions · "+item.label);},550);};
 const go=(path:string)=>{saveScroll();navigate(path);setMoreOpen(false);setSearch("");requestAnimationFrame(()=>window.scrollTo(0,scrollPositions.current[path]??0));};
 const setRole=(next:PortalRole)=>{setRoleOpen(false);go(navByRole[next][0].path);setToast("Demo role switched. Real role permissions arrive in Prompt 2.");};
 useEffect(()=>{const old=window.history.scrollRestoration;window.history.scrollRestoration="manual";const onScroll=()=>{scrollPositions.current[location.pathname]=window.scrollY;};const onPop=()=>{setMoreOpen(false);setNotifications(false);};window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("popstate",onPop);requestAnimationFrame(()=>window.scrollTo(0,scrollPositions.current[location.pathname]??0));return()=>{window.history.scrollRestoration=old;window.removeEventListener("scroll",onScroll);window.removeEventListener("popstate",onPop);};},[location.pathname]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.getElementById("portal-search")?.focus();}if(e.key==="Escape"){setMoreOpen(false);setNotifications(false);setQuickAdd(false);setSearch("");}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[]);
 const mobileNav=items.slice(0,4);
 return <div className="portal-app"><a className="skip-link" href="#portal-main">Skip to content</a>
  <aside className={`portal-sidebar ${collapsed?"is-collapsed":""}`}>
   <div className="sidebar-brand"><span className="brand-mark"><GraduationCap/></span>{!collapsed&&<div><strong>SKOOLIO</strong><small>Smarter school management</small></div>}<button className="collapse-control" aria-label="Collapse sidebar" onClick={()=>setCollapsed(!collapsed)}><Menu size={18}/></button></div>
   {!collapsed&&<button className="school-switcher" onClick={()=>setToast("School and branch switching will be connected in a later prompt.")}><span className="school-emblem">G</span><span><strong>Greenfield School</strong><small>Quetta · Main campus</small></span><ChevronDown size={15}/></button>}
   <nav className="sidebar-nav" aria-label="Main navigation">{Object.entries(grouped).map(([group,groupItems])=><div className="nav-group" key={group}>{!collapsed&&<p>{group}</p>}{groupItems.map(item=><NavLink key={item.path} to={item.path} end={item.path===items[0].path} title={collapsed?item.label:undefined} className={({isActive})=>"sidebar-link "+(isActive?"active":"")}><item.icon size={18}/>{!collapsed&&<span>{item.label}</span>}</NavLink>)}</div>)}</nav>
   {!collapsed&&<div className="sidebar-online"><p>ACTIVE STAFF ONLINE</p><AvatarStack names={["Ayesha Khan","Hamza Ali","Sara Ahmed","Omar Shah"]}/><small>4 team members online</small></div>}
   <button className="sidebar-profile" onClick={()=>setRoleOpen(!roleOpen)}><Avatar name={profile.name}/>{!collapsed&&<span><strong>{profile.name}</strong><small>{profile.title}</small></span>}<ChevronDown size={15}/></button><button className="sidebar-logout" onClick={()=>setToast("Sign out will be connected when authentication is implemented.")}><LogOut size={16}/>{!collapsed&&<span>Sign out</span>}</button>
   {roleOpen&&<div className="role-menu"><p>DEMO ONLY — REAL ROLES ARRIVE IN PROMPT 2</p>{mocks.roleOptions.map(r=><button key={r.value} onClick={()=>setRole(r.value)}>{r.label}{r.value===role&&<span>✓</span>}</button>)}</div>}
  </aside>
  <div className="portal-main">
   <header className="portal-topbar"><div className="mobile-brand"><span className="brand-mark"><GraduationCap/></span><strong>SKOOLIO</strong></div><div className="topbar-context"><span>{profile.title}</span><small>Academic session 2026–2027</small></div>
    <div className="topbar-actions"><label className="top-search"><Search size={16}/><input id="portal-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search this portal…"/><kbd>⌘ K</kbd></label>
     <button className="top-icon" aria-label="Notifications" onClick={()=>setNotifications(!notifications)}><Bell size={19}/><i/></button><ThemeToggle theme={resolvedTheme} onChange={next=>{if(next!==resolvedTheme)toggleTheme();}}/><button className="quick-add-top" onClick={()=>openQuick("Quick add")}><Plus size={17}/><span>Quick add</span></button></div>
    {search&&<div className="search-results">{filtered.length?filtered.map(item=><button key={item.path} onClick={()=>go(item.path)}><item.icon size={16}/>{item.label}</button>):<span>No matching pages in this portal.</span>}</div>}
    {notifications&&<div className="notification-popover"><div className="section-heading"><strong>Notifications</strong><button onClick={()=>setNotifications(false)}><X size={16}/></button></div><p>You're all caught up.</p></div>}
   </header>
   <main id="portal-main" className="portal-content">{location.pathname===items[0].path?<Dashboard role={role} mocks={mocks}/>:<ModulePage item={active}/>}</main>
   <footer className="portal-footer"><span>© 2026 Skoolio</span><span>Demo workspace · Illustrative sample data</span></footer>
  </div>
  <nav className="mobile-tabbar" aria-label="Mobile navigation">{mobileNav.map(item=><NavLink key={item.path} to={item.path} end={item.path===items[0].path} onClick={e=>{if(longPressed.current){e.preventDefault();longPressed.current=false;return;}if(e.button===0&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go(item.path);}}} onPointerDown={()=>beginPress(item)} onPointerUp={clearPress} onPointerLeave={clearPress} onPointerCancel={clearPress} onContextMenu={e=>{e.preventDefault();openQuick("Quick actions · "+item.label);}} className={({isActive})=>isActive?"mobile-tab active":"mobile-tab"}><item.icon size={19}/><span>{item.label.split(" ")[0]}</span></NavLink>)}<button className="mobile-tab" onClick={()=>setMoreOpen(true)}><MoreHorizontal size={19}/><span>More</span></button></nav>
  <BottomSheet open={moreOpen} title="More navigation" onClose={()=>setMoreOpen(false)}><div className="mobile-more-list">{items.slice(4).map(item=><button key={item.path} onClick={()=>go(item.path)}><item.icon size={18}/>{item.label}</button>)}</div><div className="mobile-role-options"><p>DEMO ONLY — REAL ROLES ARRIVE IN PROMPT 2</p>{mocks.roleOptions.map(option=><button key={option.value} onClick={()=>setRole(option.value)}>{option.label}{option.value===role?" ✓":""}</button>)}</div></BottomSheet>
  <BottomSheet open={quickAdd} title={quickContext} onClose={()=>setQuickAdd(false)}><div className="quick-add-grid">{["Add student","Add staff member","Create class","Record fee"].map((label,i)=><button key={label} onClick={()=>{setQuickAdd(false);setToast(label+" is a demo action. Workflow arrives in a later prompt.");}}>{[<Users/>,<BriefcaseBusiness/>,<BookOpen/>,<Wallet/>][i]}<span>{label}</span></button>)}</div></BottomSheet>
  {toast&&<Toast message={toast} onClose={()=>setToast("")}/>}
 </div>;
}
