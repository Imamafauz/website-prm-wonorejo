import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth-context';
import { apiRequest, tokenStore } from '../services/api';

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(tokenStore.getAccess() || tokenStore.getRefresh()));
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const expire = () => setIsAuthenticated(false);
    window.addEventListener('prm-auth-expired', expire);
    return () => window.removeEventListener('prm-auth-expired', expire);
  }, []);

  const login = useCallback(async (username, password) => {
    const tokens = await apiRequest('/api/auth/token/', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ username, password }),
    });
    tokenStore.set(tokens);
    try {
      // Endpoint kelola adalah pemeriksaan otorisasi staf yang ditegakkan backend.
      await apiRequest('/api/kelola/berita/', { method: 'GET' });
      setIsAuthenticated(true);
    } catch (error) {
      tokenStore.clear();
      if (error.status === 403) throw new Error('Akun berhasil diverifikasi, tetapi tidak memiliki akses staf pengurus.');
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setIsAuthenticated(false);
  }, []);

  const verifySession = useCallback(async () => {
    if (!tokenStore.getAccess() && !tokenStore.getRefresh()) {
      setIsAuthenticated(false);
      return false;
    }
    setChecking(true);
    try {
      await apiRequest('/api/kelola/berita/', { method: 'GET' });
      setIsAuthenticated(true);
      return true;
    } catch {
      tokenStore.clear();
      setIsAuthenticated(false);
      return false;
    } finally {
      setChecking(false);
    }
  }, []);

  const value = useMemo(() => ({ isAuthenticated, checking, login, logout, verifySession }), [isAuthenticated, checking, login, logout, verifySession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
