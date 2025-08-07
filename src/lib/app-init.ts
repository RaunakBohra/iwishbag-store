// Application initialization and configuration validation
import { validateDatabaseConnection, getDatabaseStatus } from './database-config';

let isInitialized = false;

export const initializeApp = () => {
  if (isInitialized) {
    return;
  }

  try {
    console.log('🚀 Initializing iwishBag Store...');
    
    // Validate database connection
    validateDatabaseConnection();
    
    // Log database status
    const dbStatus = getDatabaseStatus();
    console.log('📊 Database Status:', {
      environment: dbStatus.environment,
      usingMockData: dbStatus.usingMockData,
      region: dbStatus.region,
    });

    // Additional initialization steps can go here
    // - Initialize analytics
    // - Setup error tracking  
    // - Configure logging
    // - Validate external services
    
    isInitialized = true;
    console.log('✅ Application initialized successfully');
    
  } catch (error) {
    console.error('❌ Application initialization failed:', error);
    
    // In production, we might want to exit the process
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    
    throw error;
  }
};

export const getAppStatus = () => {
  return {
    initialized: isInitialized,
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  };
};