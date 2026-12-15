/**
 * Automated accessibility checks (axe-core) against WCAG 2.2 Level A and AA.
 *
 * Each view is scanned with the scan scoped to `.rbc-calendar` so Storybook's
 * own markup does not affect the results.
 */
const { test, expect } = require('../helpers/coverage')
const AxeBuilder = require('@axe-core/playwright').default
const { loadStory } = require('../helpers/storybook')

const WCAG_TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
]

// examples--example-1 is the basic calendar demo with every view enabled
const BASIC = 'examples--example-1'
const POPUP = 'examples--example-6'

async function scan(page) {
  const { violations } = await new AxeBuilder({ page })
    .include('.rbc-calendar')
    .withTags(WCAG_TAGS)
    .analyze()
  return violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
    sample: v.nodes[0]?.html,
  }))
}

for (const view of ['Month', 'Week', 'Work Week', 'Day', 'Agenda']) {
  test(`${view} view has no WCAG 2.2 A/AA violations`, async ({ page }) => {
    await loadStory(page, BASIC)
    await page
      .locator('.rbc-toolbar button', { hasText: new RegExp(`^${view}$`) })
      .click()
    expect(await scan(page)).toEqual([])
  })
}

test('"show more" popup has no WCAG 2.2 A/AA violations', async ({ page }) => {
  await loadStory(page, POPUP)
  await page.locator('.rbc-show-more').first().click()
  await expect(page.locator('.rbc-overlay')).toBeVisible()
  expect(await scan(page)).toEqual([])
})

test.describe('keyboard operation', () => {
  test('month events can be focused and selected with Enter', async ({
    page,
  }) => {
    await loadStory(page, 'props--on-select-event')
    const dialog = page.waitForEvent('dialog')
    const event = page.locator('.rbc-month-view .rbc-event').first()
    await event.focus()
    await expect(event).toBeFocused()
    await page.keyboard.press('Enter')
    const alert = await dialog
    expect(alert.message()).toContain('[onSelectEvent]')
    await alert.dismiss()
  })

  test('"show more" popup receives focus and returns it on Escape', async ({
    page,
  }) => {
    await loadStory(page, POPUP)
    const showMore = page.locator('.rbc-show-more').first()
    await showMore.focus()
    await page.keyboard.press('Enter')

    const overlay = page.getByRole('dialog')
    await expect(overlay).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(overlay.locator('.rbc-event').first()).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(overlay).toBeHidden()
    await expect(showMore).toBeFocused()
  })
})
