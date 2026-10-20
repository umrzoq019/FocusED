/** A balanced open book and central diamond, mirrored around x=24. */
export default function Logo({ size = 40, showText = true, collapsed = false, className = '' }) {
    return <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: collapsed ? 0 : 10, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}>
            <rect width="48" height="48" rx="13" fill="#385bcb" />
            <path d="m24 8 4 4-4 4-4-4 4-4Z" fill="white" />
            <path d="M10 18h5c3.4 0 6.4 1.1 9 3.2 2.6-2.1 5.6-3.2 9-3.2h5v16h-5c-3.4 0-6.4 1.1-9 3.2-2.6-2.1-5.6-3.2-9-3.2h-5V18Z" stroke="white" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M24 22v14M15 24h3M15 28h3M30 24h3M30 28h3" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {showText && !collapsed ? <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 750, fontSize: Math.max(18, size * .58), color: 'var(--text-primary)', letterSpacing: '-.045em', lineHeight: 1, whiteSpace: 'nowrap' }}>Focus<span style={{ color: 'var(--brand-primary)' }}>ED</span></span> : <span style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>FocusED</span>}
    </span>;
}
