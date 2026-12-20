import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL!;
const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const ownerEmail = `owner-${Date.now()}@skoolio.test`;
const ownerPassword = "LocalStack-Owner-2026!";
const adminEmail = `platform-${Date.now()}@skoolio.test`;
const adminPassword = "LocalStack-Admin-2026!";

async function serviceRequest(path: string, method: string, body?: unknown) {
  const response = await fetch(`${url}${path}`, {
    method,
    headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Local Supabase admin request failed (${response.status}): ${text}`);
  return text ? JSON.parse(text) : null;
}

test("real mode exposes Google-only login and server-side school registration/owner routing RPCs", async ({ page }) => {
  test.skip(!serviceRoleKey, "Runs only in the local Supabase CI job.");
  expect(url).toContain("127.0.0.1");
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveCount(0);
  await expect(page.getByLabel("Password")).toHaveCount(0);
  await expect(page.getByText(/sign in as|choose a role/i)).toHaveCount(0);

  await serviceRequest("/auth/v1/admin/users", "POST", { email: ownerEmail, password: ownerPassword, email_confirm: true });
  const ownerClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: ownerLoginError } = await ownerClient.auth.signInWithPassword({ email: ownerEmail, password: ownerPassword });
  if (ownerLoginError) throw ownerLoginError;
  const slug = `smoke-school-${Date.now()}`;
  const { data: schoolId, error: registrationError } = await ownerClient.rpc("register_school", { p_name: "Skoolio Smoke School", p_slug: slug, p_email: ownerEmail });
  if (registrationError) throw registrationError;
  const { data: beforeApproval, error: membershipError } = await ownerClient.rpc("get_my_memberships");
  if (membershipError) throw membershipError;
  expect(beforeApproval.find(row => row.school_id === schoolId)?.school_status).toBe("pending");

  await serviceRequest("/auth/v1/admin/users", "POST", { email: adminEmail, password: adminPassword, email_confirm: true });
  const adminUsers = await serviceRequest("/auth/v1/admin/users?page=1&per_page=100", "GET");
  const admin = adminUsers.users.find((user: { email: string }) => user.email === adminEmail);
  expect(admin?.id).toBeTruthy();
  await serviceRequest("/rest/v1/platform_admins", "POST", { user_id: admin.id, active: true, created_by: admin.id });
  const adminClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: adminLoginError } = await adminClient.auth.signInWithPassword({ email: adminEmail, password: adminPassword });
  if (adminLoginError) throw adminLoginError;
  const { data: isOwner, error: ownerCheckError } = await adminClient.rpc("is_platform_admin");
  if (ownerCheckError) throw ownerCheckError;
  expect(isOwner).toBe(true);
  const { error: approvalError } = await adminClient.rpc("approve_school", { p_school_id: schoolId });
  if (approvalError) throw approvalError;
  const { data: afterApproval, error: afterError } = await ownerClient.rpc("get_my_memberships");
  if (afterError) throw afterError;
  expect(afterApproval.find(row => row.school_id === schoolId)?.school_status).toBe("active");
  const inviteeEmail = `invitee-${Date.now()}@skoolio.test`;
  const inviteePassword = "LocalStack-Invitee-2026!";
  await serviceRequest("/auth/v1/admin/users", "POST", { email: inviteeEmail, password: inviteePassword, email_confirm: true });
  const roleRows = await serviceRequest("/rest/v1/roles?select=id&school_id=is.null&role_key=eq.school_owner&limit=1", "GET");
  expect(roleRows[0]?.id).toBeTruthy();
  const invitationRows = await serviceRequest("/rest/v1/invitations", "POST", {
    school_id: schoolId,
    email: inviteeEmail,
    role_id: roleRows[0].id,
    token_hash: `qa-invite-${Date.now()}`,
    status: "pending",
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    created_by: admin.id,
  });
  expect(invitationRows[0]?.id).toBeTruthy();
  const inviteeClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: inviteeLoginError } = await inviteeClient.auth.signInWithPassword({ email: inviteeEmail, password: inviteePassword });
  if (inviteeLoginError) throw inviteeLoginError;
  const { data: invitedMemberships, error: inviteeMembershipError } = await inviteeClient.rpc("get_my_memberships");
  if (inviteeMembershipError) throw inviteeMembershipError;
  expect(invitedMemberships.find(row => row.school_id === schoolId)?.role_key).toBe("school_owner");
  const acceptedInvitation = await serviceRequest(`/rest/v1/invitations?select=status&id=eq.${invitationRows[0].id}`, "GET");
  expect(acceptedInvitation[0]?.status).toBe("accepted");
  await inviteeClient.auth.signOut();
  await ownerClient.auth.signOut();
  await adminClient.auth.signOut();
});
