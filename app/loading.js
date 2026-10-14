export default function Loading() {
    return (
        <div className="container-fluid page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ width: '250px', height: '40px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', animation: 'pulse 1.5s infinite ease-in-out' }} />
                <div style={{ width: '120px', height: '40px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', animation: 'pulse 1.5s infinite ease-in-out' }} />
            </div>

            <div className="dashboard-grid-2">
                <div style={{ height: '300px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s infinite ease-in-out' }} />
                <div style={{ height: '300px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s infinite ease-in-out' }} />
            </div>
            
            <div style={{ height: '150px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s infinite ease-in-out' }} />
        </div>
    );
}
