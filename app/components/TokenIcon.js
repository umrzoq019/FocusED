'use client';

/** The AI token: a flat brand-blue disc with a white spark, so it sits with the rest of the interface. */
export default function TokenIcon({ size = 24, className = '' }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={className} data-token-icon>
        <circle cx="12" cy="12" r="11" fill="var(--token-disc, var(--brand-primary, #2b36d1))" />
        <circle cx="12" cy="12" r="8.6" stroke="#fff" strokeOpacity=".28" strokeWidth="1" />
        <path d="M12 5.6c.42 3.32 2.16 5.06 5.4 5.47-3.24.42-4.98 2.16-5.4 5.48-.42-3.32-2.16-5.06-5.4-5.48 3.24-.41 4.98-2.15 5.4-5.47Z" fill="#fff" />
        <path d="M16.9 14.6c.15 1.12.73 1.7 1.83 1.85-1.1.15-1.68.73-1.83 1.85-.15-1.12-.73-1.7-1.83-1.85 1.1-.15 1.68-.73 1.83-1.85Z" fill="#fff" fillOpacity=".8" />
    </svg>;
}
