import { useMemo, useState, useEffect, useCallback } from 'react';
import { authStore } from '../store/authStore';
import { authApi } from '../api/authApi';

// Named export
export const useAuth = () => {
  const [user, setUser] = useState(authStore.getUser());
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const storedUser = authStore.getUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setInitialized(true);
  }, []);

  const loadProfile = useCallback(async () => {
    const token = authStore.getToken();
    if (!token) return null;
    
    setLoading(true);
    try {
      const response = await authApi.getProfile();
      const userData = response.data;
      setUser(userData);
      authStore.setUser(userData);
      return userData;
    } catch (error) {
      console.error('Load profile error:', error);
      if (error.status === 401) {
        logout();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username, password) => {
    setLoading(true);
    try {
      const response = await authApi.login({ username, password });
      const { user: userData, token, refreshToken } = response.data;
      
      authStore.setAuth({ user: userData, token, refreshToken });
      setUser(userData);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      authStore.clear();
      setUser(null);
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    setLoading(true);
    try {
      const response = await authApi.updateProfile(payload);
      const userData = response.data;
      setUser(userData);
      authStore.setUser(userData);
      return { success: true, user: userData };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const changePassword = useCallback(async (payload) => {
    setLoading(true);
    try {
      await authApi.changePassword(payload);
      return { success: true };
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setLoading(true);
    try {
      const response = await authApi.register(payload);
      return { success: true, user: response.data };
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const hasRole = useCallback((role) => {
    return user?.role === role;
  }, [user]);

  const isAdmin = useMemo(() => user?.role === 'admin', [user]);
  const isUser = useMemo(() => user?.role === 'user', [user]);

  const value = useMemo(() => ({
    user,
    loading,
    initialized,
    isAuthenticated: !!user,
    isAdmin,
    isUser,
    login,
    logout,
    loadProfile,
    updateProfile,
    changePassword,
    register,
    hasRole,
    getToken: () => authStore.getToken(),
    getRefreshToken: () => authStore.getRefreshToken(),
  }), [user, loading, initialized, isAdmin, isUser, login, logout, loadProfile, updateProfile, changePassword, register, hasRole]);

  return value;
};

// Default export
export default useAuth;