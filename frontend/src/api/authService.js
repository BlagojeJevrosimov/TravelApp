const API_BASE_URL =
    import.meta.env.VITE_IDENTITY_SERVICE_URL || 'http://localhost:8081';

async function parseResponse(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Request failed.');
    }

    return data;
}

export const authService = {
    async register(payload) {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        return parseResponse(response);
    },

    async login(payload) {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        return parseResponse(response);
    },

    async me(accessToken) {
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        return parseResponse(response);
    },
};
