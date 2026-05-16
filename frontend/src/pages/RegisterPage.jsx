import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { AuthCard } from '../components/AuthCard.jsx';

export function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [formState, setFormState] = useState({
        fullName: '',
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSuccessMessage('');
        setIsSubmitting(true);

        try {
            await register(formState);
            setSuccessMessage('Account created. You can now sign in.');
            setTimeout(() => navigate('/login'), 800);
        } catch (submitError) {
            setError(submitError.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-layout auth-layout--sea">
            <AuthCard
                title="Create account"
                subtitle="This first commit uses local registration before SQL persistence and LDAP are added."
                footer={
                    <span>
                        Already registered? <Link to="/login">Sign in</Link>
                    </span>
                }
            >
                <form className="auth-form" onSubmit={handleSubmit}>
                    <label>
                        Full name
                        <input
                            type="text"
                            value={formState.fullName}
                            onChange={(event) =>
                                setFormState((currentState) => ({
                                    ...currentState,
                                    fullName: event.target.value,
                                }))
                            }
                            placeholder="Example Traveler"
                            required
                        />
                    </label>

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
                            placeholder="Use at least 8 characters"
                            required
                        />
                    </label>

                    {error ? <p className="form-error">{error}</p> : null}
                    {successMessage ? <p className="form-success">{successMessage}</p> : null}

                    <button className="primary-button" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating...' : 'Create account'}
                    </button>
                </form>
            </AuthCard>
        </main>
    );
}
