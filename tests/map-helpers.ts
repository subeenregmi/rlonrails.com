import { expect, type Page } from "@playwright/test";

const MOVING = /moving/;

export const expectTestMapSettled = (page: Page) => expect(page.locator(".map-svg")).not.toHaveClass(MOVING);

/** Open the map with these stations read, and wait until the intro has ended. */
export async function openTestMap(page: Page, readIds: string[] = []) {
  await page.addInitScript((ids) => {
    const read = { status: "read", readAt: "2026-09-01", updatedAt: null, skills: [], deliverables: [] };
    const stations = Object.fromEntries(ids.map((id) => [id, read]));
    localStorage.setItem("rl-underground.progress", JSON.stringify({ stations, resources: {}, tracks: [] }));
  }, readIds);
  await page.goto("/");

  await expect(page.locator(".station.read")).toHaveCount(readIds.length);
  await expect(page.locator(".intro, .intro-lite")).toHaveCount(0);
  await expectTestMapSettled(page);
}

export const testStationCentre = (page: Page, id: string) =>
  page.locator(`.station[data-id="${id}"] .hit`).evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
