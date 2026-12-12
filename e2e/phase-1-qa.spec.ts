import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const viewports = [
  { name: "mobile-360", width: 360, height: 740 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-820", width: 820, height: 1180 },
  { name: "desktop-1440", width: 1440, height: 900 },
];
const themes = ["light", "dark"] as const;

async function login(page: Page, role: string) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Welcome to your/i })).toBeVisible();
  const school = page.locator(".demo-school-card").filter({ hasText: "Elite Public School" }).first();
  await school.getByRole("button", { name: new RegExp(role, "i") }).click();
  await expect(page.getByRole("heading", { name: "Overview", exact: true })).toBeVisible({ timeout: 20_000 });
}

async function openPage(page: Page, name: string) {
  const desktopNav = page.locator(".demo-nav");
  const mobileTabs = page.locator(".demo-mobile-tabs");
  if (await mobileTabs.isVisible()) {
    const direct = mobileTabs.getByRole("button", { name: new RegExp(name.split(" ")[0], "i") });
    if (await direct.count()) await direct.click();
    else {
      await mobileTabs.getByRole("button", { name: /More/i }).click();
      await page.locator(".demo-more-sheet").getByRole("button", { name: new RegExp(name, "i") }).click();
    }
  } else {
    await desktopNav.getByRole("button", { name: new RegExp(name, "i") }).click();
  }
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
}

for (const viewport of viewports) {
  for (const theme of themes) {
    test(`Phase 1 responsive + axe: ${viewport.name} / ${theme}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      const consoleErrors: string[] = [];
      page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
      page.on("pageerror", error => consoleErrors.push(error.message));
      await login(page, "School Owner");
      if (theme === "dark") await page.getByRole("button", { name: "Toggle theme" }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme).catch(async () => {
        await expect(page.locator("body")).toHaveClass(/dark/);
      });

      for (const screen of ["Timetable", "Homework", "Fees"]) {
        await openPage(page, screen);
        await expect(page.locator(".demo-banner")).toContainText("Demo mode");
        if (screen === "Timetable") {
          await expect(page.getByRole("heading", { name: "Weekly timetable" })).toBeVisible();
          await expect(page.locator("#timetable-slot-editor")).toBeVisible();
          if (viewport.width <= 760) await expect(page.locator(".demo-day-agenda").first()).toBeVisible();
        }
        if (screen === "Homework") await expect(page.getByRole("heading", { name: "Assignment history" })).toBeVisible();
        if (screen === "Fees") await expect(page.getByRole("heading", { name: "Fee structures" })).toBeVisible();
        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const serious = axe.violations.filter(v => v.impact === "serious" || v.impact === "critical");
        expect(serious, JSON.stringify(serious.map(v => ({ id: v.id, help: v.help, nodes: v.nodes.length })), null, 2)).toEqual([]);
        await page.screenshot({ path: testInfo.outputPath(`${screen.toLowerCase()}-${theme}.png`), fullPage: true });
      }

      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(dimensions.scrollWidth, "page must not overflow horizontally").toBeLessThanOrEqual(dimensions.clientWidth + 1);
      if (viewport.width <= 760) {
        await expect(page.locator(".demo-sidebar")).toBeVisible();
        await expect(page.locator(".demo-nav")).toBeHidden();
        const tabs = page.locator(".demo-mobile-tabs");
        await expect(tabs).toBeVisible();
        await expect(tabs.locator("button")).toHaveCount(5);
        const tabRect = await tabs.boundingBox();
        const lastRow = page.locator(".demo-content").last();
        const lastRect = await lastRow.boundingBox();
        expect(tabRect).not.toBeNull();
        expect(lastRect).not.toBeNull();
        expect((lastRect?.y ?? 0) + (lastRect?.height ?? 0)).toBeGreaterThan((tabRect?.y ?? 0));
        const targets = await tabs.locator("button").evaluateAll(nodes => nodes.map(node => {
          const r = node.getBoundingClientRect(); return { width: r.width, height: r.height };
        }));
        for (const target of targets) {
          expect(target.width).toBeGreaterThanOrEqual(44);
          expect(target.height).toBeGreaterThanOrEqual(44);
        }
      } else {
        await expect(page.locator(".demo-nav")).toBeVisible();
      }
      expect(consoleErrors, "browser console/page errors").toEqual([]);
    });
  }
}

for (const role of ["School Administrator", "Teacher", "Student", "Parent", "Accountant"]) {
  test(`demo login and scoped workspace: ${role}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, role);
    await expect(page.locator(".demo-banner")).toContainText("Demo mode");
    if (role === "Teacher") {
      await openPage(page, "Timetable");
      await expect(page.getByText(/Your assigned teaching timetable/i)).toBeVisible();
      await openPage(page, "Homework");
    }
    if (role === "Student") {
      await openPage(page, "Homework");
      await expect(page.getByRole("heading", { name: "My assignments" })).toBeVisible();
      await openPage(page, "Fees");
      await expect(page.getByRole("heading", { name: /Student profile · Fees tab/i })).toBeVisible();
    }
    if (role === "Parent") {
      await openPage(page, "Fees");
      await expect(page.getByRole("heading", { name: /Linked children's invoices/i })).toBeVisible();
    }
    if (role === "Accountant") {
      await openPage(page, "Collect Fee");
      await expect(page.getByRole("heading", { name: /Collect fee/i })).toBeVisible();
    }
    await expect(page.locator("body")).not.toContainText(/Unable to load demo data/i);
  });
}


test("late homework submission displays an alert icon and Late text, then teacher can review it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const title = "Automated late homework QA " + Date.now();
  await login(page, "Teacher");
  await openPage(page, "Homework");
  await page.getByLabel("Assignment title").fill(title);
  await page.getByLabel("Instructions").fill("Complete this automated QA assignment.");
  await page.getByLabel("Due date & time").fill("2020-01-01T09:00");
  await page.getByRole("button", { name: "Save draft" }).click();
  const teacherItem = page.locator(".demo-homework-item").filter({ hasText: title });
  await expect(teacherItem).toBeVisible();
  await teacherItem.getByRole("button", { name: "Publish" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Assignment published");

  await page.locator(".demo-signout").click();
  await login(page, "Student");
  await openPage(page, "Homework");
  const studentItem = page.locator(".demo-homework-item").filter({ hasText: title });
  await expect(studentItem).toBeVisible();
  await studentItem.getByPlaceholder("Write your answer…").fill("My automated late submission.");
  await studentItem.getByRole("button", { name: "Submit / resubmit" }).click();
  const lateChip = studentItem.locator(".status-late");
  await expect(lateChip).toContainText("late");
  await expect(lateChip.locator("svg")).toBeVisible();

  await page.locator(".demo-signout").click();
  await login(page, "Teacher");
  await openPage(page, "Homework");
  const reviewItem = page.locator(".demo-homework-item").filter({ hasText: title });
  const review = reviewItem.locator(".demo-review-row");
  await expect(review).toContainText("late");
  await review.getByLabel("Marks").fill("8");
  await review.getByLabel("Feedback").fill("Automated QA review");
  await review.getByRole("button", { name: "Grade" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Submission graded");
});
