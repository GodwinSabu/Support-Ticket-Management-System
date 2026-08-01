import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

/** Reads the cached user so a refresh renders instantly instead of flashing. */
const cachedUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const persist = (user, token) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(cachedUser);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));

  // Revalidate the cached session against the server on first mount so a
  // revoked or expired token cannot keep the UI looking logged in.
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }

    let active = true;
    authApi
      .profile()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.data);
        localStorage.setItem('user', JSON.stringify(data.data));
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login({ email, password });
    const { token, ...userData } = data.data;
    persist(userData, token);
    setUser(userData);
    toast.success(`Welcome back, ${userData.fullName.split(' ')[0]}!`);
    return userData;
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    const { data } = await authApi.register({ fullName, email, password });
    const { token, ...userData } = data.data;
    persist(userData, token);
    setUser(userData);
    toast.success('Account created. Welcome aboard!');
    return userData;
  }, []);

  const logout = useCallback(async () => {
    // Best-effort server call; the session is client-side either way.
    try {
      await authApi.logout();
    } catch {
      /* token already invalid — nothing to clean up server-side */
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Signed out successfully');
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
    }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
