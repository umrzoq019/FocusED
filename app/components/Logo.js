/** A scalable book and upward path, without shared SVG IDs or image downloads. */
export default function Logo({ size = 40, showText = true, collapsed = false, className = '' }) {
    return <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: collapsed ? 0 : 10, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}>
            <rect width="40" height="40" rx="11" fill="#385bcb" />
            <path d="M9 12.5h5.4c2.1 0 4.1.7 5.6 2.2 1.5-1.5 3.5-2.2 5.6-2.2H31v17h-5.4c-2.1 0-4.1.7-5.6 2.2-1.5-1.5-3.5-2.2-5.6-2.2H9v-17Z" stroke="white" strokeWidth="2" strokeLinejoin="round" />
            <path d="M20 15v16M12.5 18h3.5M12.5 22h3.5M24 23.5v-5m0 0 2 2m-2-2-2 2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {showText && !collapsed ? <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 750, fontSize: Math.max(18, size * .58), color: 'var(--text-primary)', letterSpacing: '-.045em', lineHeight: 1, whiteSpace: 'nowrap' }}>Focus<span style={{ color: 'var(--brand-primary)' }}>ED</span></span> : <span style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>FocusED</span>}
    </span>;
}
