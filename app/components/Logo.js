import BrandMark from './BrandMark';

export default function Logo({ size = 40, showText = true, collapsed = false, className = '' }) {
    return <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: collapsed ? 0 : 10, flexShrink: 0 }}>
        <BrandMark size={size} />
        {showText && !collapsed ? <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: Math.max(18, size * .58), color: 'var(--text-primary)', letterSpacing: '-.035em', lineHeight: 1, whiteSpace: 'nowrap' }}>Focus<span style={{ color: 'var(--brand-primary)' }}>ED</span></span> : <span style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>FocusED</span>}
    </span>;
}
