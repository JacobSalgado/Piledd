import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

function readSavedUser() {
    try {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    // reads localStorage once, so a page refresh keeps user logged in
    const [user, setUser] = useState(readSavedUser);

    // true while it asks the server whether the saved token is still valid
    const [checking, setChecking] = useState(() => Boolean(localStorage.getItem('token')));

    const login = useCallback((token, userData) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    }, []);

    // after a password change or enabling MFA, the server issues a new token
    const updateToken = useCallback((token) => {
        localStorage.setItem('token', token);
    }, []);

    const updateUser = useCallback((changes) => {
        setUser((prev) => {
            const next = { ...prev, ...changes };
            localStorage.setItem('user', JSON.stringify(next));
            return next;
        });
    }, []);

    useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.get('/auth/me')
      .then((res) => {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
      })
      .catch(() => {}); // a 401 is handled by the axios interceptor
  }, []);

    // axios interceptor fires this when the server rejects token
    useEffect(() => {
        window.addEventListener('auth:expired', logout);
        return () => window.removeEventListener('auth:expired', logout);
    }, [logout]);

    const value = {
        user,
        isAuthenticated: !!user,
        checking,
        login,
        logout,
        updateToken,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// custom hook so components can write useAuth() instead of useContext (AuthContext)
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside an AuthProvider');
    }
    return context;
}