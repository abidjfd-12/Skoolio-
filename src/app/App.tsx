import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Moon, Sun, GraduationCap, Users, Bell, CheckCircle2 } from "lucide-react";
import { Routes, Route } from "react-router-dom";
import { useTheme } from "./ThemeProvider";
import { Avatar, AvatarStack, BottomSheet, Button, Card, CardList, Checkbox, DataTable, Drawer, EmptyState, ErrorState, IconButton, Input, Modal, Pagination, RingGauge, SearchField, Select, Skeleton, StatCard, StatusChip, Stepper, Switch, Tabs, Textarea, TicketRow, Toast, Tooltip, ConfirmDialog, ThemeToggle } from "@/components/ui";
import { BarChart, DonutChart, AreaChart } from "@/components/charts";

function ComponentShowcase() {
  const { t } = useTranslation();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [tab, setTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState(false);
  const [page, setPage] = useState(1);
  const rows = [{ id: "1", student: "Ayesha Khan", class: "Grade 8", status: "Present" }, { id: "2", student: "Hamza Ali", class: "Grade 7", status: "Late" }, { id: "3", student: "Sara Ahmed", class: "Grade 9", status: "Absent" }, { id: "4", student: "Omar Shah", class: "Grade 6", status: "Present" }];
  return <main className="showcase-page">
    <header className="showcase-header"><div className="brand-mark"><GraduationCap/></div><div><strong>Skoolio UI Library</strong><small>Foundation component catalogue</small></div><div className="header-actions"><span className="theme-label">{resolvedTheme} theme</span><IconButton label={t("theme.toggle")} onClick={toggleTheme}>{resolvedTheme === "dark" ? <Sun/> : <Moon/>}</IconButton></div></header>
    <section className="showcase-intro"><span className="eyebrow">DESIGN SYSTEM · PHASE 1</span><h1>Every school workflow starts with a clear foundation.</h1><p>Reusable interface components, semantic tokens and accessible interaction patterns.</p></section>
    <section className="showcase-grid">
      <Card><h2>Actions & feedback</h2><div className="component-row"><Button>{t("common.save")}</Button><Button variant="cta">Primary action</Button><Button variant="ghost">Secondary</Button><Button variant="danger">Delete</Button></div><div className="component-row"><Button loading>Saving</Button><IconButton label="Notifications"><Bell/></IconButton><Tooltip label="Helpful hint"><Button variant="ghost">Hover or focus</Button></Tooltip></div><Button variant="ghost" onClick={() => setToast(true)}>Show toast</Button>{toast && <Toast message="Changes saved successfully" onClose={() => setToast(false)}/>}</Card>
      <Card><h2>Metrics & status</h2><div className="metric-grid"><StatCard label="Total students" value={1248} icon={<Users/>} trend={{value:"8.2% this month",positive:true}}/><StatCard label="Fees collected" value="Rs. 8.4M" icon={<CheckCircle2/>} trend={{value:"2.4% this month",positive:true}}/></div><div className="component-row"><StatusChip status="present"/><StatusChip status="late"/><StatusChip status="absent"/><StatusChip status="paid"/><StatusChip status="pending"/></div><RingGauge value={82} label="Attendance"/></Card>
      <Card><h2>Forms & selection</h2><div className="form-grid"><Input label="Student name" placeholder="Enter full name"/><Select label="Class" defaultValue="8"><option value="8">Grade 8</option><option value="9">Grade 9</option></Select><Textarea label="Notes" placeholder="Add a note"/><Checkbox label="Send notification" defaultChecked/><Switch label="Enable reminders" checked={enabled} onChange={setEnabled}/><SearchField value={search} onChange={setSearch} placeholder="Search students"/></div></Card>
      <Card><h2>Navigation & progress</h2><Tabs items={["Overview","Attendance","Fees"]} value={tab} onChange={setTab}/><p className="muted">Selected: {tab}</p><Stepper steps={["School","Classes","Finish"]} current={1}/><AvatarStack names={["Ayesha Khan","Hamza Ali","Sara Ahmed","Omar Shah","Zain Noor","Mina"]}/><div className="component-row"><Avatar name="Ayesha Khan"/><Avatar name="Hamza Ali" size="lg"/></div></Card>
      <Card><h2>Data table</h2><DataTable rows={rows.filter(row => row.student.toLowerCase().includes(search.toLowerCase()))} columns={[{key:"student",label:"Student"},{key:"class",label:"Class"},{key:"status",label:"Status"}]}/><Pagination page={page} pages={3} onChange={setPage}/></Card>
      <Card><h2>Charts</h2><BarChart title="Weekly attendance" summary="Attendance trend across the week" data={[{day:"Mon",count:92},{day:"Tue",count:96},{day:"Wed",count:88},{day:"Thu",count:94}]} xKey="day" dataKey="count"/><DonutChart title="Fee status" summary="Current fee collection breakdown" data={[{name:"Paid",value:68},{name:"Pending",value:22},{name:"Overdue",value:10}]} nameKey="name" valueKey="value" total="68%"/><AreaChart title="Enrolment" summary="Illustrative component data" data={[{month:"Jan",students:80},{month:"Feb",students:92},{month:"Mar",students:105}]} xKey="month" dataKeys={["students"]}/></Card>
      <Card><h2>Overlays & states</h2><div className="component-row"><Button variant="ghost" onClick={() => setDrawer(true)}>Open drawer</Button><Button variant="ghost" onClick={() => setSheet(true)}>Open bottom sheet</Button><Button variant="ghost" onClick={() => setModal(true)}>Open modal</Button><Button variant="danger" onClick={() => setConfirm(true)}>Confirm dialog</Button></div><Drawer open={drawer} title="Student details" onClose={() => setDrawer(false)}><p>Drawer content and close action.</p></Drawer><BottomSheet open={sheet} title="Quick actions" onClose={() => setSheet(false)}><p>Mobile-friendly sheet with drag handle.</p><Button onClick={() => setSheet(false)}>Done</Button></BottomSheet><Modal open={modal} title="Preview dialog" onClose={() => setModal(false)}><p>Modal content with a labelled dialog surface.</p></Modal><ConfirmDialog open={confirm} title="Confirm removal" reason={reason} onReasonChange={setReason} onCancel={() => setConfirm(false)} onConfirm={() => {setConfirm(false);setReason("");setToast(true);}}/><div className="component-row"><EmptyState title="No records yet" description="New records will appear here when added."/><ErrorState message="Could not load preview data." onRetry={() => setToast(true)}/></div><Skeleton className="skeleton-wide"/></Card>
      <Card><h2>Lists, tickets & theme</h2><CardList rows={rows.slice(0,2)} render={row => <><strong>{row.student}</strong><p className="muted">{row.class} · {row.status}</p></>}/><TicketRow><strong>Fee voucher #SK-1042</strong><span className="muted">Due 15-12-2026</span></TicketRow><p><Tooltip label="Status is updated from the fee record"><StatusChip status="pending" label="Payment pending"/></Tooltip></p><ThemeToggle theme={resolvedTheme} onChange={next => { if (next !== resolvedTheme) toggleTheme(); }}/></Card>
    </section>
    <footer>Skoolio · Foundation showcase · Demo-only component data</footer>
  </main>;
}
function FoundationHome() {
  const { t } = useTranslation();
  const { resolvedTheme, toggleTheme } = useTheme();
  return <main className="foundation-home"><header className="showcase-header"><div className="brand-mark"><GraduationCap/></div><strong>SKOOLIO</strong><div className="header-actions"><IconButton label={t("theme.toggle")} onClick={toggleTheme}>{resolvedTheme === "dark" ? <Sun/> : <Moon/>}</IconButton></div></header><section className="foundation-welcome"><span className="eyebrow">SCHOOL MANAGEMENT ERP</span><h1>{t("foundation.welcome")}</h1><p>{t("foundation.description")}</p><p className="muted">{t("app.tagline")}</p><Button onClick={() => { window.location.href = "/dev/components"; }}>Open component library</Button></section></main>;
}
function NotFound() { return <main className="foundation-home"><h1>Not found</h1><p>This development page is not available in production.</p></main>; }
export default function App() { return <Routes><Route path="/dev/components" element={import.meta.env.DEV ? <ComponentShowcase/> : <NotFound/>}/><Route path="*" element={<FoundationHome/>}/></Routes>; }
