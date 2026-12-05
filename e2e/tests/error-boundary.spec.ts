import { expect, test, type Page } from "@playwright/test";
import { open, server } from "./fixture";

// Sessions saved by older releases can hold null where a tool view has a list
// (a web search with no results was saved as "results": null). They must
// render, and any other render error must stay inside its tab or page with a
// way back, instead of blanking the window.

const shell = (page: Page) => page.getByRole("button", { name: "Lock vault" });

function pageErrors(page: Page): Error[] {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  return errors;
}

async function newSession(page: Page): Promise<string> {
  const s = await page.evaluate(async () => {
    const res = await fetch("/api/workspaces/acme/sessions", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}" });
    return (await res.json()) as { id: string };
  });
  return s.id;
}

// serves the session as if its saved events held one web_search call with view
async function withSavedView(page: Page, sid: string, view: unknown) {
  await page.route(new RegExp(`/api/workspaces/acme/sessions/${sid}$`), async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const res = await route.fetch();
    const body = await res.json();
    const ts = new Date().toISOString();
    const events = [
      ...(body.events ?? []),
      { id: "e900001", ts, type: "tool_call", callId: "c1", tool: "web_search", input: { query: "nothing matches this" }, risk: "read", target: "internet", environment: "internet" },
      { id: "e900002", ts, type: "tool_result", callId: "c1", output: "No results for: nothing matches this", isError: false, durationMs: 12, view },
    ];
    await route.fulfill({ response: res, json: { ...body, events } });
  });
}

// opens the workspace with the overview active and the session in a hidden tab
async function withBackgroundTab(page: Page, sid: string) {
  await page.evaluate((sid) => {
    localStorage.setItem(
      "opsdeck.tabs.acme",
      JSON.stringify({
        tabs: [
          { id: "home", path: "overview" },
          { id: "bg", path: `agent/${sid}` },
        ],
        active: "home",
      }),
    );
  }, sid);
}

const nullSearch = { kind: "search", query: "nothing matches this", backend: "duckduckgo", results: null };
// a payload no view expects: an object where the page title should be text
const malformed = { kind: "page", url: "https://example.com", final: "https://example.com", title: { unexpected: true }, status: 200, total: 1, offset: 0, shown: 1 };

test("a saved search with results: null opens cleanly", async ({ page }) => {
  const errors = pageErrors(page);
  await open(page);
  const sid = await newSession(page);
  await withSavedView(page, sid, nullSearch);
  await page.goto(server.base + `/w/acme/agent/${sid}`);
  await expect(shell(page)).toBeVisible();
  await expect(page.getByText("0 results")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a hidden tab with results: null does not break the window", async ({ page }) => {
  const errors = pageErrors(page);
  await open(page);
  const sid = await newSession(page);
  await withSavedView(page, sid, nullSearch);
  await withBackgroundTab(page, sid);
  await page.goto(server.base + "/w/acme/overview");
  await expect(shell(page)).toBeVisible();
  // the hidden tab rendered its session (it is in the page, just not shown)
  await expect(page.getByText("0 results")).toHaveCount(1);
  await expect(page.getByText("0 results")).toBeHidden();
  await expect(page.getByText(/ran into a problem/)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a render error stays in its tab, which can be closed", async ({ page }) => {
  const errors = pageErrors(page);
  await open(page);
  const sid = await newSession(page);
  await withSavedView(page, sid, malformed);
  await withBackgroundTab(page, sid);

  // the broken tab is in the background: the active one works
  await page.goto(server.base + "/w/acme/overview");
  await expect(shell(page)).toBeVisible();
  await expect(page.getByText("This tab ran into a problem")).toHaveCount(1);
  await expect(page.getByRole("alert")).toHaveCount(0);

  // brought to the front, it shows the error with a way out
  await page.goto(server.base + `/w/acme/agent/${sid}`);
  const alert = page.getByRole("alert");
  await expect(alert).toBeVisible();
  await expect(alert.getByText("This tab ran into a problem")).toBeVisible();
  await expect(shell(page)).toBeVisible();
  await alert.getByRole("button", { name: "Close tab" }).click();
  await expect(page).toHaveURL(/\/w\/acme\/overview$/);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByText("This tab ran into a problem")).toHaveCount(0);
  const saved = await page.evaluate(() => localStorage.getItem("opsdeck.tabs.acme") ?? "");
  expect(saved).not.toContain(sid);
  expect(errors).toEqual([]);
});

test("a broken tab goes back to the overview", async ({ page }) => {
  const errors = pageErrors(page);
  await open(page);
  const sid = await newSession(page);
  await withSavedView(page, sid, malformed);
  await withBackgroundTab(page, sid);
  await page.goto(server.base + `/w/acme/agent/${sid}`);
  const alert = page.getByRole("alert");
  await expect(alert.getByText("This tab ran into a problem")).toBeVisible();
  await alert.getByRole("button", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/w\/acme\/overview$/);
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a broken page keeps the shell and goes back home", async ({ page }) => {
  const errors = pageErrors(page);
  await open(page);
  await page.route(/\/api\/git\/connections$/, (route) => route.fulfill({ json: [null] }));
  await page.goto(server.base + "/connectors");
  const alert = page.getByRole("alert");
  await expect(alert.getByText("This page ran into a problem")).toBeVisible();
  await expect(shell(page)).toBeVisible();
  await alert.getByRole("button", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/w\/[^/]+\/overview$/);
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("an error outside every page shows the app fallback and recovers", async ({ page }) => {
  const errors = pageErrors(page);
  await open(page);
  await page.route(/\/api\/workspaces$/, (route) => (route.request().method() === "GET" ? route.fulfill({ json: [null] }) : route.continue()));
  await page.goto(server.base + "/w/acme/overview");
  const alert = page.getByRole("alert");
  await expect(alert.getByText("opsdeck ran into a problem")).toBeVisible();
  await expect(alert.getByRole("button", { name: "Reload" })).toBeVisible();
  await page.unroute(/\/api\/workspaces$/);
  await alert.getByRole("button", { name: "Back to home" }).click();
  await expect(shell(page)).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(errors).toEqual([]);
});
