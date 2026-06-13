import { createContext, useContext, useState, useCallback } from 'react';
import { authenticate, updateUserProfile } from '../data/db';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('sms_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (username, password) => {
    const result = await authenticate(username, password);
    if (result.success) {
      setUser(result.user);
      return { success: true };
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sms_user');
    localStorage.removeItem('sms_token');
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const result = await updateUserProfile(user?.id, updates);
    if (result) {
      const updatedUser = {
        ...user,
        name: result.name || user.name,
        avatar: result.avatar || user.avatar || ''
      };
      localStorage.setItem('sms_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true };
    }
    return { success: false, message: 'Failed to update profile' };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
