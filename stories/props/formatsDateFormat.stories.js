import React, { useMemo } from 'react'
import moment from 'moment'
import { Calendar, momentLocalizer } from '../../src'
import demoEvents from '../resources/events'

const mLocalizer = momentLocalizer(moment)

export default {
  title: 'props',
  component: Calendar
}

export function FormatsDateFormat() {
  const { defaultDate, formats } = useMemo(
    () => ({
      defaultDate: new Date(2015, 3, 1),
      formats: {
        dateFormat: (date, culture, localizer) =>
          localizer.format(date, 'D', culture),
        dateAriaFormat: (date, culture, localizer) =>
          localizer.format(date, 'dddd, LL', culture),
      },
    }),
    []
  )

  return (
    <div className="height600">
      <Calendar
        defaultDate={defaultDate}
        events={demoEvents}
        formats={formats}
        localizer={mLocalizer}
      />
    </div>
  )
}
FormatsDateFormat.storyName = 'formats.dateFormat'
