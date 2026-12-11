import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearToken, getCurrentUser, login as loginRequest, register as registerRequest, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { setUser(null); setLoading(false); return null; }
    try {
      const result = await getCurrentUser();
      setUser(result.user);
      return result.user;
    } catch (error) {
      clearToken();
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser().catch(() => {});
    const onUnauthorized = () => { clearToken(); setUser(null); };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, [refreshUser]);

  const login = async (credentials) => {
    const result = await loginRequest(credentials);
    setToken(result.token);
    const current = await getCurrentUser();
    setUser(current.user);
    return current.user;
  };

  const register = async (details) => {
    const result = await registerRequest(details);
    setToken(result.token);
    const current = await getCurrentUser();
    setUser(current.user);
    return current.user;
  };

  const logout = () => { clearToken(); setUser(null); };

  const value = useMemo(() => ({ user, loading, login, register, logout, refreshUser }), [user, loading, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
