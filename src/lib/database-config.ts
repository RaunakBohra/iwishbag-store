// Database configuration and environment validation

export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

// Check if all required database environment variables are present
export const hasValidDatabaseCredentials = () => {
  const requiredEnvVars = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
    'NEXT_PUBLIC_AWS_REGION',
    'NEXT_PUBLIC_AWS_USER_POOLS_ID',
    'NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID'
  ];

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing);
    return false;
  }

  // Check if credentials are placeholder values
  const placeholders = [
    'your_aws_access_key_here',
    'your_aws_secret_key_here',
    'your-region-here'
  ];

  const hasPlaceholders = placeholders.some(placeholder => 
    process.env.AWS_ACCESS_KEY_ID?.includes(placeholder) ||
    process.env.AWS_SECRET_ACCESS_KEY?.includes(placeholder) ||
    process.env.AWS_REGION?.includes(placeholder)
  );

  if (hasPlaceholders) {
    console.error('❌ Environment variables contain placeholder values');
    return false;
  }

  return true;
};

// Should use mock data (only in development with invalid credentials)
export const shouldUseMockData = () => {
  if (isProduction) {
    // Never use mock data in production
    return false;
  }

  if (isDevelopment) {
    // In development, use mock data only if credentials are invalid
    return !hasValidDatabaseCredentials();
  }

  return false;
};

// Validate database connection on startup
export const validateDatabaseConnection = () => {
  console.log('🔍 Validating database connection...');
  
  if (isProduction && !hasValidDatabaseCredentials()) {
    throw new Error('❌ Production deployment requires valid AWS credentials');
  }

  if (shouldUseMockData()) {
    console.warn('⚠️  Using mock data due to invalid AWS credentials (development only)');
  } else {
    console.log('✅ Using real AWS database');
  }
};

// Database status for admin dashboard
export const getDatabaseStatus = () => {
  return {
    environment: process.env.NODE_ENV,
    usingMockData: shouldUseMockData(),
    hasValidCredentials: hasValidDatabaseCredentials(),
    region: process.env.AWS_REGION,
    userPoolId: process.env.NEXT_PUBLIC_AWS_USER_POOLS_ID,
  };
};