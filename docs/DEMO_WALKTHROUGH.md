# Skoolio demo walkthrough

## Run locally
1. Run `npm install` and `npm run dev`.
2. Open the local Vite URL.
3. Select one of the sample Google-style accounts by its displayed name and email. The chooser intentionally does not show roles or school names.
4. Accounts with one active membership open that school directly. Accounts with multiple active memberships see a **Choose your school** screen listing only their linked schools.
5. The platform-owner sample opens the Platform preview. The unlinked sample account can save a local pending school-registration request or display the admin-invitation guidance.
6. Demo sign-in is simulated entirely in the browser; no Google account or external service is contacted. School data remains in browser-local IndexedDB.

## Checkpoint 2A — Library
- Sign in as **Librarian**.
- Open **Library**; add a book using a unique ISBN.
- Issue it to an enrolled student and choose a due date.
- Try issuing beyond the book's copy count; the service rejects the extra issue.
- Return an overdue loan. A single library fine fee invoice, invoice line and immutable fee-ledger entry are posted using the loan ID as the idempotency key.
- Other roles do not receive Library navigation or library records.

## Checkpoint 2B — Transport
- Sign in as **Transport Manager**.
- Open **Transport**; create a vehicle with a seat capacity.
- Create a route, select that vehicle and add comma-separated stops.
- Assign enrolled students to route stops. Attempt to exceed capacity; the service blocks the additional assignment.
- The vehicle, route, stops and assignments are scoped to the active school.

## Checkpoint 2C — Inventory & Assets
- Sign in as **School Owner**.
- Open **Inventory & Assets**; create an SKU and record Stock in.
- Record an Issue and confirm the displayed quantity is calculated from the append-only movement log.
- Attempt to issue more than the available quantity; negative stock is rejected.
- Register an asset with tag, purchase date, cost and condition.

## Checkpoint 2D — Communication
- Sign in as **School Owner** and open **Communication**.
- Publish an announcement to Parents, Students, Staff or Everyone.
- Sign in as the matching audience role to verify it appears; other audiences do not see it.
- Email, SMS and WhatsApp are explicitly **Not configured** and disabled. Announcements are in-app only.

## Checkpoint 2E — Reports & Analytics
- Sign in as **School Owner** and open **Reports & Analytics**.
- Review school-scoped student, attendance, fee invoice, library, transport, inventory and announcement aggregates.
- Export the report CSV.

## Checkpoint 2F — Platform Super Admin and SaaS demo
- Choose the sample account **Abid Ali** (`superadmin@skoolio.demo`). The account chooser displays only name and email; the platform preview opens automatically. This account has no school membership.
- Review only school names and subscription metadata. Before approval, the operational data panel must state that no active owner-approved grant exists.
- Submit a read-only support request for one school.
- Sign out and sign in as that school's **School Owner**. Open **Support Access** and approve or decline the request.
- Sign back in as Platform Super Admin. The approved grant exposes only a read-only aggregate snapshot until its expiry; the school owner can revoke it.
- Change the school plan to Starter to disable advanced modules, or suspend the school. A suspended school sees only the suspension status page until reactivated.

## Recommended demo roles
- Elite Public School: School Owner, Principal, School Administrator, Accountant, Teacher, Parent, Student, Librarian, Transport Manager, HR Manager and Admission Officer.
- Platform-only: Platform Super Admin.
- Repeat the tenant-scoped checks in Al-Noor Academy to confirm school A never sees school B's records.

## Scope note
This is a browser-only demo. Data is local to the current browser and can be reset by clearing browser storage. It is not production authentication, database isolation or server-side security. No external email, SMS, WhatsApp, payment, or banking integration is connected.
