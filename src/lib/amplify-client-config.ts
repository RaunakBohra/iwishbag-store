// Simplified client-side configuration to avoid SSR issues

export const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: process.env.NEXT_PUBLIC_AWS_USER_POOLS_ID || 'ap-southeast-1_N5TlPBK0G',
      userPoolClientId: process.env.NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID || '6meqo9u1ffrn8vdf53idit9aq1',
      region: process.env.NEXT_PUBLIC_AWS_REGION || 'ap-southeast-1',
      loginWith: {
        email: true,
      },
      signUpVerificationMethod: 'code' as const,
      userAttributes: {
        email: {
          required: true,
        },
        name: {
          required: true,
        },
        phone_number: {
          required: false,
        },
      },
      allowGuestAccess: true,
      passwordFormat: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireNumbers: true,
        requireSpecialCharacters: false,
      },
    },
  },
  API: {
    REST: {
      iwishbag: {
        endpoint: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
        region: process.env.NEXT_PUBLIC_AWS_REGION || 'ap-southeast-1',
      },
    },
  },
};

// Initialize Amplify only on client side
export const initializeAmplify = () => {
  if (typeof window !== 'undefined') {
    try {
      // Dynamically import Amplify to avoid SSR issues
      import('aws-amplify').then(({ Amplify }) => {
        Amplify.configure(amplifyConfig, { ssr: true });
        console.log('✅ Client-side Amplify configured successfully');
      }).catch((error) => {
        console.error('❌ Failed to configure client-side Amplify:', error);
      });
    } catch (error) {
      console.error('❌ Failed to initialize Amplify:', error);
    }
  }
};

export default amplifyConfig;