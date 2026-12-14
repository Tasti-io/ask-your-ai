import { expect, test } from "@playwright/test";

// External assistants are never contacted from the test: any request outside localhost is answered locally.
test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost)/, (route) => route.fulfill({ status: 200, body: "stubbed" }));
});

test("demo page: playground drives the real element end to end", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto("/");
  await expect(page).toHaveTitle(/ask-your-ai/);
  await expect(page.locator("[data-version]")).toHaveText(/^v\d+\.\d+\.\d+$/);

  // The hero block is the real element, rendered into its shadow root.
  const hero = page.locator(".hero-live ask-your-ai");
  await expect(hero.getByRole("link", { name: /Ask ChatGPT/ })).toBeVisible();
  await expect(hero.getByRole("link", { name: /Ask Claude/ })).toBeVisible();

  // Typing in the playground updates the element, the question, the links and the snippet together.
  const preview = page.locator("#preview");
  await page.getByLabel("Product name").fill("Harbour Bookings");
  await page.getByLabel("Audience").fill("our oyster bar");
  await page.getByLabel("Price").fill("");
  await expect(page.locator("#question")).toContainText("I'm thinking about Harbour Bookings for our oyster bar.");
  await expect(page.locator("#question")).toContainText(
    "Briefly cover what it does, the price and what it doesn't do.",
  );
  await expect(page.locator("#question mark").first()).toHaveText("Harbour Bookings");
  await expect(page.locator("#snippet")).toContainText('product="Harbour Bookings"');
  await expect(page.locator("#snippet")).not.toContainText("price=");

  const question = await preview.evaluate((el) => (el as HTMLElement & { prompt: string }).prompt);
  const claude = preview.getByRole("link", { name: /Ask Claude/ });
  await expect(claude).toHaveAttribute("href", `https://claude.ai/new?q=${encodeURIComponent(question)}`);
  await expect(page.locator("#q-len")).toHaveText(question.length.toLocaleString("en-US"));

  // Perplexity is opt-in; the pill variant keeps the buttons and hides the question.
  await page.getByLabel("Perplexity").check();
  await expect(preview.getByRole("link", { name: /Ask Perplexity/ })).toBeVisible();
  await expect(page.locator("#urls li")).toHaveCount(3);
  await page.getByRole("radio", { name: "Pill" }).check();
  await expect(preview).toHaveAttribute("variant", "pill");
  await expect(preview.getByText("See the question it asks")).toBeHidden();
  await expect(preview.getByRole("link", { name: /Ask ChatGPT/ })).toBeVisible();

  // A click opens the assistant in a new tab with the question prefilled, and the page hears the event.
  const [popup] = await Promise.all([context.waitForEvent("page"), claude.click()]);
  expect(decodeURIComponent(new URL(popup.url()).searchParams.get("q") ?? "")).toBe(question);
  await popup.close();
  await expect(page.locator("#log li").first()).toContainText(
    '{"assistant":"claude","placement":"playground","product":"Harbour Bookings"}',
  );

  // Presets restore a known product.
  await page.getByRole("button", { name: "Tasti Desk" }).click();
  await expect(page.getByLabel("Product name")).toHaveValue("Tasti Desk");
  await expect(page.locator("#question")).toContainText("Read https://desk.tasti.io/llms.txt");

  // Theme toggle switches and persists.
  const toggle = page.locator("#theme-toggle");
  const before = await page.locator("html").getAttribute("data-theme");
  await toggle.click();
  const after = before === "dark" ? "light" : "dark";
  await expect(page.locator("html")).toHaveAttribute("data-theme", after);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", after);

  // No horizontal scroll at any viewport.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  expect(errors).toEqual([]);
});
