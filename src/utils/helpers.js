var idCount = 0

function uniqueId(prefix) {
  return '' + ((prefix == null ? '' : prefix) + ++idCount)
}

export function notify(handler, args) {
  handler && handler.apply(null, [].concat(args))
}

export function instanceId(component, suffix = '') {
  component.__id || (component.__id = uniqueId('rw_'))
  return (component.props.id || component.__id) + suffix
}

export function isFirstFocusedRender(component) {
  return (
    component._firstFocus ||
    (component.state.focused && (component._firstFocus = true))
  )
}

/**
 * Elements with role="button" must respond to Enter and Space like a native
 * button. Runs `onActivate` unless an earlier handler called preventDefault.
 */
export function activateOnKeyDown(e, onActivate) {
  if (e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return
  e.preventDefault()
  onActivate && onActivate(e)
}
