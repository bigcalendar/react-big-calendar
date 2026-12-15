import PropTypes from 'prop-types'
import React from 'react'

const DateHeader = ({ label, date, localizer, drilldownView, onDrillDown }) => {
  if (!drilldownView) {
    return <span>{label}</span>
  }

  return (
    <button
      type="button"
      className="rbc-button-link"
      aria-label={
        localizer && `${label}, ${localizer.format(date, 'dayHeaderFormat')}`
      }
      onClick={onDrillDown}
    >
      {label}
    </button>
  )
}

DateHeader.propTypes = {
  label: PropTypes.node,
  date: PropTypes.instanceOf(Date),
  localizer: PropTypes.object,
  drilldownView: PropTypes.string,
  onDrillDown: PropTypes.func,
  isOffRange: PropTypes.bool,
}

export default DateHeader
