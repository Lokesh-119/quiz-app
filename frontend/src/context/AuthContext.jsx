import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getMe } from '../services/authService';

export const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

  const updateUser = useCallback((newUser) => {
    setUser(newUser);
    if (newUser) localStorage.setItem('user', JSON.stringify(newUser));
    else localStorage.removeItem('user');
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      setUser(null);
      return;
    }
    setLoading(true);
    try {
      const data = await getMe();
      updateUser({
        id: data._id,
        name: data.name,
        email: data.email,
        coins: data.coins,
        streak: data.streak,
        badges: data.badges,
        shopItems: data.shopItems,
        avatar: data.avatar || null,
        bio: data.bio || '',
      });
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout, updateUser]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    const onLogout = () => logout();
    const onUserUpdated = () => setUser(readStoredUser());
    window.addEventListener('auth:logout', onLogout);
    window.addEventListener('auth:user-updated', onUserUpdated);
    return () => {
      window.removeEventListener('auth:logout', onLogout);
      window.removeEventListener('auth:user-updated', onUserUpdated);
    };
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      loading,
      updateUser: (u) => {
        updateUser(u);
        window.dispatchEvent(new Event('auth:user-updated'));
      },
      logout: () => {
        logout();
        window.dispatchEvent(new Event('auth:logout'));
      },
      refreshMe,
      isAuthenticated: !!user,
    }),
    [loading, logout, refreshMe, updateUser, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

