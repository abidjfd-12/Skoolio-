import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const schools = ["Elite Public School", "Al-Noor Academy"];
const viewports = [
  { name: "mobile-360", width: 360, height: 740 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-820", width: 820, height: 1180 },
  { name: "desktop-1440", width: 1440, height: 900 },
];
const themes = ["light", "dark"] as const;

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

async function setTheme(page: Page, theme: "light" | "dark") {
  const current = await page.locator("html").getAttribute("data-theme");
  if (current !== theme) await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}

async function assertViewport(page: Page, width: number) {
  const dimensions = await page.evaluate(() => {
    const offenders = [...document.querySelectorAll("body *")].map(element => {
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName.toLowerCase(),
        className: typeof element.className === "string" ? element.className : "",
        id: element.id,
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
        scrollWidth: (element as HTMLElement).scrollWidth,
        clientWidth: (element as HTMLElement).clientWidth,
        text: (element.textContent ?? "").trim().slice(0, 60),
      };
    }).filter(element => element.right > window.innerWidth + 1 || element.left < -1)
      .sort((a, b) => b.right - a.right).slice(0, 12);
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      offenders,
    };
  });
  expect(dimensions.scrollWidth, JSON.stringify(dimensions.offenders)).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  if (width <= 760) {
    await expect(page.locator(".demo-nav")).toBeHidden();
    const tabs = page.locator(".demo-mobile-tabs");
    await expect(tabs).toBeVisible();
    await expect(tabs.locator("button").count()).resolves.toBeLessThanOrEqual(5);
    const small = await page.locator("button:visible").evaluateAll(nodes => nodes.map(node => {
      const r = node.getBoundingClientRect();
      return { label: node.textContent?.trim() ?? "", width: r.width, height: r.height };
    }).filter(x => x.width < 44 || x.height < 44));
    expect(small).toEqual([]);
  } else {
    await expect(page.locator(".demo-nav")).toBeVisible();
  }
}

async function scanAndCapture(page: Page, info: TestInfo, school: string, viewport: string, theme: string, screen: string) {
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = axe.violations.filter(v => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map(v => ({ id: v.id, help: v.help, nodes: v.nodes.length })), null, 2)).toEqual([]);
  const slug = school.startsWith("Elite") ? "elite" : "al-noor";
  await page.screenshot({ path: info.outputPath(`${slug}-${screen}-${viewport}-${theme}.png`), fullPage: false });
}

async function createAndCollectPayment(page: Page) {
  await openPage(page, "Fees");
  // Seeded students are enrolled in Class 1; Nursery is the first class in the selector but has no demo enrollments.
  await page.getByLabel("Class").first().selectOption({ label: "Class 1" });
  await page.getByLabel("Amount (PKR)", { exact: true }).fill("25000");
  await page.getByRole("button", { name: "Save fee structure" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Fee structure saved");
  const period = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit" }).format(new Date());
  const dueDate = period + "-28";
  await page.getByLabel("Period (YYYY-MM / once / exam:name)").fill(period);
  await page.getByLabel("Due date").fill(dueDate);
  await page.getByRole("button", { name: "Generate invoices" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Invoice generation complete");
  await openPage(page, "Collect Fee");
  const studentSelect = page.locator(".demo-finance .demo-form-grid select").first();
  // The first active Class 1 student is seeded with an invoice in both demo schools.
  await studentSelect.selectOption({ index: 1 });
  const firstInvoice = page.locator(".demo-list .demo-finance-invoice input[type='checkbox']").first();
  await expect(firstInvoice).toBeVisible();
  const auto = page.getByLabel("Apply to oldest outstanding invoices automatically");
  if (!(await auto.isChecked())) await auto.check();
  await page.getByLabel("Amount (PKR)", { exact: true }).fill("5000");
  const confirmPayment = page.getByRole("button", { name: "Confirm payment" });
  await expect(confirmPayment).toBeEnabled();
  await confirmPayment.click();
  await expect(page.locator(".demo-receipt-preview")).toBeVisible();
}

for (const school of schools) {
  for (const viewport of viewports) {
    for (const theme of themes) {
      test(`2A — ${school} collection/receipt at ${viewport.name} in ${theme}`, async ({ page }, info) => {
        test.setTimeout(60_000);
        page.setDefaultTimeout(10_000);
        const consoleErrors: string[] = [];
        page.on("console", msg => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
        page.on("pageerror", error => consoleErrors.push(error.message));
        await login(page, school, "Accountant");
        await createAndCollectPayment(page);
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await setTheme(page, theme);
        await openPage(page, "Collect Fee");
        await page.getByRole("tab", { name: "Collect Fee" }).click();
        await expect(page.locator(".demo-receipt-preview")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Collect fee", exact: true })).toBeVisible();
        await assertViewport(page, viewport.width);
        await scanAndCapture(page, info, school, viewport.name, theme, "collection-receipt");
        await page.getByRole("tab", { name: "Payment History" }).click();
        await expect(page.getByRole("heading", { name: "Payment history", exact: true })).toBeVisible();
        await assertViewport(page, viewport.width);
        const slug = school.startsWith("Elite") ? "elite" : "al-noor";
        await page.screenshot({ path: info.outputPath(`${slug}-payment-history-${viewport.name}-${theme}.png`), fullPage: false });
        expect(consoleErrors, `console errors in ${school}`).toEqual([]);
      });
    }
  }
}

test("2B — refund request is approved only by a different authorized user", async ({ page }) => {
  test.setTimeout(90_000);
  page.setDefaultTimeout(10_000);
  await login(page, "Elite Public School", "Accountant");
  await createAndCollectPayment(page);
  await page.getByRole("tab", { name: "Refunds" }).click();
  const invoiceSelect = page.getByLabel("Invoice", { exact: true });
  const invoiceOptions = await invoiceSelect.locator("option").allTextContents();
  const paymentSelect = page.getByLabel("Payment", { exact: true });
  let invoiceIndex = -1;
  for (let i = 1; i < invoiceOptions.length; i++) {
    await invoiceSelect.selectOption({ index: i });
    try {
      await expect(paymentSelect.locator("option")).toHaveCount(2, { timeout: 1_000 });
      invoiceIndex = i;
      break;
    } catch {
      // This invoice has no recorded payment; continue to the next invoice.
    }
  }
  expect(invoiceIndex).toBeGreaterThan(0);
  await paymentSelect.selectOption({ index: 1 });
  await page.getByLabel("Refund amount (PKR)", { exact: true }).fill("1000");
  await page.getByLabel("Reason", { exact: true }).fill("Automated QA refund request");
  await page.getByRole("button", { name: "Submit refund request" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Refund request submitted for separate approval");
  await page.getByRole("button", { name: /Sign out/i }).click();
  await login(page, "Elite Public School", "School Owner");
  await openPage(page, "Finance Reports");
  await page.getByRole("tab", { name: "Refunds" }).click();
  const request = page.locator(".demo-list-row").filter({ hasText: "Automated QA refund request" });
  await expect(request).toBeVisible();
  await request.getByRole("button", { name: "Approve" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Refund approved and recorded in the ledger");
  await expect(page.getByText("Refunded", { exact: true })).toBeVisible();
});

test("2C — overdue reminders are idempotent and finance reports export", async ({ page }) => {
  test.setTimeout(90_000);
  page.setDefaultTimeout(10_000);
  await login(page, "Al-Noor Academy", "Accountant");
  await openPage(page, "Fees");
  await page.getByLabel("Class").first().selectOption({ label: "Class 1" });
  await page.getByLabel("Amount (PKR)", { exact: true }).fill("25000");
  await page.getByRole("button", { name: "Save fee structure" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Fee structure saved");
  const previousMonth = new Date();
  previousMonth.setUTCDate(1);
  previousMonth.setUTCMonth(previousMonth.getUTCMonth() - 1);
  const period = previousMonth.getUTCFullYear() + "-" + String(previousMonth.getUTCMonth() + 1).padStart(2, "0");
  await page.getByLabel("Period (YYYY-MM / once / exam:name)").fill(period);
  await page.getByLabel("Due date").fill(period + "-01");
  await page.getByRole("button", { name: "Generate invoices" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Invoice generation complete");
  await openPage(page, "Collect Fee");
  await page.getByRole("tab", { name: "Defaulters" }).click();
  await expect(page.getByRole("heading", { name: "Defaulters & reminders" })).toBeVisible();
  await expect(page.locator(".demo-list-row").first()).toBeVisible();
  await page.getByRole("button", { name: "Send in-app reminders" }).click();
  await expect(page.locator(".demo-notice")).toContainText(/In-app reminders created: \d+/);
  await page.getByRole("button", { name: "Send in-app reminders" }).click();
  await expect(page.locator(".demo-notice")).toContainText(/In-app reminders created: 0/);
  await page.getByRole("tab", { name: "Reports" }).click();
  await expect(page.getByRole("heading", { name: "Finance report exports" })).toBeVisible();
  await expect(page.getByText("Outstanding dues", { exact: true })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export report CSV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("skoolio-finance-report.csv");
  await assertViewport(page, 1280);
  await scanAndCapture(page, test.info(), "Al-Noor Academy", "desktop-1440", "light", "finance-reports");
});

test("2D + 2E — separate payroll approval, paid-run lock and teacher payslip", async ({ page }) => {
  test.setTimeout(120_000);
  page.setDefaultTimeout(10_000);
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit" }).format(new Date());
  await login(page, "Elite Public School", "HR Manager");
  await openPage(page, "Payroll");
  await page.getByRole("tab", { name: "Payroll Runs" }).click();
  await page.getByLabel("Payroll month", { exact: true }).fill(month);
  await page.getByRole("button", { name: "Prepare payroll" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Payroll prepared for");
  const preparedRun = page.locator(".demo-list-row").filter({ hasText: month }).first();
  await preparedRun.getByRole("button", { name: "View" }).click();
  await expect(page.getByRole("heading", { name: new RegExp("Payroll review") })).toBeVisible();
  await page.getByRole("button", { name: /Sign out/i }).click();
  await login(page, "Elite Public School", "School Owner");
  await openPage(page, "Payroll");
  await page.getByRole("tab", { name: "Payroll Runs" }).click();
  await page.getByRole("button", { name: "View" }).first().click();
  await expect(page.getByRole("heading", { name: new RegExp("Payroll review") })).toBeVisible();
  await page.getByRole("button", { name: "Approve payroll (different user)" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Payroll run approved by a separate approver");
  await page.getByLabel("Reference (required for bank transfer)", { exact: true }).fill("QA-PAYROLL-" + month);
  await page.getByRole("button", { name: "Mark payroll paid" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Payroll marked paid");
  await expect(page.getByText("This run is locked.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: /Sign out/i }).click();
  await login(page, "Elite Public School", "Teacher");
  await openPage(page, "My Payslips");
  await expect(page.getByRole("heading", { name: "My payslips", exact: true })).toBeVisible();
  const payslipDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).first().click();
  const payslip = await payslipDownload;
  expect(payslip.suggestedFilename().endsWith(".pdf")).toBe(true);
  await scanAndCapture(page, test.info(), "Elite Public School", "desktop-1440", "light", "teacher-payslips");
});
