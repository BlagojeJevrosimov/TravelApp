export function AuthCard({ title, subtitle, children, footer }) {
    return (
        <div className="auth-card">
            <div className="auth-card__header">
                <p className="auth-card__eyebrow">TravelApp</p>
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            {children}
            <div className="auth-card__footer">{footer}</div>
        </div>
    );
}
