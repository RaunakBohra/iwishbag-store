// Authentication Email Integration
// Handles automatic email sending for user auth events

import { emailService, type AuthEmailData } from './email';
import { logInfo, logError } from './logger';

export class AuthEmailService {
  /**
   * Send welcome email to new users
   */
  static async sendWelcomeEmail(userEmail: string, userName?: string): Promise<void> {
    try {
      const emailData: AuthEmailData = {
        recipientEmail: userEmail,
        recipientName: userName,
      };

      const result = await emailService.sendWelcomeEmail(emailData);
      
      if (result.success) {
        logInfo('Welcome email sent', { userEmail, userName });
      } else {
        logError(`Failed to send welcome email: ${result.error}`, undefined, { userEmail });
      }
    } catch (error) {
      logError('Error sending welcome email', error as Error, { userEmail });
    }
  }

  /**
   * Send account verification email
   */
  static async sendVerificationEmail(
    userEmail: string, 
    verificationCode: string,
    userName?: string
  ): Promise<void> {
    try {
      const emailData: AuthEmailData = {
        recipientEmail: userEmail,
        recipientName: userName,
        verificationCode,
      };

      const result = await emailService.sendAccountVerification(emailData);
      
      if (result.success) {
        logInfo('Verification email sent', { userEmail, userName });
      } else {
        logError(`Failed to send verification email: ${result.error}`, undefined, { userEmail });
      }
    } catch (error) {
      logError('Error sending verification email', error as Error, { userEmail });
    }
  }

  /**
   * Send password reset email
   */
  static async sendPasswordResetEmail(
    userEmail: string, 
    resetToken: string,
    resetUrl: string,
    userName?: string
  ): Promise<void> {
    try {
      const emailData: AuthEmailData = {
        recipientEmail: userEmail,
        recipientName: userName,
        resetToken,
        resetUrl,
      };

      const result = await emailService.sendPasswordReset(emailData);
      
      if (result.success) {
        logInfo('Password reset email sent', { userEmail, userName });
      } else {
        logError(`Failed to send password reset email: ${result.error}`, undefined, { userEmail });
      }
    } catch (error) {
      logError('Error sending password reset email', error as Error, { userEmail });
    }
  }
}

// Utility functions for easy integration
export const sendWelcomeEmail = (email: string, name?: string) => 
  AuthEmailService.sendWelcomeEmail(email, name);

export const sendVerificationEmail = (email: string, code: string, name?: string) =>
  AuthEmailService.sendVerificationEmail(email, code, name);

export const sendPasswordResetEmail = (email: string, token: string, url: string, name?: string) =>
  AuthEmailService.sendPasswordResetEmail(email, token, url, name);

// Integration hooks for auth events
export const onUserRegistered = (userEmail: string, userName?: string) => {
  // Send welcome email asynchronously
  AuthEmailService.sendWelcomeEmail(userEmail, userName).catch((error) => {
    logError('Failed to send welcome email on user registration', error, { userEmail });
  });
};

export const onVerificationRequired = (userEmail: string, verificationCode: string, userName?: string) => {
  // Send verification email asynchronously
  AuthEmailService.sendVerificationEmail(userEmail, verificationCode, userName).catch((error) => {
    logError('Failed to send verification email', error, { userEmail });
  });
};

export const onPasswordResetRequested = (
  userEmail: string, 
  resetToken: string, 
  resetUrl: string, 
  userName?: string
) => {
  // Send password reset email asynchronously
  AuthEmailService.sendPasswordResetEmail(userEmail, resetToken, resetUrl, userName).catch((error) => {
    logError('Failed to send password reset email', error, { userEmail });
  });
};