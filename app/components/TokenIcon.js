'use client';
import { useId } from 'react';

export default function TokenIcon({ size = 24, className = '' }) {
    const id = useId().replace(/:/g, '');
    return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false" className={className}>
        <defs>
            <linearGradient id={id + '-rim'} x1="5" y1="3" x2="26" y2="30" gradientUnits="userSpaceOnUse"><stop stopColor="#fff1a3" /><stop offset=".42" stopColor="#e8b84d" /><stop offset="1" stopColor="#a76618" /></linearGradient>
            <linearGradient id={id + '-face'} x1="8" y1="6" x2="25" y2="27" gradientUnits="userSpaceOnUse"><stop stopColor="#fff6c9" /><stop offset=".58" stopColor="#ffd877" /><stop offset="1" stopColor="#e7a238" /></linearGradient>
        </defs>
        <ellipse cx="16" cy="17" rx="13" ry="13" fill="#97551e" />
        <circle cx="16" cy="15" r="13" fill={'url(#' + id + '-rim)'} />
        <circle cx="16" cy="15" r="10.4" fill={'url(#' + id + '-face)'} stroke="#b67c27" strokeWidth=".8" />
        <path d="M9 10.2c2.1-.8 4.7-.5 7 1.1 2.3-1.6 4.9-1.9 7-1.1v10.1c-2.3-.7-4.6-.3-7 1.3-2.4-1.6-4.7-2-7-1.3V10.2Z" fill="#9a581a" />
        <path d="M10.5 11.5c1.6-.2 3.1.2 4.5 1.1v6.3c-1.5-.7-3-.9-4.5-.7v-6.7Zm11 0c-1.6-.2-3.1.2-4.5 1.1v6.3c1.5-.7 3-.9 4.5-.7v-6.7Z" fill="#fff4c2" />
        <path d="m25 2 1.1 2.9L29 6l-2.9 1.1L25 10l-1.1-2.9L21 6l2.9-1.1L25 2Z" fill="#f8d665" stroke="#fff7ce" strokeWidth=".6" />
        <path d="M7.5 8.1a11.3 11.3 0 0 1 7-4" stroke="white" strokeOpacity=".85" strokeWidth="1.4" strokeLinecap="round" />
    </svg>;
}
