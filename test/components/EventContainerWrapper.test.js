import React from 'react'
import { render } from '@testing-library/react'
import EventContainerWrapper from '../../src/addons/dragAndDrop/EventContainerWrapper'
import { DnDContext } from '../../src/addons/dragAndDrop/DnDContext'
import { getSlotMetrics } from '../../src/utils/TimeSlots'
import { localizer, accessors, getters, components } from './fixtures'

const day = new Date(2023, 0, 15)

const allDayEvent = {
  id: 1,
  title: 'All day',
  start: new Date(2023, 0, 15),
  end: new Date(2023, 0, 17),
  allDay: true,
}

// A column box that, like a scrolled time column, starts above the point.
// jsdom reports a 0x0 box at the origin for the column node, and
// pointInColumn accepts x up to `right + 10`, so this point is "in" it.
const bounds = { top: 0, bottom: 500, left: 0, right: 100 }
const point = { x: 5, y: 10 }

function renderWrapper(dragAndDropAction, onEnd = jest.fn()) {
  const ref = React.createRef()
  const slotMetrics = getSlotMetrics({
    min: localizer.startOf(day, 'day'),
    max: localizer.endOf(day, 'day'),
    step: 30,
    timeslots: 2,
    localizer,
  })

  render(
    <DnDContext.Provider value={{ draggable: { dragAndDropAction, onEnd } }}>
      <EventContainerWrapper
        ref={ref}
        accessors={accessors}
        components={components}
        getters={getters}
        localizer={localizer}
        slotMetrics={slotMetrics}
      >
        <div>
          <div />
        </div>
      </EventContainerWrapper>
    </DnDContext.Provider>
  )

  return { instance: ref.current, onEnd }
}

describe('EventContainerWrapper — horizontal resize of an all-day event', () => {
  test.each(['LEFT', 'RIGHT'])(
    'beforeSelect does not claim a %s resize',
    (direction) => {
      const { instance } = renderWrapper({
        action: 'resize',
        direction,
        event: allDayEvent,
      })
      expect(instance._selector.emit('beforeSelect', point)).toBe(false)
    }
  )

  test('beforeSelect still claims a vertical resize', () => {
    const { instance } = renderWrapper({
      action: 'resize',
      direction: 'DOWN',
      event: allDayEvent,
    })
    expect(instance._selector.emit('beforeSelect', point)).not.toBe(false)
  })

  test.each(['LEFT', 'RIGHT'])(
    'handleResize does not throw for a %s resize',
    (direction) => {
      const { instance } = renderWrapper({
        action: 'resize',
        direction,
        event: allDayEvent,
      })
      expect(() => instance.handleResize(point, bounds)).not.toThrow()
      expect(instance.state.event).toBeFalsy()
    }
  )

  test('handleInteractionEnd without a preview ends the interaction', () => {
    const { instance, onEnd } = renderWrapper({
      action: 'resize',
      direction: 'LEFT',
      event: allDayEvent,
    })
    expect(() => instance.handleInteractionEnd()).not.toThrow()
    expect(onEnd).toHaveBeenCalledWith(null)
  })
})
