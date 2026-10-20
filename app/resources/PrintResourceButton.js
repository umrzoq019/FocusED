'use client';
export default function PrintResourceButton({ children = 'Print this resource' }) {
    return <button type="button" className="btn btn-outline" data-resource-print-button onClick={() => window.print()}>{children}</button>;
}
