import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../api/authService.js';

const AuthContext = createContext(null);
const storageKey = 'travelapp.auth';

export function AuthProvider({ children }) {
    const [authState, setAuthState] = useState(() => {
        const saved = window.localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : { accessToken: null, user: null };
    });
    const [isBootstrapping, setIsBootstrapping] = useState(Boolean(authState.accessToken));

    useEffect(() => {
        window.localStorage.setItem(storageKey, JSON.stringify(authState));
    }, [authState]);

    useEffect(() => {
        let cancelled = false;

        async function bootstrap() {
            if (!authState.accessToken) {
                setIsBootstrapping(false);
                return;
            }

            try {
                const user = await authService.me(authState.accessToken);

                if (!cancelled) {
                    setAuthState((currentState) => ({
                        ...currentState,
                        user,
                    }));
                }
            } catch {
                if (!cancelled) {
                    setAuthState({ accessToken: null, user: null });
                }
            } finally {
                if (!cancelled) {
                    setIsBootstrapping(false);
                }
            }
        }

        bootstrap();

        return () => {
            cancelled = true;
        };
    }, [authState.accessToken]);

    async function login(credentials) {
        const result = await authService.login(credentials);
        setAuthState(result);
    }

    async function register(payload) {
        return authService.register(payload);
    }

    function logout() {
        setAuthState({ accessToken: null, user: null });
    }

    return (
        <AuthContext.Provider
            value={{
                accessToken: authState.accessToken,
                user: authState.user,
                isAuthenticated: Boolean(authState.accessToken),
                isBootstrapping,
                login,
                logout,
                register,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider.');
    }

    return context;
}
