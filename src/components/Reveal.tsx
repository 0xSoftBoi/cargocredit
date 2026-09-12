import { useEffect, useRef, type ReactNode } from 'react'

export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: ReactNode; delay?: 0 | 1 | 2 | 3 | 4; className?: string; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } })
    }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const cls = `reveal${delay ? ' d' + delay : ''} ${className}`.trim()
  return <Tag ref={ref as never} className={cls}>{children}</Tag>
}
