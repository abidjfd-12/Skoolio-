import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const viewports = [
  { name: "mobile-360", width: 360, height: 740 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-820", width: 820, height: 1180 },
  { name: "desktop-1440", width: 1440, height: 900 },
];
const themes = ["light", "dark"] as const;

async function login(page: Page, role: string, expectedHeading = "Overview") {
  const emails: Record<string, string> = {
    "School Owner": "ayesha.khan@skoolio.demo",
    "Teacher": "fatima.bibi@skoolio.demo",
    "Student": "zainab.ali@skoolio.demo",
    "Parent": "bilal.hussain@skoolio.demo",
    "Accountant": "omar.shah@skoolio.demo",
    "Principal": "muhammad.hamza@skoolio.demo",
  };
  await page.goto("/");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.locator(".demo-google-accounts")).toBeVisible();
  const account = page.locator(".demo-google-accounts button").filter({ hasText: emails[role] });
  await account.click();
  const schoolChooser = page.getByRole("heading", { name: "Choose your school", exact: true });
  const destinationHeading = page.getByRole("heading", { name: expectedHeading, exact: true });
  await Promise.race([
    schoolChooser.waitFor({ state: "visible", timeout: 20_000 }),
    destinationHeading.waitFor({ state: "visible", timeout: 20_000 }),
  ]).catch(() => undefined);
  if (await schoolChooser.isVisible().catch(() => false)) {
    await page.getByRole("button", { name: /Elite Public School/ }).click();
  }
  await expect(destinationHeading).toBeVisible({ timeout: 20_000 });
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
  await expect(page.getByRole("heading", { name, exact: true }).first()).toBeVisible();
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
        if (screen === "Fees") await expect(page.getByRole("heading", { name: "Fee heads & structures" })).toBeVisible();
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
        expect(tabRect).not.toBeNull();
        const lastPrimary = page.locator(".demo-fees button").last();
        await lastPrimary.scrollIntoViewIfNeeded();
        const primaryRect = await lastPrimary.boundingBox();
        expect(primaryRect).not.toBeNull();
        expect((primaryRect?.y ?? 0) + (primaryRect?.height ?? 0)).toBeLessThanOrEqual((tabRect?.y ?? 0) + 1);
        const invoiceRows = page.locator(".demo-invoice-row");
        if (await invoiceRows.count()) {
          const lastInvoice = invoiceRows.last();
          const cardLayout = await lastInvoice.evaluate(node => getComputedStyle(node).flexDirection);
          expect(cardLayout).toBe("column");
          await lastInvoice.scrollIntoViewIfNeeded();
          const invoiceRect = await lastInvoice.boundingBox();
          expect(invoiceRect).not.toBeNull();
          expect((invoiceRect?.y ?? 0) + (invoiceRect?.height ?? 0)).toBeLessThanOrEqual((tabRect?.y ?? 0) + 1);
        }
        const targets = await tabs.locator("button").evaluateAll(nodes => nodes.map(node => {
          const r = node.getBoundingClientRect(); return { width: r.width, height: r.height };
        }));
        for (const target of targets) {
          expect(target.width).toBeGreaterThanOrEqual(44);
          expect(target.height).toBeGreaterThanOrEqual(44);
        }
        const undersizedButtons = await page.locator("button:visible").evaluateAll(nodes => nodes.map(node => {
          const r = node.getBoundingClientRect(); return { label: node.textContent?.trim() ?? "", width: r.width, height: r.height };
        }).filter(target => target.width < 44 || target.height < 44));
        expect(undersizedButtons, JSON.stringify(undersizedButtons)).toEqual([]);
      } else {
        await expect(page.locator(".demo-nav")).toBeVisible();
      }
      expect(consoleErrors, "browser console/page errors").toEqual([]);
    });
  }
}

for (const role of ["School Owner", "Teacher", "Student", "Parent", "Accountant"]) {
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
      await expect(page.getByRole("heading", { name: "Collect Fee", exact: true })).toBeVisible();
    }
    await expect(page.locator("body")).not.toContainText(/Unable to load demo data/i);
  });
}


test("late homework submission displays an alert icon and Late text, then teacher can review it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const title = "Automated late homework QA " + Date.now();
  await login(page, "Teacher");
  await openPage(page, "Homework");
  await page.getByLabel("Section").selectOption({ index: 0 });
  await page.getByLabel("Subject").selectOption({ index: 0 });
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
  await expect(page.locator(".demo-notice")).toContainText("Your submission has been saved");
  const lateChip = studentItem.locator(".status-chip").filter({ hasText: /^late$/i });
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


test("accountant invoice generation does not duplicate invoices when repeated", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await login(page, "Accountant");
  await openPage(page, "Fees");
  const period = new Date().toISOString().slice(0, 7);
  await page.getByLabel("Amount (PKR)", { exact: true }).fill("25000");
  await page.getByRole("button", { name: "Save fee structure" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Fee structure saved");
  await page.getByLabel("Period (YYYY-MM / once / exam:name)").fill(period);
  await page.getByLabel("Due date").fill(period + "-10");
  const invoices = page.locator(".demo-invoice-row");
  await page.getByRole("button", { name: "Generate invoices" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Invoice generation complete");
  const afterFirst = await invoices.count();
  await page.getByRole("button", { name: "Generate invoices" }).click();
  await expect(page.locator(".demo-notice")).toContainText("Invoice generation complete");
  expect(await invoices.count()).toBe(afterFirst);
});

for (const role of ["Student","Parent"]) {
 for (const viewport of viewports) {
  for (const theme of themes) {
   test(`Prompt 4 self-service portal: ${role} / ${viewport.name} / ${theme}`,async({page})=>{
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    await login(page,role);
    if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();
    await openPage(page,"My Portal");
    await expect(page.getByRole("heading",{name:role==="Parent"?"Muhammad Ibrahim":"Muhammad Ibrahim",exact:true})).toBeVisible();
    await expect(page.getByRole("heading",{name:"Published examination results"})).toBeVisible();
    await expect(page.getByRole("heading",{name:"Fee vouchers & payment status"})).toBeVisible();
    const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical").map(v=>v.id)).toEqual([]);
    const dims=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth}));
    expect(dims.scrollWidth).toBeLessThanOrEqual(dims.clientWidth+1);
   });
  }
 }
}

test("parent message, report action and admin flagged review work on mobile and desktop",async({page})=>{
 await page.setViewportSize({width:390,height:844});await login(page,"Parent");await openPage(page,"Messages");
 await expect(page.getByLabel("Linked child")).toBeVisible();await expect(page.getByLabel("Assigned teacher")).toBeVisible();
 const subject="QA parent message "+Date.now();
 await page.getByLabel("Linked child").selectOption({index:1});
 await page.getByLabel("Assigned teacher").selectOption({index:1});
 await page.getByLabel("Subject").fill(subject);await page.getByLabel("Message").fill("Please share the homework update.");
 await page.getByRole("button",{name:"Send message"}).click();
 await expect(page.locator(".demo-notice")).toContainText("Message sent");
 const thread=page.locator(".demo-message-thread").filter({hasText:subject});await expect(thread).toBeVisible();
 await page.getByLabel("Report reason").fill("Please review this parent-teacher conversation.");
 await page.getByRole("button",{name:"Report message"}).click();
 await expect(page.locator(".demo-notice")).toContainText("reported");
 await page.setViewportSize({width:1440,height:900});await expect(page.locator(".demo-nav").getByRole("button",{name:/Messages/i})).toBeVisible();
 await page.locator(".demo-signout").click();await login(page,"School Owner");await openPage(page,"Messages");
 await expect(page.getByRole("heading",{name:/Flagged thread review/i})).toBeVisible();
 await expect(page.getByText(subject,{exact:true}).first()).toBeVisible();
});
test("school admin sees flagged-message administration and messaging switch",async({page})=>{
 await page.setViewportSize({width:1440,height:900});await login(page,"School Administrator");await openPage(page,"Messages");
 await expect(page.getByLabel("Enable school messaging")).toBeVisible();await expect(page.getByRole("heading",{name:/Flagged thread review/i})).toBeVisible();
});

for (const viewport of viewports) {
 for (const theme of themes) {
  test(`Prompt 4 Batch 1 Library: ${viewport.name} / ${theme}`,async({page})=>{
   await page.setViewportSize({width:viewport.width,height:viewport.height});await login(page,"School Owner");
   if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();
   await openPage(page,"Library");await expect(page.getByRole("heading",{name:"Library catalogue"})).toBeVisible();
   await expect(page.getByRole("heading",{name:"Returns & fines"})).toBeVisible();
   const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical")).toEqual([]);
   const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));expect(size.sw).toBeLessThanOrEqual(size.cw+1);
  });
  test(`Prompt 4 Batch 1 Transport: ${viewport.name} / ${theme}`,async({page})=>{
   await page.setViewportSize({width:viewport.width,height:viewport.height});await login(page,"School Owner");
   if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();
   await openPage(page,"Transport");await expect(page.getByRole("heading",{name:"Vehicles"})).toBeVisible();await expect(page.getByRole("heading",{name:"Routes & stops"})).toBeVisible();
   const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical")).toEqual([]);
   const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));expect(size.sw).toBeLessThanOrEqual(size.cw+1);
  });
  test(`Prompt 4 Batch 1 Inventory: ${viewport.name} / ${theme}`,async({page})=>{
   await page.setViewportSize({width:viewport.width,height:viewport.height});await login(page,"School Owner");
   if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();
   await openPage(page,"Inventory & Assets");await expect(page.getByRole("heading",{name:"Immutable stock movement log"})).toBeVisible();await expect(page.getByRole("heading",{name:"Asset register"})).toBeVisible();
   const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical")).toEqual([]);
   const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));expect(size.sw).toBeLessThanOrEqual(size.cw+1);
  });
 }
}

async function platformLogin(page:Page){await page.goto("/");await page.getByRole("button",{name:"Continue with Google"}).click();await expect(page.locator(".demo-google-accounts")).toBeVisible();await page.locator(".demo-google-accounts button").filter({hasText:"abid.ali@skoolio.demo"}).click();await expect(page.getByRole("heading",{name:"Platform",exact:true})).toBeVisible({timeout:20000});}
for(const viewport of viewports){for(const theme of themes){
 test(`Prompt 4 Batch 2 Communication / ${viewport.name} / ${theme}`,async({page})=>{await page.setViewportSize({width:viewport.width,height:viewport.height});await login(page,"School Owner");if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();await openPage(page,"Communication");await expect(page.getByRole("heading",{name:"In-app announcements"})).toBeVisible();await expect(page.getByText("Not configured").first()).toBeVisible();const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical")).toEqual([]);});
 test(`Prompt 4 Batch 2 Reports / ${viewport.name} / ${theme}`,async({page})=>{await page.setViewportSize({width:viewport.width,height:viewport.height});await login(page,"School Owner");if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();await openPage(page,"Reports & Analytics");await expect(page.getByRole("heading",{name:"School analytics overview"})).toBeVisible();await expect(page.getByRole("button",{name:"Export CSV"})).toBeVisible();const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical")).toEqual([]);});
 test(`Prompt 4 Batch 2 Platform / ${viewport.name} / ${theme}`,async({page})=>{await page.setViewportSize({width:viewport.width,height:viewport.height});await platformLogin(page);if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();await expect(page.getByRole("heading",{name:"Platform schools & plans"})).toBeVisible();await expect(page.getByText("No active owner-approved grant")).toBeVisible();const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical")).toEqual([]);});
}}
test("owner must approve time-limited read-only platform support access",async({page})=>{await platformLogin(page);await page.getByLabel("Support purpose").fill("Investigate a demo issue reported by this school owner.");await page.getByLabel("Requested duration").selectOption("15");await page.getByRole("button",{name:"Request read-only access"}).click();await expect(page.locator(".demo-notice")).toContainText("request sent");await page.locator(".demo-signout").click();await login(page,"School Owner");await openPage(page,"Support Access");await expect(page.getByRole("button",{name:"Approve read-only"})).toBeVisible();await page.getByRole("button",{name:"Approve read-only"}).click();await expect(page.locator(".demo-notice")).toContainText("approved");});

for(const role of ["School Owner","Principal","Accountant","Teacher","Parent","Student"]){
 for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1440,height:900}])for(const theme of themes){
  test(`Prompt 4 full-role smoke + axe: ${role} / ${viewport.name} / ${theme}`,async({page})=>{
   await page.setViewportSize({width:viewport.width,height:viewport.height});await login(page,role);if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();
   await expect(page.getByRole("heading",{name:"Overview",exact:true})).toBeVisible();await expect(page.locator(".demo-banner")).toContainText("Demo mode");
   const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical").map(v=>v.id)).toEqual([]);
   const dims=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth}));expect(dims.scrollWidth).toBeLessThanOrEqual(dims.clientWidth+1);
  });
 }
}
for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1440,height:900}])for(const theme of themes){
 test(`Prompt 4 full-role smoke + axe: Platform Super Admin / ${viewport.name} / ${theme}`,async({page})=>{
  await page.setViewportSize({width:viewport.width,height:viewport.height});await platformLogin(page);if(theme==="dark")await page.getByRole("button",{name:"Toggle theme"}).click();
  await expect(page.getByRole("heading",{name:"Platform schools & plans"})).toBeVisible();await expect(page.getByText("No active owner-approved grant")).toBeVisible();
  const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(axe.violations.filter(v=>v.impact==="serious"||v.impact==="critical").map(v=>v.id)).toEqual([]);
 });
}
test("plan gating removes disabled module navigation and suspension shows only status",async({page})=>{
 await page.setViewportSize({width:1440,height:900});await platformLogin(page);
 await page.getByLabel("Plan for Elite Public School, Quetta").selectOption("starter");
 await page.locator(".demo-signout").click();await login(page,"School Owner");
 await expect(page.locator(".demo-nav").getByRole("button",{name:"Library"})).toHaveCount(0);
 await expect(page.locator(".demo-nav").getByRole("button",{name:"Fees"})).toBeVisible();
 await page.locator(".demo-signout").click();await platformLogin(page);
 await page.locator(".demo-list-row").filter({hasText:"Elite Public School, Quetta"}).getByRole("button",{name:"Suspend"}).click();
 await page.locator(".demo-signout").click();await login(page,"School Owner","School workspace suspended");
 await expect(page.getByRole("heading",{name:"School workspace suspended"})).toBeVisible();
 await expect(page.locator(".demo-nav")).toHaveCount(0);
});


test("Google-style chooser hides roles and school names until account selection", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.locator(".demo-google-accounts button")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.locator(".demo-google-accounts button")).toHaveCount(8);
  const displayedEmails = await page.locator(".demo-google-accounts button small").allTextContents();
  expect(displayedEmails.sort()).toEqual([
    "abid.ali@skoolio.demo", "ayesha.khan@skoolio.demo", "bilal.hussain@skoolio.demo",
    "fatima.bibi@skoolio.demo", "muhammad.hamza@skoolio.demo", "new.school@skoolio.demo",
    "omar.shah@skoolio.demo", "zainab.ali@skoolio.demo",
  ]);
  await expect(page.locator(".demo-google-accounts")).not.toContainText(/School Owner|Principal|Accountant|Teacher|Parent|Student|Super Admin|Elite Public School|Al-Noor Academy/i);
  await page.locator(".demo-google-accounts button").filter({ hasText: "new.school@skoolio.demo" }).click();
  await expect(page.getByRole("heading", { name: "No school is linked to this email" })).toBeVisible();
  await page.getByRole("button", { name: "Register your school" }).click();
  await page.getByLabel("School name").fill("QA Demo School");
  await page.getByLabel("School URL slug").fill("qa-demo-school");
  await page.getByRole("button", { name: "Submit registration request" }).click();
  await expect(page.getByRole("heading", { name: "Request submitted" })).toBeVisible();
  const requests = await page.evaluate(() => JSON.parse(localStorage.getItem("skoolio-demo-registration-requests") ?? "[]"));
  expect(requests).toHaveLength(1);
  expect(requests[0].status).toBe("pending");
});

test("platform owner account opens platform preview without school selection", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await page.locator(".demo-google-accounts button").filter({ hasText: "abid.ali@skoolio.demo" }).click();
  await expect(page.getByRole("heading", { name: "Platform" })).toBeVisible({ timeout: 20_000 });
});

test("a single active school membership opens directly without a school chooser", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await page.locator(".demo-google-accounts button").filter({ hasText: "muhammad.hamza@skoolio.demo" }).click();
  await expect(page.getByRole("heading", { name: "Overview", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Choose your school", exact: true })).toHaveCount(0);
});

test("multiple memberships list only linked schools and switching changes the active school", async ({ page }) => {
  await login(page, "School Owner");
  const schoolPicker = page.getByLabel("Switch school");
  await expect(schoolPicker.locator("option")).toHaveCount(2);
  await expect(schoolPicker.locator('option[value="school-elite"]')).toContainText("Elite Public School, Quetta");
  await expect(schoolPicker.locator('option[value="school-noor"]')).toContainText("Al-Noor Academy, Dera Allah Yar");
  await schoolPicker.selectOption("school-noor");
  await expect(page.locator(".demo-topbar")).toContainText("Al-Noor Academy, Dera Allah Yar");
  await schoolPicker.selectOption("school-elite");
  await expect(page.locator(".demo-topbar")).toContainText("Elite Public School, Quetta");
});

