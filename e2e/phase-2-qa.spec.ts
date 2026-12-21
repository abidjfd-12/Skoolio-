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
  const emails: Record<string, string> = {
    "School Owner": "ayesha.khan@skoolio.demo",
    "Principal": "muhammad.hamza@skoolio.demo",
    "School Administrator": "sara.ahmed@skoolio.demo",
    "Accountant": "omar.shah@skoolio.demo",
    "Teacher": "fatima.bibi@skoolio.demo",
    "Parent": "bilal.hussain@skoolio.demo",
    "Student": "zainab.ali@skoolio.demo",
    "Librarian": "usman.tariq@skoolio.demo",
    "Transport Manager": "hira.malik@skoolio.demo",
    "HR Manager": "danish.raza@skoolio.demo",
    "Receptionist": "maryam.noor@skoolio.demo",
  };
  await page.goto("/");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.locator(".demo-google-accounts")).toBeVisible();
  await page.locator(".demo-google-accounts button").filter({ hasText: emails[role] }).click();
  const schoolChooser = page.getByRole("heading", { name: "Choose your school", exact: true });
  const overview = page.getByRole("heading", { name: "Overview", exact: true });
  await Promise.race([
    schoolChooser.waitFor({ state: "visible", timeout: 20_000 }),
    overview.waitFor({ state: "visible", timeout: 20_000 }),
  ]).catch(() => undefined);
  if (await schoolChooser.isVisible().catch(() => false)) {
    await page.getByRole("button", { name: new RegExp(schoolName, "i") }).click();
  }
  await expect(overview).toBeVisible({ timeout: 20_000 });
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