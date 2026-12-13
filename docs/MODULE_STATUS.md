# Skoolio module and portal status

Status is based on the current browser-only demo implementation on Prompt 4 Phase 2. "Working in demo" means the module has a UI, local service/data path and automated coverage; it does not mean production backend or third-party integration.

## 20 modules

| Module | Demo status | Notes |
|---|---|---|
| Dashboard | Working in demo | Role-aware school overview and KPIs. |
| Students & Admissions | Working in demo | Applications, admission, enrollment and promotion. |
| Staff | Working in demo | School-scoped staff directory and assignments. |
| Academics | Working in demo | Sessions, classes, sections, subjects and assignments. |
| Attendance | Working in demo | School-scoped attendance, leave and holiday guard. |
| Fees | Working in demo | Fee structures, invoices, payment ledger, receipts and adjustments. |
| Examinations | Working in demo | Scheduling, marks, submission lock and corrections. |
| Timetable | Working in demo | Periods, rooms, assignments, conflict checks and agenda. |
| Homework | Working in demo | Assignments, submissions, grading and materials. |
| Library | Working in demo | Librarian-only catalogue, issue/return, capacity and idempotent fee fines. |
| Transport | Working in demo | Vehicles, routes, stops, student assignment and capacity validation. |
| Communication | Working in demo | Audience-scoped in-app announcements and parent-teacher messaging. Email/SMS/WhatsApp are Not configured. |
| Payroll | Working in demo | Salary structures, staff attendance/leave, payroll approval, payment recording and payslips. |
| Inventory & Assets | Working in demo | Immutable stock movement log, derived stock and asset register. |
| Events & Calendar | Working in demo | Audience events, holidays, PTM, reminders and exam feed. |
| Reports & Analytics | Working in demo | Cross-module school-scoped aggregate hub and CSV export. |
| Roles & Permissions | Working in demo | Twelve demo roles and permission matrix. |
| Settings | Working in demo | School identity, regional formatting, grading and workspace settings. |
| Portals | Working in demo | Role-scoped School Admin, Teacher, Student and Parent workspace experiences. |
| Platform / SaaS | Working in demo | Plan catalogue, module gating, suspension and owner-approved timed read-only support access. |

## Five portals

| Portal | Demo status | Access boundary |
|---|---|---|
| School Administration | Working in demo | School Owner, Principal, School Administrator and permitted finance/operations roles. |
| Teacher | Working in demo | Assigned classes, timetable, homework, exams, attendance and own payslips. |
| Student | Working in demo | Own linked student record, published results, fees, attendance, timetable and homework. |
| Parent | Working in demo | Linked child records, published results, fees, attendance, timetable, leave and messaging. |
| Platform Super Admin | Working in demo | Platform subscription metadata; operational school data requires a school-owner-approved, expiring, read-only support grant. |

## Explicit limitations
- All records and role checks are in browser IndexedDB; client-side checks are not production security.
- No Supabase or other production database is connected.
- No live email, SMS, WhatsApp, payment gateway, bank API or external integration is configured.
- CI uses emulated Chromium browsers, not physical devices.
