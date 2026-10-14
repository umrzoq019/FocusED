'use client';

export default function ErrorPage({ reset }) {
    return <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: 640 }} role="alert">
        <h1>This page could not be loaded</h1>
        <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>Your saved work stays in your account. Try loading the page again.</p>
        <button className="btn btn-primary" onClick={reset}>Try again</button>
    </div>;
}
