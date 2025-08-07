import { ENV_CONFIG } from './constants';

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

interface LogContext {
  userId?: string;
  sessionId?: string;
  requestId?: string;
  userAgent?: string;
  ip?: string;
  path?: string;
  method?: string;
  [key: string]: any;
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: LogContext;
  error?: Error;
  stack?: string;
}

class Logger {
  private static instance: Logger;
  private logBuffer: LogEntry[] = [];
  private readonly maxBufferSize = 100;

  private constructor() {
    // Flush logs periodically in production
    if (ENV_CONFIG.IS_PRODUCTION) {
      setInterval(() => this.flushLogs(), 30000); // Flush every 30 seconds
    }
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: LogContext,
    error?: Error
  ): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
      stack: error?.stack,
    };
  }

  private shouldLog(level: LogLevel): boolean {
    if (ENV_CONFIG.IS_DEVELOPMENT) {
      return true; // Log everything in development
    }

    // In production, only log warnings and errors
    return level === LogLevel.ERROR || level === LogLevel.WARN;
  }

  private formatLogMessage(entry: LogEntry): string {
    const { level, message, timestamp, context } = entry;
    let formatted = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    
    if (context) {
      formatted += ` | Context: ${JSON.stringify(context)}`;
    }
    
    if (entry.error) {
      formatted += ` | Error: ${entry.error.message}`;
      if (entry.stack) {
        formatted += ` | Stack: ${entry.stack}`;
      }
    }
    
    return formatted;
  }

  private logToConsole(entry: LogEntry): void {
    const formatted = this.formatLogMessage(entry);
    
    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(formatted);
        break;
      case LogLevel.WARN:
        console.warn(formatted);
        break;
      case LogLevel.INFO:
        console.info(formatted);
        break;
      case LogLevel.DEBUG:
        console.debug(formatted);
        break;
    }
  }

  private addToBuffer(entry: LogEntry): void {
    this.logBuffer.push(entry);
    
    // Keep buffer size manageable
    if (this.logBuffer.length > this.maxBufferSize) {
      this.logBuffer = this.logBuffer.slice(-this.maxBufferSize);
    }
  }

  private async sendToExternalService(entries: LogEntry[]): Promise<void> {
    // In production, you would send logs to an external service like:
    // - AWS CloudWatch
    // - Sentry
    // - LogRocket
    // - DataDog
    // - Custom logging endpoint

    try {
      if (ENV_CONFIG.IS_PRODUCTION) {
        // Example: Send to a logging endpoint
        await fetch('/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ logs: entries }),
        });
      }
    } catch (error) {
      console.error('Failed to send logs to external service:', error);
    }
  }

  private async flushLogs(): Promise<void> {
    if (this.logBuffer.length === 0) return;

    const logsToFlush = [...this.logBuffer];
    this.logBuffer = [];

    try {
      await this.sendToExternalService(logsToFlush);
    } catch (error) {
      console.error('Failed to flush logs:', error);
      // Put logs back in buffer for retry
      this.logBuffer.unshift(...logsToFlush);
    }
  }

  private log(level: LogLevel, message: string, context?: LogContext, error?: Error): void {
    if (!this.shouldLog(level)) return;

    const entry = this.createLogEntry(level, message, context, error);
    
    // Always log to console in development
    if (ENV_CONFIG.IS_DEVELOPMENT) {
      this.logToConsole(entry);
    }

    // Add to buffer for external logging
    this.addToBuffer(entry);

    // Immediate flush for critical errors
    if (level === LogLevel.ERROR && ENV_CONFIG.IS_PRODUCTION) {
      this.flushLogs().catch(console.error);
    }
  }

  error(message: string, context?: LogContext, error?: Error): void {
    this.log(LogLevel.ERROR, message, context, error);
  }

  warn(message: string, context?: LogContext): void {
    this.log(LogLevel.WARN, message, context);
  }

  info(message: string, context?: LogContext): void {
    this.log(LogLevel.INFO, message, context);
  }

  debug(message: string, context?: LogContext): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  // Helper methods for common use cases
  apiError(message: string, request: Request, error?: Error): void {
    const context: LogContext = {
      path: request.url,
      method: request.method,
      userAgent: request.headers.get('user-agent') || undefined,
      ip: request.headers.get('x-forwarded-for') || undefined,
    };
    this.error(message, context, error);
  }

  paymentError(message: string, paymentId: string, error?: Error): void {
    const context: LogContext = { paymentId };
    this.error(message, context, error);
  }

  orderError(message: string, orderId: string, error?: Error): void {
    const context: LogContext = { orderId };
    this.error(message, context, error);
  }

  userAction(message: string, userId: string, action: string): void {
    const context: LogContext = { userId, action };
    this.info(message, context);
  }

  // Manual flush method
  async flush(): Promise<void> {
    await this.flushLogs();
  }

  // Get current log buffer (for debugging)
  getLogBuffer(): LogEntry[] {
    return [...this.logBuffer];
  }

  // Clear log buffer
  clearBuffer(): void {
    this.logBuffer = [];
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Export helper functions for common use cases
export const logError = (message: string, context?: LogContext, error?: Error) => 
  logger.error(message, context, error);

export const logWarn = (message: string, context?: LogContext) => 
  logger.warn(message, context);

export const logInfo = (message: string, context?: LogContext) => 
  logger.info(message, context);

export const logDebug = (message: string, context?: LogContext) => 
  logger.debug(message, context);

// Specific logging helpers
export const logApiError = (message: string, request: Request, error?: Error) => 
  logger.apiError(message, request, error);

export const logPaymentError = (message: string, paymentId: string, error?: Error) => 
  logger.paymentError(message, paymentId, error);

export const logOrderError = (message: string, orderId: string, error?: Error) => 
  logger.orderError(message, orderId, error);

export const logUserAction = (message: string, userId: string, action: string) => 
  logger.userAction(message, userId, action);

// Error boundary helper
export const logReactError = (error: Error, errorInfo: { componentStack: string }) => {
  logger.error('React component error', {
    componentStack: errorInfo.componentStack,
  }, error);
};

// Performance monitoring helper
export const logPerformance = (operation: string, duration: number, context?: LogContext) => {
  const enhancedContext = { ...context, duration, operation };
  
  if (duration > 1000) { // Log slow operations
    logger.warn(`Slow operation detected: ${operation}`, enhancedContext);
  } else {
    logger.debug(`Operation completed: ${operation}`, enhancedContext);
  }
};

// Database operation logging
export const logDatabaseOperation = (operation: string, table: string, duration: number, error?: Error) => {
  const context: LogContext = { operation, table, duration };
  
  if (error) {
    logger.error(`Database operation failed: ${operation}`, context, error);
  } else if (duration > 500) {
    logger.warn(`Slow database operation: ${operation}`, context);
  } else {
    logger.debug(`Database operation completed: ${operation}`, context);
  }
};