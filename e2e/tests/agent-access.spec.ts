import { expect, test } from "@playwright/test";
import { open } from "./fixture";

test("connect an outside agent: the key is shown once and can be revoked", async ({ page }) => {
  await open(page, "/settings?tab=mcp");
  await page.getByRole("button", { name: "Connect an agent" }).click();
  const dialog = page.getByRole("dialog");
  // by hand: opsdeck shows the key and the setup instead of writing a config
  await dialog.getByRole("button", { name: /Other \/ by hand/ }).click();
  await dialog.getByRole("textbox", { name: /^Label/ }).fill("Claude Code in CI");
  await dialog.getByRole("button", { name: "Make the key" }).click();

  const setup = page.getByRole("dialog", { name: /Set up Claude Code in CI/ });
  await expect(setup.getByText(/this is the only time it is shown/)).toBeVisible();
  await expect(setup.getByText(/^odk_/).first()).toBeVisible();
  await expect(setup.getByText(/Header: Authorization: Bearer odk_/)).toBeVisible();
  await setup.getByRole("button", { name: "Done" }).click();

  await expect(page.getByText("Claude Code in CI")).toBeVisible();
  await expect(page.getByText("not used yet")).toBeVisible();
  await page.getByRole("button", { name: "Revoke" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Revoke" }).click();
  // the list is empty again (the "Key revoked" toast still names the key)
  await expect(page.getByText("No agents connected yet.")).toBeVisible();
  await expect(page.getByText("not used yet")).toBeHidden();
});
