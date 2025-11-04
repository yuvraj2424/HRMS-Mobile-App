import React, { createContext, useContext, useState, useEffect } from 'react';
import ApiService from '../services/api';
import StorageService from '../services/storage';
import { isTokenExpired } from "../utility/checkTokenExpire"

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthToken()
    checkAuthStatus();
  }, []);

  const checkAuthToken = async () => {
    try {
      const token = await StorageService.getToken();

      if (isTokenExpired(token)) {
        logout()
      }
    } catch (error) {
      console.error('token check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAuthStatus = async () => {
    try {
      const token = await StorageService.getToken();
      const userData = await StorageService.getUserData();

      if (token && userData) {
        ApiService.setToken(token);
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await ApiService.login(email, password);
      console.log("response: ", response)

      if (response.success) {
        const { user: userData, token } = response.data;

        // Store token and user data
        await StorageService.setToken(token);
        await StorageService.setUserData(userData);

        // Set API token
        ApiService.setToken(token);

        // Update state
        setUser(userData);
        setIsAuthenticated(true);

        return { success: true };
      } else {
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  const logout = async () => {
    try {
      // Clear storage
      await StorageService.clearAll();

      // Clear API token
      ApiService.setToken(null);

      // Update state
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateUser = async () => {
    try {
      const response = await ApiService.getProfile();
      if (response.success) {
        const userData = response.data;
        await StorageService.setUserData(userData);
        setUser(userData);
      }
    } catch (error) {
      console.error('Update user error:', error);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};