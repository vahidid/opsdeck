import { expect, test } from "@playwright/test";
import { open } from "./fixture";

test("app settings: sections, the filter and the add-provider dialog", async ({ page }) => {
  await open(page, "/settings");
  const nav = page.getByRole("navigation", { name: "Settings sections" });
  await nav.getByRole("button", { name: /^Security/ }).click();
  await expect(page).toHaveURL(/tab=security/);
  await expect(page.getByText("Auto-lock after (minutes)")).toBeVisible();

  // the filter finds a section by the name of a setting in it
  const find = page.getByLabel("Find a setting");
  await find.fill("sudo");
  await expect(nav.getByRole("button", { name: /^VPN/ })).toBeVisible();
  await expect(nav.getByRole("button", { name: /^Models/ })).toBeHidden();
  await find.press("Enter");
  await expect(page).toHaveURL(/tab=vpn/);
  await expect(page.getByText("Run system-mode VPNs with")).toBeVisible();

  // a provider added in the dialog opens, says what it lacks, and marks its section unsaved
  await find.fill("");
  await nav.getByRole("button", { name: /^Models/ }).click();
  await page.getByRole("button", { name: "Add provider" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: /Other OpenAI-compatible/ }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  const row = page.getByRole("button", { name: /Other OpenAI-compatible/ });
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(row).toContainText("No base URL");
  await expect(nav.getByRole("button", { name: /^Models/ }).getByTitle("Unsaved changes")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
  // nothing is saved: the other tests see the settings as they were
});

test("workspace settings open a section from the address", async ({ page }) => {
  await open(page, "/w/acme/settings?tab=permissions");
  await expect(page.getByRole("button", { name: "Add rule" })).toBeVisible();
  await page.getByRole("navigation", { name: "Settings sections" }).getByRole("button", { name: /^MCP servers/ }).click();
  await expect(page).toHaveURL(/tab=mcp/);
  await expect(page.getByRole("button", { name: "Add server" })).toBeVisible();
});
