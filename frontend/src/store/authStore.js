const TOKEN_KEY = 'petajico_token';
const REFRESH_TOKEN_KEY = 'petajico_refresh_token';
const USER_KEY = 'petajico_user';

export const authStore = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  
  setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  },
  
  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  
  setRefreshToken(refreshToken) {
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  
  getUser() {
    const raw = localStorage.getItem(USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  
  setUser(user) {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  
  setAuth({ token, refreshToken, user }) {
    if (token) this.setToken(token);
    if (refreshToken) this.setRefreshToken(refreshToken);
    if (user) this.setUser(user);
  },
  
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  
  isAuthenticated() {
    return Boolean(this.getToken());
  },
  
  isAdmin() {
    const user = this.getUser();
    return user?.role === 'admin';
  },
};