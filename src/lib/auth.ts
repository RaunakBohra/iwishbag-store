import { getCurrentUser, signUp, signIn, signOut, confirmSignUp, resendSignUpCode, fetchUserAttributes } from 'aws-amplify/auth';
import type { SignUpInput, SignInInput, ConfirmSignUpInput, ResendSignUpCodeInput } from 'aws-amplify/auth';
import { toE164Format, validatePhoneNumber } from './phoneUtils';

export interface UserProfile {
  userId: string;
  email: string;
  name?: string;
  phone?: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface SignUpData {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export class AuthService {
  /**
   * Format phone number to E.164 format for Cognito using comprehensive validation
   */
  private static formatPhoneNumber(phone: string): string | undefined {
    if (!phone || phone.trim() === '') return undefined;
    
    // Validate and format the phone number
    const validation = validatePhoneNumber(phone);
    
    // If valid and has E.164 format, use it
    if (validation.isValid && validation.e164) {
      return validation.e164;
    }
    
    // Fallback to basic E.164 conversion
    try {
      const e164 = toE164Format(phone, 'US');
      return e164 || undefined;
    } catch (error) {
      console.warn('Phone number formatting failed:', error);
      return undefined;
    }
  }

  /**
   * Sign up a new user
   */
  static async signUp({ email, password, name, phone }: SignUpData) {
    try {
      const formattedPhone = this.formatPhoneNumber(phone || '');
      
      const signUpInput: SignUpInput = {
        username: email,
        password,
        options: {
          userAttributes: {
            email,
            name,
            ...(formattedPhone && { phone_number: formattedPhone }),
          },
        },
      };

      const result = await signUp(signUpInput);
      return {
        success: true,
        userId: result.userId,
        isConfirmed: result.isSignUpComplete,
        nextStep: result.nextStep,
      };
    } catch (error) {
      console.error('Sign up error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign up failed',
      };
    }
  }

  /**
   * Confirm user sign up with verification code
   */
  static async confirmSignUp(email: string, code: string) {
    try {
      const confirmInput: ConfirmSignUpInput = {
        username: email,
        confirmationCode: code,
      };

      await confirmSignUp(confirmInput);
      return { success: true };
    } catch (error) {
      console.error('Confirmation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Confirmation failed',
      };
    }
  }

  /**
   * Resend verification code
   */
  static async resendConfirmationCode(email: string) {
    try {
      const resendInput: ResendSignUpCodeInput = {
        username: email,
      };

      await resendSignUpCode(resendInput);
      return { success: true };
    } catch (error) {
      console.error('Resend code error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Resend failed',
      };
    }
  }

  /**
   * Sign in user
   */
  static async signIn({ email, password }: SignInData) {
    try {
      const signInInput: SignInInput = {
        username: email,
        password,
      };

      const result = await signIn(signInInput);
      return {
        success: true,
        isSignedIn: result.isSignedIn,
        nextStep: result.nextStep,
      };
    } catch (error) {
      console.error('Sign in error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign in failed',
      };
    }
  }

  /**
   * Sign out user
   */
  static async signOut() {
    try {
      await signOut();
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign out failed',
      };
    }
  }

  /**
   * Get current authenticated user
   */
  static async getCurrentUser(): Promise<UserProfile | null> {
    try {
      const user = await getCurrentUser();
      const userAttributes = await fetchUserAttributes();
      
      return {
        userId: user.userId,
        email: user.signInDetails?.loginId || userAttributes.email || '',
        name: userAttributes.name,
        phone: userAttributes.phone_number,
        emailVerified: userAttributes.email_verified === 'true',
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  static async isAuthenticated(): Promise<boolean> {
    try {
      const user = await getCurrentUser();
      return !!user;
    } catch (error) {
      return false;
    }
  }
}