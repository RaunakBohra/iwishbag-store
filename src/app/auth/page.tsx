'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import SignInForm from '@/components/auth/SignInForm';
import SignUpForm from '@/components/auth/SignUpForm';
import ConfirmSignUpForm from '@/components/auth/ConfirmSignUpForm';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

type AuthStep = 'signin' | 'signup' | 'confirm';

export default function AuthPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<AuthStep>('signin');
  const [emailToConfirm, setEmailToConfirm] = useState('');

  const handleSignInSuccess = () => {
    router.push('/');
  };

  const handleSignUpSuccess = (email: string) => {
    setEmailToConfirm(email);
    setCurrentStep('confirm');
  };

  const handleConfirmSuccess = () => {
    setCurrentStep('signin');
  };

  const renderCurrentForm = () => {
    switch (currentStep) {
      case 'signin':
        return (
          <SignInForm
            onSuccess={handleSignInSuccess}
            onSwitchToSignUp={() => setCurrentStep('signup')}
          />
        );
      case 'signup':
        return (
          <SignUpForm
            onSuccess={handleSignUpSuccess}
            onSwitchToSignIn={() => setCurrentStep('signin')}
          />
        );
      case 'confirm':
        return (
          <ConfirmSignUpForm
            email={emailToConfirm}
            onSuccess={handleConfirmSuccess}
            onBack={() => setCurrentStep('signup')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-6 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <ShoppingBag className="h-8 w-8" />
              <span className="font-bold text-xl">iwishBag</span>
            </Link>
            <Link 
              href="/"
              className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {renderCurrentForm()}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t py-6">
        <div className="container mx-auto px-6 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            By signing up, you agree to our{' '}
            <Link href="/terms" className="text-blue-600 hover:text-blue-700 hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-blue-600 hover:text-blue-700 hover:underline">
              Privacy Policy
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}