# Database schema conventions
- UUID primary keys; tenant tables carry non-null `school_id`, an FK to schools and a school-leading index.
- Every mutable table has `created_at`, `updated_at`, and `created_by`; immutable append-only records retain creation metadata.
- Use `timestamptz`, snake_case, foreign keys, unique constraints and CHECK constraints.
- Store money as `numeric(14,2)` or integer paisa where an existing service contract explicitly uses minor units; never float.
- Preserve history with status transitions or soft deletion; never hard-delete audit or financial history.
- Enable RLS on every exposed table. No policy means no access.
- Resolve permissions live from relational membership/role/permission data, never user-editable metadata or JWT role claims.
- SECURITY DEFINER functions must use `search_path = ''`, schema-qualified objects and minimum privileges. Tenant views use `security_invoker = true`.
