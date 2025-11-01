class AuthManager {
    constructor() {
        this.token = null;
        this.user = null;
        this.refreshTimer = null;
    }

    async login(credentials) {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials)
            });
            const data = await response.json();
            if (data.token) {
                this.token = data.token;
                this.user = data.user;
                localStorage.setItem('auth_token', data.token);
                this.startRefreshTimer();
                return { success: true, user: data.user };
            }
            return { success: false, error: data.error };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('auth_token');
        if (this.refreshTimer) clearInterval(this.refreshTimer);
    }

    async verifyToken() {
        const token = localStorage.getItem('auth_token');
        if (!token) return false;
        try {
            const response = await fetch('/api/auth/verify', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            return response.ok;
        } catch {
            return false;
        }
    }

    getAuthHeader() {
        return this.token ? { 'Authorization': `Bearer ${this.token}` } : {};
    }

    startRefreshTimer() {
        this.refreshTimer = setInterval(() => this.refreshToken(), 3600000);
    }

    async refreshToken() {
        try {
            const response = await fetch('/api/auth/refresh', {
                method: 'POST',
                headers: this.getAuthHeader()
            });
            const data = await response.json();
            if (data.token) {
                this.token = data.token;
                localStorage.setItem('auth_token', data.token);
            }
        } catch (error) {
            console.error('[Auth] Token refresh failed:', error);
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}
