import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, DEMO_USERS, checkBackendHealth } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      // Check live backend connectivity
      const live = await checkBackendHealth();
      setIsLiveBackend(live);

      if (live) {
        try {
          const res = await api.auth.me();
          if (res.success && res.data?.user) {
            setUser(res.data.user);
          }
        } catch (e) {
          // No active session
        }
      } else {
        // Standalone mode: default to signed-out guest so citizens must sign in to report crimes
        setUser(null);
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.auth.login(email, password);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        addToast(res.message || 'Signed in successfully.', 'success');
        return res.data.user;
      }
      throw new Error(res.message || 'Login failed.');
    } catch (err) {
      addToast(err.message || 'Invalid credentials.', 'error');
      throw err;
    }
  };

  const register = async (data) => {
    try {
      const res = await api.auth.register(data);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        addToast(res.message || 'Registration successful! Welcome to CrimeGuard.', 'success');
        return res.data.user;
      }
      throw new Error(res.message || 'Registration failed.');
    } catch (err) {
      addToast(err.message || 'Registration failed.', 'error');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (e) {
      // Continue
    }
    setUser(null);
    localStorage.removeItem('crimeguard_demo_role');
    addToast('Signed out successfully.', 'info');
  };

  // Quick switch for evaluating any role immediately
  const switchDemoRole = (roleKey) => {
    if (DEMO_USERS[roleKey]) {
      const targetUser = DEMO_USERS[roleKey];
      setUser(targetUser);
      localStorage.setItem('crimeguard_demo_role', roleKey);
      addToast(`Switched active view to ${targetUser.role.toUpperCase()}: ${targetUser.full_name}`, 'info');
      return targetUser;
    }
  };

  const refreshHealth = async () => {
    const live = await checkBackendHealth();
    setIsLiveBackend(live);
    if (live) {
      addToast('Connected to live PHP REST API on port 8000!', 'success');
    } else {
      addToast('Running in standalone Demo Mode (Seed Data loaded).', 'info');
    }
    return live;
  };

  const role = user?.role || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        isLiveBackend,
        login,
        register,
        logout,
        switchDemoRole,
        refreshHealth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

