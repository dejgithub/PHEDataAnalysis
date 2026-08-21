'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, clearToken } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api
      .get('/api/auth/me')
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const data = await api.post('/api/auth/login', { email, password });
        setToken(data.token);
        setUser(data.user);
        return data.user;
      },
      logout: () => {
        clearToken();
        setUser(null);
        window.location.href = '/login';
      },
      isAdmin: user?.role === 'ADMIN',
      canEdit: user?.role === 'ADMIN' || user?.role === 'DATA_MANAGER',
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
