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
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Local Supabase admin request failed (${response.status}): ${text}`);
  return text ? JSON.parse(text) : null;
}

test("register school, approve as platform admin, then sign in as owner", async ({ page }) => {
  test.skip(!serviceRoleKey, "Runs only in the local Supabase CI job.");
  expect(url).toContain("127.0.0.1");
  expect(serviceRoleKey).toBeTruthy();

  await page.goto("/");
  await page.getByRole("button", { name: "Register school" }).click();
  await page.getByLabel("Your name").fill("Test Owner");
  await page.getByLabel("School name").fill("Skoolio Smoke School");
  const slug = `smoke-school-${Date.now()}`;
  await page.getByLabel("School URL slug").fill(slug);
  await page.getByLabel("Email").fill(ownerEmail);
  await page.getByLabel("Password").fill(ownerPassword);
  await page.getByRole("button", { name: "Create account and register school" }).click();
  await expect(page.getByText(/local Supabase test inbox/i)).toBeVisible();

  const ownerUsers = await serviceRequest("/auth/v1/admin/users?page=1&per_page=100", "GET");
  const owner = ownerUsers.users.find((user: { email: string }) => user.email === ownerEmail);
  expect(owner?.id).toBeTruthy();
  await serviceRequest(`/auth/v1/admin/users/${owner.id}`, "PUT", { email_confirm: true });

  await serviceRequest("/auth/v1/admin/users", "POST", {
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
  });
  const adminUsers = await serviceRequest("/auth/v1/admin/users?page=1&per_page=100", "GET");
  const admin = adminUsers.users.find((user: { email: string }) => user.email === adminEmail);
  expect(admin?.id).toBeTruthy();
  await serviceRequest("/rest/v1/platform_admins", "POST", {
    user_id: admin.id,
    active: true,
    created_by: admin.id,
  });

  await page.getByRole("button", { name: "Back to login" }).click();
  await page.getByLabel("Email").fill(ownerEmail);
  await page.getByLabel("Password").fill(ownerPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(/Awaiting approval/i)).toBeVisible();

  const adminClient = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: adminLoginError } = await adminClient.auth.signInWithPassword({ email: adminEmail, password: adminPassword });
  if (adminLoginError) throw adminLoginError;
  const { data: pending, error: listError } = await adminClient.rpc("list_pending_schools");
  if (listError) throw listError;
  const school = pending.find(item => item.slug === slug);
  expect(school?.id).toBeTruthy();
  const { error: approvalError } = await adminClient.rpc("approve_school", { p_school_id: school.id });
  if (approvalError) throw approvalError;
  await adminClient.auth.signOut();

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByLabel("Email").fill(ownerEmail);
  await page.getByLabel("Password").fill(ownerPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Approved", { exact: false })).toBeVisible();
});
