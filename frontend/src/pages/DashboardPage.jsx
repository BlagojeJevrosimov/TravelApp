import { useAuth } from '../auth/AuthContext.jsx';

export function DashboardPage() {
    const { user, logout } = useAuth();

    return (
        <main className="dashboard-shell">
            <section className="hero-panel">
                <div>
                    <p className="auth-card__eyebrow">Authentication bootstrap</p>
                    <h1>Welcome {user?.email}</h1>
                    <p>
                        The frontend and backend auth flow is connected. This page is protected by a
                        bearer token returned from the identity service.
                    </p>
                </div>
                <button className="secondary-button" onClick={logout} type="button">
                    Sign out
                </button>
            </section>

            <section className="status-grid">
                <article>
                    <span>Role</span>
                    <strong>{user?.role || 'user'}</strong>
                </article>
                <article>
                    <span>Provider</span>
                    <strong>{user?.authProvider || 'LOCAL'}</strong>
                </article>
                <article>
                    <span>Next backend step</span>
                    <strong>SQL + JWT middleware</strong>
                </article>
            </section>
        </main>
    );
}
