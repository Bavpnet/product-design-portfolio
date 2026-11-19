import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

/** Only one board tooltip is visible at a time. */
let activeId = null
const listeners = new Set()

function setActive(id) {
  activeId = id
  listeners.forEach((fn) => fn(activeId))
}

function clearActive(id) {
  if (activeId === id) setActive(null)
}

/**
 * Label that follows the pointer while hovering children.
 * Arrow omitted — browser cursor is enough.
 */
export default function FigmaCursor({
  label,
  color,
  children,
  className = '',
  disabled = false,
}) {
  const id = useId()
  const [pos, setPos] = useState(null)
  const [active, setIsActive] = useState(false)

  useEffect(() => {
    function onChange(next) {
      setIsActive(next === id)
      if (next !== id) setPos(null)
    }
    listeners.add(onChange)
    return () => listeners.delete(onChange)
  }, [id])

  useEffect(() => {
    if (!active || !pos) return undefined

    function onMove(event) {
      setPos({ x: event.clientX, y: event.clientY })
    }

    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [active, pos])

  useEffect(() => {
    if (disabled) {
      clearActive(id)
      setPos(null)
    }
  }, [disabled, id])

  useEffect(() => {
    return () => clearActive(id)
  }, [id])

  const visible = active && pos && !disabled

  return (
    <div
      className={className}
      onPointerEnter={(event) => {
        if (disabled || event.pointerType === 'touch') return
        setActive(id)
        setPos({ x: event.clientX, y: event.clientY })
      }}
      onPointerLeave={() => {
        clearActive(id)
        setPos(null)
      }}
    >
      {children}
      {visible
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[100] max-w-[14rem] truncate rounded-sm px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white shadow-sm"
              style={{
                left: pos.x + 14,
                top: pos.y + 14,
                backgroundColor: color,
              }}
              aria-hidden
            >
              {label}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
