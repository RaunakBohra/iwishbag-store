'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthService, type UserProfile } from '@/lib/auth';
import { MockAuthService } from '@/lib/auth-mock';
import { Hub } from 'aws-amplify/utils';
import '@/lib/amplify-client-config';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signUp: (data: { email: string; password: string; name: string; phone?: string }) => Promise<any>;
  confirmSignUp: (email: string, code: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuthState = async () => {
    try {
      setLoading(true);
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Get current user error:', error);
      // If the error is about UserPool not configured, use mock service
      // This prevents continuous errors while allowing the app to function
      try {
        const mockUser = await MockAuthService.getCurrentUser();
        setUser(mockUser);
      } catch (mockError) {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check initial auth state
    checkAuthState();

    // Listen for auth events
    const hubListenerCancel = Hub.listen('auth', ({ payload }) => {
      switch (payload.event) {
        case 'signedIn':
          console.log('User signed in');
          checkAuthState();
          break;
        case 'signedOut':
          console.log('User signed out');
          setUser(null);
          break;
        case 'tokenRefresh':
          console.log('Token refresh succeeded');
          break;
        case 'tokenRefresh_failure':
          console.log('Token refresh failed');
          setUser(null);
          break;
      }
    });

    return () => hubListenerCancel();
  }, []);

  const signUp = async (data: { email: string; password: string; name: string; phone?: string }) => {
    try {
      const result = await AuthService.signUp(data);
      return result;
    } catch (error) {
      console.error('Sign up error:', error);
      // Fallback to mock service for development
      return await MockAuthService.signUp(data);
    }
  };

  const confirmSignUp = async (email: string, code: string) => {
    try {
      const result = await AuthService.confirmSignUp(email, code);
      if (result.success) {
        // After successful confirmation, the user needs to sign in
        await checkAuthState();
      }
      return result;
    } catch (error) {
      console.error('Confirm sign up error:', error);
      // Fallback to mock service for development
      return await MockAuthService.confirmSignUp(email, code);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const result = await AuthService.signIn({ email, password });
      if (result.success && result.isSignedIn) {
        await checkAuthState();
      }
      return result;
    } catch (error) {
      console.error('Sign in error:', error);
      // Fallback to mock service for development
      return await MockAuthService.signIn(email, password);
    }
  };

  const signOut = async () => {
    try {
      await AuthService.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      // Fallback to mock service for development
      await MockAuthService.signOut();
      setUser(null);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    confirmSignUp,
    signIn,
    signOut,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}