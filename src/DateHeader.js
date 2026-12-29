import PropTypes from 'prop-types'
import React from 'react'

const DateHeader = ({ label, ariaLabel, drilldownView, onDrillDown }) => {
  if (!drilldownView) {
    // Plain spans don't support naming via aria-label. Give the cell real
    // text for assistive technology without announcing the day twice.
    if (!ariaLabel) return <span>{label}</span>
    return (
      <>
        <span aria-hidden="true">{label}</span>
        <span className="rbc-date-cell-label">{ariaLabel}</span>
      </>
    )
  }

  return (
    <button
      type="button"
      className="rbc-button-link"
      aria-label={ariaLabel}
      onClick={onDrillDown}
    >
      {label}
    </button>
  )
}

DateHeader.propTypes = {
  label: PropTypes.node,
  ariaLabel: PropTypes.string,
  date: PropTypes.instanceOf(Date),
  drilldownView: PropTypes.string,
  onDrillDown: PropTypes.func,
  isOffRange: PropTypes.bool,
}

export default DateHeader
