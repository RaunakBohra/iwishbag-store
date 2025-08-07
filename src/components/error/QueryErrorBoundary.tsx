'use client';

import React, { ReactNode } from 'react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import ErrorBoundary from './ErrorBoundary';

interface QueryErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

const QueryErrorBoundary = ({ children, fallback }: QueryErrorBoundaryProps) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          fallback={fallback}
          onReset={reset}
          showDetails={process.env.NODE_ENV === 'development'}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};

export default QueryErrorBoundary;