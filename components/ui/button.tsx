"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cn } from "@/lib/utils"
import { buttonVariants, type ButtonVariantsProps } from "./button-variants"

function Button({
  className,
  variant = "default",
  size = "default",
  ref,
  children,
  onPointerMove,
  ...props
}: ButtonPrimitive.Props & ButtonVariantsProps & { ref?: React.Ref<HTMLButtonElement> }) {
  const internalRef = React.useRef<HTMLButtonElement>(null)

  const mergedRef = React.useCallback(
    (node: HTMLButtonElement) => {
      internalRef.current = node
      if (typeof ref === "function") {
        ref(node)
      } else if (ref) {
        ;(ref as React.MutableRefObject<HTMLButtonElement | null>).current = node
      }
    },
    [ref]
  )

  const handlePointerMove: NonNullable<ButtonPrimitive.Props["onPointerMove"]> = (e) => {
    if (e.pointerType !== "mouse") return
    const button = internalRef.current
    if (!button) return

    const rect = button.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    button.style.setProperty("--pointer-x", `${x}px`)
    button.style.setProperty("--pointer-y", `${y}px`)

    if (onPointerMove) onPointerMove(e)
  }

  return (
    <ButtonPrimitive
      ref={mergedRef}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      onPointerMove={handlePointerMove}
      {...props}
    >
      <span
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.03] mix-blend-overlay dark:opacity-[0.06]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      <span
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/button:opacity-100 hidden sm:block"
        style={{
          background: `radial-gradient(circle 75px at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(255, 255, 255, 0.08), transparent 100%)`,
        }}
      />
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
