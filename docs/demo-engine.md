# Browser demo engine

The demo architecture is UI → TanStack Query hooks → typed API functions → validated services → repository interfaces → Dexie IndexedDB. Browser records are isolated by `schoolId`; all school queries and mutations explicitly scope to the selected school. The seed creates Elite Public School (Quetta) and Al-Noor Academy (Dera Allah Yar), 11 school-role accounts per school, a separate platform Super Admin, the 2026–27 session, Nursery–Class 10, sections A/B and 12 subjects per class.

All data is local to the browser profile and can be cleared by clearing site storage. It is not backed up or shared between devices. Demo permissions are not production security. Prompt 5 replaces only the repository layer with Supabase and adds server/RLS enforcement.

Artificial mutation latency is 150–400ms and is disabled in tests. In development, set localStorage key `skoolio-demo-force-error` to `on` to force a service error; set `skoolio-demo-latency` to `off` to disable artificial latency.

## Prompt 3 Phase 1 records
- Timetable records: school timetable settings, periods, rooms and session/class/section/day/period slots. Shared conflict logic lives in `src/shared/timetable.ts`; teacher and class-section overlaps block writes, room overlaps are warnings.
- Homework records: assignments, submissions and study materials. Assignment attachments are type/size validated; published deadlines create idempotent in-app notifications only.
- Finance records: fee heads, fee structures, student-specific overrides, invoices, invoice lines, adjustment lines, late-fee rules and per-school invoice sequences. All monetary values are integer paisa.
- Fee generation is idempotent by student + session + period + fee head. Invoice numbers use per-school annual sequences. Concessions are separate negative adjustment lines; high-value waivers require a different approver. Late fees are separate lines and run once per invoice/cycle.
- Parent and student fee/homework/timetable data is filtered to linked child/student records. These client-side scopes are demonstrations only; Prompt 5 must enforce equivalent policies server-side with RLS.
- Invoice PDF rendering uses a dynamic import of pdf-lib. No payment gateway, email, SMS or external provider is connected.
