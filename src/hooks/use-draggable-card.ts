import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'

import { clampPosition, type Point } from '@/lib/clamp-position'

const INTERACTIVE = 'button, a, input, [role="menuitem"]'

interface UseDraggableCardOptions {
    /** Posición guardada dentro del contenedor; null deja la tarjeta donde la coloca el CSS. */
    position: Point | null
    onMove: (position: Point | null) => void
}

/** Arrastra una tarjeta absoluta dentro de su contenedor y guarda la posición solo al soltar. */
export function useDraggableCard({ position, onMove }: UseDraggableCardOptions) {
    const cardRef = useRef<HTMLDivElement>(null)
    const [live, setLive] = useState<Point | null>(null)
    const current = live ?? position

    const measure = useCallback(() => {
        const card = cardRef.current
        const container = card?.offsetParent as HTMLElement | null
        if (!card || !container) return null
        return {
            card,
            container,
            size: { width: card.offsetWidth, height: card.offsetHeight },
            bounds: { width: container.clientWidth, height: container.clientHeight },
        }
    }, [])

    useEffect(() => {
        const refit = () => {
            const frame = measure()
            if (!frame || !position) return
            const fitted = clampPosition(position, frame.size, frame.bounds)
            if (fitted.x !== position.x || fitted.y !== position.y) onMove(fitted)
        }
        refit()
        window.addEventListener('resize', refit)
        return () => window.removeEventListener('resize', refit)
    }, [measure, position, onMove])

    const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest(INTERACTIVE)) return
        const frame = measure()
        if (!frame) return

        const cardRect = frame.card.getBoundingClientRect()
        const containerRect = frame.container.getBoundingClientRect()
        const origin = { x: cardRect.left - containerRect.left, y: cardRect.top - containerRect.top }
        const grab = { x: event.clientX, y: event.clientY }
        let latest = origin
        let moved = false

        const move = (moveEvent: PointerEvent) => {
            latest = clampPosition(
                { x: origin.x + moveEvent.clientX - grab.x, y: origin.y + moveEvent.clientY - grab.y },
                frame.size,
                frame.bounds,
            )
            moved = true
            setLive(latest)
        }
        const end = () => {
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerup', end)
            window.removeEventListener('pointercancel', end)
            setLive(null)
            if (moved) onMove(latest)
        }
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', end)
        window.addEventListener('pointercancel', end)
    }

    const style: CSSProperties | undefined = current
        ? { left: current.x, top: current.y, transform: 'none', translate: 'none' }
        : undefined

    return {
        cardRef,
        style,
        isDragging: live !== null,
        handleProps: { onPointerDown, onDoubleClick: () => onMove(null) },
    }
}
