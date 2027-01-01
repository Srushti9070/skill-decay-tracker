import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState([]);

  const refreshReminders = useCallback(async () => {
    try {
      const data = await api.getReminders();
      setReminders(data.reminders || []);
    } catch {
      setReminders([]);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.me();
      setUser(data.user);
      await refreshReminders();
    } catch {
      setUser(null);
      setReminders([]);
    } finally {
      setLoading(false);
    }
  }, [refreshReminders]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await api.login(credentials);
    setUser(data.user);
    await refreshReminders();
    return data.user;
  };

  const register = async (payload) => {
    const data = await api.register(payload);
    setUser(data.user);
    setReminders([]);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setReminders([]);
    }
  };

  const updateSkills = async (selectedSkills) => {
    const data = await api.updateSkills(selectedSkills);
    setUser(data.user);
    await refreshReminders();
    return data.user;
  };

  const updatePreferences = async (prefs) => {
    const data = await api.updatePreferences(prefs);
    setUser(data.user);
    await refreshReminders();
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        reminders,
        setReminders,
        refreshReminders,
        refreshUser,
        login,
        register,
        logout,
        updateSkills,
        updatePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
