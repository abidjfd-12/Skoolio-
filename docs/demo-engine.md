# Browser demo engine

The demo architecture is UI → TanStack Query hooks → typed API functions → validated services → repository interfaces → Dexie IndexedDB. Browser records are isolated by `schoolId`; all school queries and mutations explicitly scope to the selected school. The seed creates Elite Public School (Quetta) and Al-Noor Academy (Dera Allah Yar), 11 school-role accounts per school, a separate platform Super Admin, the 2026–27 session, Nursery–Class 10, sections A/B and 12 subjects per class.

All data is local to the browser profile and can be cleared by clearing site storage. It is not backed up or shared between devices. Demo permissions are not production security. Prompt 5 replaces only the repository layer with Supabase and adds server/RLS enforcement.

Artificial mutation latency is 150–400ms and is disabled in tests. In development, set localStorage key `skoolio-demo-force-error` to `on` to force a service error; set `skoolio-demo-latency` to `off` to disable artificial latency.
