import { createContext, useContext, useState, useCallback } from 'react';
import { authenticate, updateUserProfile } from '../data/db';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('sms_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((username, password) => {
    const found = authenticate(username, password);
    if (found) {
      const userData = { id: found.id, username: found.username, role: found.role, name: found.name, avatar: found.avatar || '' };
      localStorage.setItem('sms_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true };
    }
    return { success: false, message: 'Invalid username or password' };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sms_user');
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates) => {
    const result = updateUserProfile(user.id, updates);
    if (result) {
      const updatedUser = { ...user, name: result.name, avatar: result.avatar || '' };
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
