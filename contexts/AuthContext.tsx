// contexts/AuthContext.tsx
import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '@/src/features/auth/services/auth.service';
import { logger, storageService } from '@/src/shared/services';
import { userService } from '@/src/features';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, otp: string) => Promise<boolean>;
  loginWithToken: (token: string, userData: any) => Promise<void>;
  logout: () => Promise<void>;
  user: { name: string; [key: string]: any } | null;
  updateUser: (userData: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<{ name: string; [key: string]: any } | null>(null);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    setIsLoading(true);
    try {
      const token = await storageService.get('authToken');
      if (token) {
        setIsAuthenticated(true);
        const userData = await storageService.get('userData');
        if (userData) setUser(JSON.parse(userData));
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      logger.error('Auth state check failed', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, otp: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await authService.login(username, otp);
      if (result.success && result.data?.token) {
        await storageService.set('authToken', result.data.token);
        await storageService.set('studentId', username);
        
        // Fetch user profile
        try {
          const profileResult = await userService.fetchProfile(username);
          if (profileResult.success && profileResult.data?.data) {
            const userToStore = profileResult.data.data;
            await storageService.set('userData', JSON.stringify(userToStore));
            setUser(userToStore);
          } else {
            const userToStore = result.data.user || { name: username, stdid: username };
            await storageService.set('userData', JSON.stringify(userToStore));
            setUser(userToStore);
          }
        } catch (profileError) {
          logger.error('Error fetching profile', profileError);
          const userToStore = result.data.user || { name: username, stdid: username };
          await storageService.set('userData', JSON.stringify(userToStore));
          setUser(userToStore);
        }
        
        setIsAuthenticated(true);
        return true;
      }
      setIsAuthenticated(false);
      return false;
    } catch (error) {
      logger.error('Login error', error);
      setIsAuthenticated(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithToken = async (token: string, userData: any): Promise<void> => {
    await storageService.set('authToken', token);
    await storageService.set('userData', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
    logger.info('User logged in with token');
  };

  const logout = async (): Promise<void> => {
    logger.info('logout: LOGOUT FUNCTION CALLED! Setting authenticated to FALSE');
    setIsLoading(true);
    try {
      await storageService.remove('authToken');
      await storageService.remove('userData');
      await storageService.remove('studentId');
      setUser(null);
      setIsAuthenticated(false);
      logger.info('logout: All data cleared successfully');
    } catch (error) {
      logger.error('logout: Error', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = useCallback(async (userData: any): Promise<void> => {
    try {
      await storageService.set('userData', JSON.stringify(userData));
      setUser(userData);
      logger.info('User data updated');
    } catch (error) {
      logger.error('Failed to update user data', error);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, loginWithToken, logout, user, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) { throw new Error('useAuth must be used within an AuthProvider'); }
  return context;
};
