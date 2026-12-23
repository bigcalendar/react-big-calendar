const { test, expect } = require('../helpers/coverage')
const { loadStory } = require('../helpers/storybook')

const STORY = 'additional-examples-timeslots--selectable-step-15-x-4-slot'

for (const direction of ['down', 'up']) {
  test(`drag ${direction} across a slot boundary preserves the initial slot`, async ({
    page,
  }) => {
    await loadStory(page, STORY)
    await expect(page.locator('.rbc-day-slot').first()).toBeVisible()

    // Find a visible, empty boundary using the same column geometry as
    // closestSlotFromPoint. Avoid fixed coordinates or demo event dates.
    const drag = await page.locator('.rbc-day-slot').evaluateAll(
      (columns, direction) => {
        for (const column of columns) {
          const rect = column.getBoundingClientRect()
          const clip = column
            .closest('.rbc-time-content')
            .getBoundingClientRect()
          const count = column.querySelectorAll('.rbc-time-slot').length
          const height = column.offsetHeight / count
          if (height < 7) continue
          const x = Math.round(rect.left + rect.width / 2)

          for (let i = 1; i < count; i++) {
            const boundary = rect.top + i * height
            const y = Math.round(boundary) + (direction === 'down' ? -2 : 2)

            // A single mousemove crosses the 5px click tolerance and
            // the slot boundary before React commits its state update.
            const endY = y + (direction === 'down' ? 6 : -6)
            const empty = (pointY) => {
              if (
                pointY < Math.max(0, clip.top) + 2 ||
                pointY > Math.min(innerHeight, clip.bottom) - 2
              )
                return false
              const target = document.elementFromPoint(x, pointY)
              return (
                target &&
                column.contains(target) &&
                !target.closest('.rbc-event')
              )
            }

            if (!empty(y) || !empty(endY)) continue

            const startIndex = Math.floor((y - rect.top) / height)
            const endIndex = Math.floor((endY - rect.top) / height)
            if (Math.abs(startIndex - endIndex) !== 1) continue

            return {
              x,
              y,
              endY,
              top: (Math.min(startIndex, endIndex) / count) * 100,
              height: (2 / count) * 100,
            }
          }
        }
        return null
      },
      direction
    )

    expect(drag, 'a visible empty slot boundary').not.toBeNull()
    await page.mouse.move(drag.x, drag.y)
    await page.mouse.down()
    try {
      await page.mouse.move(drag.x, drag.endY, { steps: 1 })
      const selection = page.locator('.rbc-slot-selection')
      await expect(selection).toBeVisible()
      await expect
        .poll(() => selection.evaluate((el) => parseFloat(el.style.top)))
        .toBeCloseTo(drag.top, 3)
      await expect
        .poll(() => selection.evaluate((el) => parseFloat(el.style.height)))
        .toBeCloseTo(drag.height, 3)
    } finally {
      await page.mouse.up()
    }
    await expect(page.locator('.rbc-slot-selection')).toHaveCount(0)
  })
}
