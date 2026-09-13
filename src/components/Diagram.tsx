import type { ReactNode } from 'react'

/**
 * Wide diagrams keep their legible size on phones and scroll sideways instead of shrinking to hairline text.
 * On wider screens the wrapper is inert.
 */
export default function Diagram({ children, min = 680 }: { children: ReactNode; min?: number }) {
  return (
    <>
      <div className="diagram"><div className="diagram-min" style={{ ['--diagram-min' as string]: `${min}px` }}>{children}</div></div>
      <p className="diagram-note">Drag sideways to see the whole diagram.</p>
    </>
  )
}
