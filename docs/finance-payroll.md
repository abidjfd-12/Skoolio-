# Demo Finance & Payroll Ledger Rules

All records are browser-local, school-scoped demo data. Amounts are stored as integer paisa. Formatting is performed through `src/lib/format.ts`.

## Fee collection

- Every payment submit includes a school-scoped idempotency key. The compound unique key prevents a retry or replay from creating a second payment.
- A payment is allocated to the selected invoices in due-date order. The UI can select one or more invoices or all outstanding invoices oldest-first. Partial payments are allowed; overpayments are blocked.
- Bank transfer requires a reference number. Online-recorded is a manual record only and never calls a gateway.
- Payment, allocation and finance-ledger rows are append-only. No delete/edit workflow exists.
- Invoice balance is derived from invoice lines and ledger entries: billed lines less payments, plus reversals and refunds. Invoice status is refreshed from that balance.
- Receipt numbers use a per-school/year sequence. The first print is recorded; subsequent prints are labeled Duplicate Copy. Receipts include invoice allocations, method, collector and remaining balances.

## Refunds, reversals and reminders

- A refund request must reference a payment allocation and cannot exceed the unrefunded, unreversed collected amount.
- Refund approval is a separate action; requester and approver must differ. Approved refunds append a refund record and ledger entry with reason.
- Payment reversals require the dedicated permission and reason. They append a reversal and ledger entry; original payment and allocation rows remain unchanged. A payment with pending/approved refunds cannot be reversed.
- Defaulter reminders are in-app only. Their unique dedupe key is school + invoice + linked parent + month; no email/SMS provider is connected.

## Payroll

- Salary structures are effective-dated; changing salary closes the previous structure the day before the new effective date.
- Payroll preparation pulls active staff, effective salary, staff attendance, approved unpaid leave, bonuses, advances/loans and adjustment lines.
- Attendance deduction = `round((basic + allowances) × min(absent + unpaid leave, scheduled days) ÷ scheduled days)`. If a date is both absent and approved unpaid leave, it is counted once.
- Advance/loan installments are reserved in the prepared line and reduce outstanding balances only when the payroll run is marked paid.
- One run exists per school/month; one payslip line exists per staff/run. A different user with `payroll.approve_salary` must approve the preparer's run. Only approved runs can be marked paid.
- Paid runs are locked. A correction referencing a paid run must be entered in the immediately following payroll month as a new earning/deduction adjustment line.
- HR Manager can prepare and review; School Owner can approve and mark paid. Teachers receive only payslips belonging to their linked staff record.

## Role and tenant boundaries

- Accountant and School Owner receive full school fee/finance datasets.
- Parent and Student receive only linked-child/self invoices, payment allocations and payment history.
- Other roles receive empty finance datasets.
- HR Manager and School Owner receive salary structures and full payroll records. Teacher receives only their own payslips. Other roles receive empty payroll datasets.
- All writes re-check permissions in services and append audit entries.

No real backend, payment gateway, bank provider, SMS, email or external integration is connected in this phase.
