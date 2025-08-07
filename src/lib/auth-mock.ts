'use client';

// Mock auth service for development when Amplify is not fully configured
export interface UserProfile {
  userId: string;
  email: string;
  name?: string;
  phone?: string;
  emailVerified: boolean;
  createdAt: string;
}

export class MockAuthService {
  static async getCurrentUser(): Promise<UserProfile | null> {
    // Return null to indicate no authenticated user
    // This prevents errors while allowing the app to function
    return null;
  }

  static async isAuthenticated(): Promise<boolean> {
    return false;
  }

  static async signOut(): Promise<void> {
    console.log('Mock signOut called');
  }

  static async signUp(data: any): Promise<any> {
    console.log('Mock signUp called with:', data);
    return { success: false, error: 'Auth not configured' };
  }

  static async confirmSignUp(email: string, code: string): Promise<any> {
    console.log('Mock confirmSignUp called');
    return { success: false, error: 'Auth not configured' };
  }

  static async signIn(email: string, password: string): Promise<any> {
    console.log('Mock signIn called');
    return { success: false, error: 'Auth not configured' };
  }
}