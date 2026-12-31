import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

const OFFSETS = { left: 'translate(-16px, 0px)', right: 'translate(16px, 0px)', bottom: 'translate(0px, 12px)' }
const REST = 'translate(0px, 0px)'

/** Entrada y salida con transform y opacity, que resuelve la GPU; con "reducir movimiento" solo funde. */
export function SlidePresence({ show, from, className, children }: { show: boolean; from: keyof typeof OFFSETS; className?: string; children: ReactNode }) {
    const reduced = useReducedMotion()
    const hidden = { opacity: 0, transform: reduced ? REST : OFFSETS[from] }

    return (
        <AnimatePresence initial={false}>
            {show && (
                <motion.div
                    className={className}
                    initial={hidden}
                    animate={{ opacity: 1, transform: REST }}
                    exit={hidden}
                    transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    )
}
