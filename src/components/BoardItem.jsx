import { useRef, useState } from 'react'

const DRAG_THRESHOLD = 4

/**
 * Freely positioned board piece. Drag to move; click (without drag) still fires onActivate.
 * Position resets on remount / refresh — no persistence.
 */
export default function BoardItem({
  id,
  initial,
  zIndex = 1,
  onBringFront,
  onDragEnd,
  onActivate,
  className = '',
  style,
  children,
}) {
  const [pos, setPos] = useState(initial)
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef(null)

  function onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    event.currentTarget.setPointerCapture(event.pointerId)
    onBringFront?.(id)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: pos.x,
      originY: pos.y,
      moved: false,
    }
    setDragging(true)
  }

  function onPointerMove(event) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return

    drag.moved = true
    setPos({
      x: drag.originX + dx,
      y: drag.originY + dy,
    })
  }

  function endDrag(event) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* already released */
    }

    const wasClick = !drag.moved
    dragRef.current = null
    setDragging(false)
    onDragEnd?.(id)

    if (wasClick) onActivate?.()
  }

  return (
    <div
      role="group"
      data-board-item={id}
      className={`absolute touch-none select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
      style={{
        ...style,
        left: pos.x,
        top: pos.y,
        zIndex: dragging ? 50 : zIndex,
        transition: dragging ? 'none' : 'box-shadow 200ms ease',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {children}
    </div>
  )
}
