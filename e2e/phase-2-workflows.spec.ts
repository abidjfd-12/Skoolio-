import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const schools = ["Elite Public School", "Al-Noor Academy"];

async function login(page: Page, schoolName: string, role: string) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Welcome to your/i })).toBeVisible();
  const school = page.locator(".demo-school-card").filter({ hasText: schoolName }).first();
  await school.getByRole("button", { name: new RegExp(role, "i") }).click();
  await expect(page.getByRole("heading", { name: "Overview", exact: true })).toBeVisible({ timeout: 20_000 });
}

async function openPage(page: Page, name: string) {
  const mobileTabs = page.locator(".demo-mobile-tabs");
  if (await mobileTabs.isVisible()) {
    const direct = mobileTabs.getByRole("button", { name: new RegExp(name.split(" ")[0], "i") });
    if (await direct.count()) await direct.click();
    else {
      await mobileTabs.getByRole("button", { name: /More/i }).click();
      await page.locator(".demo-more-sheet").getByRole("button", { name: new RegExp(name, "i") }).click();
    }
  } else {
    await page.locator(".demo-nav").getByRole("button", { name: new RegExp(name, "i") }).click();
  }
}

async function createCollectedPayment(page: Page) {
  await openPage(page, "Fees");
  await page.getByLabel("Class").first().selectOption({ label: "Class 1" });
  await page.getByLabel("Amount (PKR)", { exact: true }).fill("25000");
  await page.getByRole("button", { name: "Save fee structure" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Fee structure saved");
  const period = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit" }).format(new Date());
  await page.getByLabel("Period (YYYY-MM / once / exam:name)").fill(period);
  await page.getByLabel("Due date").fill(period + "-01");
  await page.getByRole("button", { name: "Generate invoices" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Invoice generation complete");
  await openPage(page, "Collect Fee");
  const studentSelect = page.locator(".demo-finance .demo-form-grid select").first();
  await studentSelect.selectOption({ index: 1 });
  const invoice = page.locator(".demo-list .demo-finance-invoice input[type='checkbox']").first();
  await expect(invoice).toBeVisible();
  await invoice.check();
  await page.getByLabel("Amount (PKR)", { exact: true }).fill("5000");
  await page.getByRole("button", { name: "Confirm payment" }).click();
  await expect(page.locator(".demo-receipt-preview")).toBeVisible();
  const allocationLabel = await page.locator(".demo-receipt-preview .demo-list-row").last().locator("span").innerText();
  const invoiceNo = allocationLabel.split(" · ")[0];
  const receiptDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download / Print PDF receipt" }).click();
  expect((await receiptDownload).suggestedFilename().endsWith(".pdf")).toBe(true);
  return invoiceNo;
}



async function setTheme(page: Page, theme: "light" | "dark") {
  const current = await page.locator("html").getAttribute("data-theme");
  if (current !== theme) await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}

async function assertResponsiveAxe(page: Page) {
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const serious = axe.violations.filter(v => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map(v => ({ id: v.id, help: v.help, nodes: v.nodes.length })), null, 2)).toEqual([]);
}

const payrollViewports = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "desktop-1440", width: 1440, height: 900 },
];
const payrollThemes = ["light", "dark"] as const;

async function logout(page: Page) {
  await page.locator(".demo-signout").click();
  await expect(page.getByRole("heading", { name: /Welcome to your/i })).toBeVisible();
}

for (const school of schools) {
  test(`2B — refund request and separate owner approval · ${school}`, async ({ page }) => {
    test.setTimeout(90_000);
    page.setDefaultTimeout(10_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, school, "Accountant");
    const receiptInvoiceNo = await createCollectedPayment(page);
    await page.getByRole("tab", { name: "Refunds" }).click();
    const invoiceSelect = page.getByLabel("Invoice");
    const invoiceOptions = await invoiceSelect.locator("option").allTextContents();
    const invoiceIndex = invoiceOptions.findIndex(option => option.startsWith(receiptInvoiceNo));
    expect(invoiceIndex).toBeGreaterThan(0);
    await invoiceSelect.selectOption({ index: invoiceIndex });
    const paymentSelect = page.getByLabel("Payment");
    await expect(paymentSelect.locator("option")).toHaveCount(2, { timeout: 10_000 });
    await paymentSelect.selectOption({ index: 1 });
    await page.getByLabel("Refund amount (PKR)").fill("500");
    await page.getByLabel("Reason").fill("Automated QA partial refund");
    await page.getByRole("button", { name: "Submit refund request" }).click();
    await expect(page.locator(".demo-notice")).toContainText("Refund request submitted for separate approval");
    await expect(page.getByText("Automated QA partial refund").first()).toBeVisible();
    await logout(page);
    await login(page, school, "School Owner");
    await openPage(page, "Finance Reports");
    await page.getByRole("tab", { name: "Refunds" }).click();
    const request = page.locator(".demo-list-row").filter({ hasText: "Automated QA partial refund" });
    await expect(request).toBeVisible();
    await request.getByRole("button", { name: "Approve" }).click();
    await expect(page.locator(".demo-notice")).toContainText("Refund approved and recorded in the ledger");
    await expect(page.getByText("Automated QA partial refund").first()).toBeVisible();
    await expect(page.getByText("Refunded", { exact: true })).toBeVisible();
  });

  test(`2C — overdue defaulters, reminders and finance reports · ${school}`, async ({ page }) => {
    test.setTimeout(90_000);
    page.setDefaultTimeout(10_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, school, "Accountant");
    await expect(page.getByText("Fee Collected Today", { exact: true })).toBeVisible();
    await expect(page.getByText("Outstanding Dues", { exact: true })).toBeVisible();
    await createCollectedPayment(page);
    await openPage(page, "Finance Reports");
    await page.getByRole("tab", { name: "Defaulters" }).click();
    await expect(page.getByRole("heading", { name: "Defaulters & reminders" })).toBeVisible();
    await page.getByRole("button", { name: "Send in-app reminders" }).click();
    await expect(page.locator(".demo-notice")).toContainText("In-app reminders created:");
    await page.getByRole("tab", { name: "Reports" }).click();
    await expect(page.getByText("Fee collected today", { exact: true })).toBeVisible();
    await expect(page.getByText("Outstanding dues", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Finance report exports" })).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export report CSV" }).click();
    expect((await download).suggestedFilename()).toContain("skoolio-finance-report");
  });

  test(`2D/2E — prepare, approve, pay payroll and view own payslip · ${school}`, async ({ page }) => {
    test.setTimeout(120_000);
    page.setDefaultTimeout(10_000);
    await page.setViewportSize({ width: 390, height: 844 });
    const month = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit" }).format(new Date());
    await login(page, school, "HR Manager");
    await openPage(page, "Payroll");
    await page.getByRole("tab", { name: "Payroll Runs" }).click();
    await page.getByLabel("Payroll month").fill(month);
    await page.getByRole("button", { name: "Prepare payroll" }).click();
    await expect(page.locator(".demo-notice")).toContainText("Payroll prepared for");
    const preparedRun = page.locator(".demo-list-row").filter({ hasText: month }).first();
    await expect(preparedRun).toBeVisible();
    await preparedRun.getByRole("button", { name: "View" }).click();
    await expect(page.getByRole("heading", { name: /Payroll review/ })).toBeVisible();
    await logout(page);
    await login(page, school, "School Owner");
    await openPage(page, "Payroll");
    await page.getByRole("tab", { name: "Payroll Runs" }).click();
    const ownerRun = page.locator(".demo-list-row").filter({ hasText: month }).first();
    await ownerRun.getByRole("button", { name: "View" }).click();
    await page.getByRole("button", { name: "Approve payroll (different user)" }).click();
    await expect(page.locator(".demo-notice")).toContainText("Payroll run approved by a separate approver");
    await page.getByLabel("Reference (required for bank transfer)").fill("QA-" + school.replaceAll(" ", "-"));
    await page.getByRole("button", { name: "Mark payroll paid" }).click();
    await expect(page.locator(".demo-notice")).toContainText("Payroll marked paid");
    await expect(page.getByText("This run is locked.", { exact: false })).toBeVisible();
    await logout(page);
    await login(page, school, "Teacher");
    await openPage(page, "My Payslips");
    await expect(page.getByRole("heading", { name: "My payslips", exact: true }).first()).toBeVisible();
    await expect(page.getByText("Net payable", { exact: false }).first()).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF" }).first().click();
    expect((await download).suggestedFilename().endsWith(".pdf")).toBe(true);
  });
}


for (const school of schools) {
  for (const viewport of payrollViewports) {
    for (const theme of payrollThemes) {
      test(`2D — payroll workspace and review layout · ${school} · ${viewport.name} · ${theme}`, async ({ page }) => {
        test.setTimeout(90_000);
        page.setDefaultTimeout(10_000);
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await login(page, school, "HR Manager");
        await setTheme(page, theme);
        await openPage(page, "Payroll");
        await page.getByRole("tab", { name: "Payroll Runs" }).click();
        await expect(page.getByLabel("Payroll month")).toBeVisible();
        await assertResponsiveAxe(page);
        const month = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Karachi", year: "numeric", month: "2-digit",
        }).format(new Date());
        await page.getByLabel("Payroll month").fill(month);
        await page.getByRole("button", { name: "Prepare payroll" }).click();
        await expect(page.locator(".demo-notice")).toContainText("Payroll prepared for");
        const run = page.locator(".demo-list-row").filter({ hasText: month }).first();
        await expect(run).toBeVisible();
        await run.getByRole("button", { name: "View" }).click();
        await expect(page.getByRole("heading", { name: /Payroll review/ })).toBeVisible();
        await assertResponsiveAxe(page);
      });

      test(`2E — teacher payslip layout and PDF · ${school} · ${viewport.name} · ${theme}`, async ({ page }) => {
        test.setTimeout(120_000);
        page.setDefaultTimeout(10_000);
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        const month = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Karachi", year: "numeric", month: "2-digit",
        }).format(new Date());
        await login(page, school, "HR Manager");
        await setTheme(page, theme);
        await openPage(page, "Payroll");
        await page.getByRole("tab", { name: "Payroll Runs" }).click();
        await page.getByLabel("Payroll month").fill(month);
        await page.getByRole("button", { name: "Prepare payroll" }).click();
        await expect(page.locator(".demo-notice")).toContainText("Payroll prepared for");
        await logout(page);
        await login(page, school, "School Owner");
        await setTheme(page, theme);
        await openPage(page, "Payroll");
        await page.getByRole("tab", { name: "Payroll Runs" }).click();
        const ownerRun = page.locator(".demo-list-row").filter({ hasText: month }).first();
        await expect(ownerRun).toBeVisible();
        await ownerRun.getByRole("button", { name: "View" }).click();
        await page.getByRole("button", { name: "Approve payroll (different user)" }).click();
        await expect(page.locator(".demo-notice")).toContainText("Payroll run approved by a separate approver");
        await page.getByLabel("Reference (required for bank transfer)").fill("QA-MATRIX-" + school.replaceAll(" ", "-"));
        await page.getByRole("button", { name: "Mark payroll paid" }).click();
        await expect(page.locator(".demo-notice")).toContainText("Payroll marked paid");
        await logout(page);
        await login(page, school, "Teacher");
        await setTheme(page, theme);
        await openPage(page, "My Payslips");
        await expect(page.getByRole("heading", { name: "My payslips", exact: true }).first()).toBeVisible();
        await assertResponsiveAxe(page);
        const download = page.waitForEvent("download");
        await page.getByRole("button", { name: "Download PDF" }).first().click();
        expect((await download).suggestedFilename().endsWith(".pdf")).toBe(true);
      });
    }
  }
}
