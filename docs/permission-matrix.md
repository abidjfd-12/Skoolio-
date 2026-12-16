# Skoolio demo permission matrix

This is a browser-only demonstration matrix. The checks in `src/shared/permissions.ts` and the service layer are UX/demo controls, not a security boundary. Prompt 5 must replace authorization with server-verified permissions and database row-level security.

- The catalog contains 20 modules and 10 independent actions per module, plus the sensitive permission keys.
- `view` never implies create, edit, delete, approve, publish or manage.
- School Owner receives school-level permissions only; platform permissions are separate.
- Principal and School Administrator receive no default finance or payroll permissions.
- Accountant receives fee/financial permissions and payment collection, but refunds and discounts remain separately gated.
- Teacher timetable/homework scope is restricted to their linked staff record and teaching assignments. Parent and Student timetable, homework and fee views are restricted to linked child/student records.
- Librarian, Transport Manager, HR Manager and Admission Officer have narrow module-specific defaults.
- Platform Super Admin has platform keys only and no school-data permission.

The demo service re-checks the active role for each write. Never rely on hidden navigation or client-side checks for production access control.

Custom demo roles are stored as school-scoped role records. Creation rejects any permission outside the creator's permission set and rejects all platform permissions. Membership role changes reject self-edits and over-privileged assignments; deactivation rejects self-deactivation and protects the last active owner. These checks are demo logic only and must be independently enforced in Prompt 5's server/RLS layer.

## Prompt 3 Phase 1 additions
- Timetable view is available to teachers, students and parents; teachers can create/edit their assigned schedule entries, while school leadership and school administration can manage schedules.
- Timetable writes are rechecked in the service layer. Teacher and class-section collisions block saves; room collisions are warnings only.

- Fee view is granted to linked students and parents for their own/linked-child invoices only. Fee creation/editing remains with finance roles; discounts and high-value waiver approvals remain separately gated.

- Fee heads, structures and invoice generation use `fees.create`; student overrides use `fees.edit`; concessions use the sensitive `fees.apply_discount`; waiver approval uses `fees.approve`; late-fee policy/runs use `fees.manage`. Parent and Student receive view-only fees access.

## Prompt 3 Phase 2 additions
- Fee collection is restricted by `fees.collect_payment`; refunds require `fees.issue_refund` and approval by a different user. Payment corrections require `fees.reverse_payment` and an approval/reason.
- HR Manager can prepare payroll with `payroll.process`; only an approver with `payroll.approve_salary` can approve, and the preparer cannot approve their own run. Teachers receive `payroll.self_view` only for their own payslips.
- Finance and payroll data remain school-scoped browser demo records. These checks are not production security.

- Accountant may send idempotent overdue-fee reminders as in-app notifications with `fees.send_reminders`; no email or SMS provider is connected.

- Fee and finance records are returned only to Accountant and School Owner; Parent and Student receive only invoices, allocations and payment history for linked records. Other school roles receive empty finance datasets even if they can access other school modules.
- Salary structures, advances, bonuses, payroll runs and all staff payslip data are returned only to HR Manager and School Owner. Teacher data is restricted to the linked staff record's payslips; other roles receive no payroll dataset.
- Accountant can collect payments, request refunds and send in-app defaulter reminders. School Owner holds refund-issue and payment-reversal permissions. Online-recorded payments are manual ledger records only.

## Prompt 4 Phase 1 additions

- Parent messaging creation and reporting are available to the Parent role only. The messaging service verifies the child is linked to that parent, the child has an active school enrollment, and the target teacher has an active teaching assignment for that class/section/session.
- Teacher replies are restricted to the teacher assigned to the conversation; parent replies are restricted to the parent participant.
- School Owner, Principal and School Administrator can manage the school-level messaging switch and view flagged conversation threads. Other roles receive no flagged-thread results.
- Messaging setting changes, conversation creation/replies and parent reports create school-scoped audit entries.
- These are browser-demo checks only. Production must enforce participant identity, role permissions, tenant isolation and audit integrity on the server/database.


> SQL seed note: `supabase/seed/permissions.sql` and the hosted system-role/permission seed migration are generated from `src/shared/permissions.ts` by `scripts/generate-permission-seed.mjs`. CI regenerates both and fails if either committed output drifts.
