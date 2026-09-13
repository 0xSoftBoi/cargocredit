/**
 * Section divider in the journey register: a dashed rail that turns into a wave, with a moving tick. Purely decorative.
 * mode='rail' for sections on land, 'sea' for sections at sea, 'both' for the handover.
 */
export default function JourneyDivider({ mode = 'both' }: { mode?: 'rail' | 'sea' | 'both' }) {
  return (
    <div className={`jdiv jdiv-${mode}`} aria-hidden="true">
      <svg viewBox="0 0 1200 24" preserveAspectRatio="none">
        <defs>
          <pattern id="jdiv-wave" width="60" height="24" patternUnits="userSpaceOnUse"><path d="M0 12 q 15 -6 30 0 t 30 0" fill="none" stroke="var(--line-2)" strokeWidth="1" /></pattern>
        </defs>
        {(mode === 'rail' || mode === 'both') && <line className="jdiv-rail" x1="0" y1="12" x2={mode === 'both' ? 700 : 1200} y2="12" />}
        {(mode === 'sea' || mode === 'both') && <rect x={mode === 'both' ? 700 : 0} y="0" width={mode === 'both' ? 500 : 1200} height="24" fill="url(#jdiv-wave)" className="jdiv-sea" />}
        <circle className="jdiv-dot" r="3" cy="12"><animate attributeName="cx" from="0" to="1200" dur="18s" repeatCount="indefinite" /></circle>
      </svg>
      <style>{`
        .jdiv{height:24px;overflow:hidden;opacity:.9}
        .jdiv svg{display:block;width:100%;height:24px}
        .jdiv-rail{stroke:var(--line-2);stroke-width:1;stroke-dasharray:10 8}
        .jdiv-dot{fill:var(--accent)}
        @media(prefers-reduced-motion:reduce){.jdiv-dot{display:none}}
      `}</style>
    </div>
  )
}
