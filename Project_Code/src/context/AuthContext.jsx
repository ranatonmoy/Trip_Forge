import { useEffect, useState } from 'react';
import * as authApi from '../api/authApi';
import { connectSocket, disconnectSocket } from '../realtime/socket';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function hydrateSession() {
      try {
        const currentUser = await authApi.getCurrentUser();
        if (mounted) {
          setUser(currentUser);
          if (currentUser) connectSocket();
        }
      } catch {
        if (mounted) {
          setUser(null);
          disconnectSocket();
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    hydrateSession();
    return () => {
      mounted = false;
    };
  }, []);

  async function login(credentials) {
    const { user: loggedInUser } = await authApi.login(credentials);
    setUser(loggedInUser);
    connectSocket();
    return loggedInUser;
  }

  async function register(payload) {
    const { user: createdUser } = await authApi.register(payload);
    setUser(createdUser);
    connectSocket();
    return createdUser;
  }

  async function updateProfile(updates) {
    if (!user) return null;
    const updatedUser = await authApi.updateProfile(user.id, updates);
    setUser(updatedUser);
    return updatedUser;
  }

  async function logout() {
    await authApi.logout();
    disconnectSocket();
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    login,
    register,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
