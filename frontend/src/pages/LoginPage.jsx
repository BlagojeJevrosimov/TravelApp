import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { AuthCard } from '../components/AuthCard.jsx';

export function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [formState, setFormState] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const redirectTo = location.state?.from?.pathname || '/';

    useEffect(() => {
        if (isAuthenticated) {
            navigate(redirectTo, { replace: true });
        }
    }, [isAuthenticated, navigate, redirectTo]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            await login(formState);
            navigate(redirectTo, { replace: true });
        } catch (submitError) {
            setError(submitError.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-layout auth-layout--sunrise">
            <AuthCard
                title="Sign in"
                subtitle="Use your local TravelApp account to access the first auth slice."
                footer={
                    <span>
                        Need an account? <Link to="/register">Create one</Link>
                    </span>
                }
            >
                <form className="auth-form" onSubmit={handleSubmit}>
                    <label>
                        Email
                        <input
                            type="email"
                            value={formState.email}
                            onChange={(event) =>
                                setFormState((currentState) => ({
                                    ...currentState,
                                    email: event.target.value,
                                }))
                            }
                            placeholder="traveler@example.com"
                            required
                        />
                    </label>

                    <label>
                        Password
                        <input
                            type="password"
                            value={formState.password}
                            onChange={(event) =>
                                setFormState((currentState) => ({
                                    ...currentState,
                                    password: event.target.value,
                                }))
                            }
                            placeholder="Enter your password"
                            required
                        />
                    </label>

                    {error ? <p className="form-error">{error}</p> : null}

                    <button className="primary-button" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <div className="demo-panel">
                    <strong>Demo admin</strong>
                    <span>admin@travelapp.local</span>
                    <span>Admin123!</span>
                </div>
            </AuthCard>
        </main>
    );
}
