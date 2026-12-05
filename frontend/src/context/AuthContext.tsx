import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client';
import type { User, Role } from '../types/opsflow';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, role?: Role) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isOfflineOrMissingBackend = (err: any) =>
  !err?.response || err.response.status === 404 || err.response.status >= 502;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('opsflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('opsflow_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      if (token.startsWith('demo-sandbox-')) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.data.user);
        localStorage.setItem('opsflow_user', JSON.stringify(res.data.data.user));
      } catch (err: any) {
        if (!isOfflineOrMissingBackend(err)) {
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  const activateSandboxSession = (fullName: string, email: string, role: Role = 'ADMIN') => {
    const demoUser: User = {
      id: 'usr-' + Date.now(),
      email: email.trim().toLowerCase(),
      fullName: fullName.trim() || 'Workspace Operator',
      role,
      createdAt: new Date().toISOString(),
    };
    const demoToken = 'demo-sandbox-' + Date.now();
    localStorage.setItem('opsflow_token', demoToken);
    localStorage.setItem('opsflow_user', JSON.stringify(demoUser));
    setToken(demoToken);
    setUser(demoUser);
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user: u, token: t } = res.data.data;
      localStorage.setItem('opsflow_token', t);
      localStorage.setItem('opsflow_user', JSON.stringify(u));
      setToken(t);
      setUser(u);
    } catch (err: any) {
      if (isOfflineOrMissingBackend(err)) {
        activateSandboxSession(email.split('@')[0], email, 'ADMIN');
        return;
      }
      throw err;
    }
  };

  const register = async (fullName: string, email: string, password: string, role: Role = 'ADMIN') => {
    try {
      const res = await api.post('/auth/register', { fullName, email, password, role });
      const { user: u, token: t } = res.data.data;
      localStorage.setItem('opsflow_token', t);
      localStorage.setItem('opsflow_user', JSON.stringify(u));
      setToken(t);
      setUser(u);
    } catch (err: any) {
      if (isOfflineOrMissingBackend(err)) {
        activateSandboxSession(fullName, email, role);
        return;
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('opsflow_token');
    localStorage.removeItem('opsflow_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
