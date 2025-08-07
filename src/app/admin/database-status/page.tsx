'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Database,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Server,
  Cloud,
  Settings
} from "lucide-react";
import Link from "next/link";
import { getDatabaseStatus } from '@/lib/database-config';
import { useAdminProducts } from '@/hooks/useAdminProducts';
import { useAdminOrders } from '@/hooks/useAdminOrders';

export default function DatabaseStatusPage() {
  const [dbStatus, setDbStatus] = useState<{
    environment: string;
    usingMockData: boolean;
    hasValidCredentials: boolean;
    region?: string;
    userPoolId?: string;
  } | null>(null);
  const [lastCheck, setLastCheck] = useState<string>('');

  // Test database connectivity by fetching data
  const { data: productsData, isLoading: productsLoading, error: productsError } = useAdminProducts();
  const { data: ordersData, isLoading: ordersLoading, error: ordersError } = useAdminOrders();

  useEffect(() => {
    const status = getDatabaseStatus();
    setDbStatus(status);
    setLastCheck(new Date().toLocaleString());
  }, []);

  const refreshStatus = () => {
    const status = getDatabaseStatus();
    setDbStatus(status);
    setLastCheck(new Date().toLocaleString());
  };

  const getStatusColor = (isHealthy: boolean) => {
    return isHealthy ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  const getStatusIcon = (isHealthy: boolean) => {
    return isHealthy ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />;
  };

  const productsWorking = !productsLoading && !productsError && productsData;
  const ordersWorking = !ordersLoading && !ordersError && ordersData;
  const databaseWorking = productsWorking && ordersWorking;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-6 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/admin" className="flex items-center space-x-2">
                <ShoppingBag className="h-8 w-8" />
                <span className="font-bold text-xl">iwishBag Admin</span>
              </Link>
              <span className="text-gray-400">&gt;</span>
              <span className="text-gray-600">Database Status</span>
            </div>
            <Button onClick={refreshStatus} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Status
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Overall Status */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Database className="h-6 w-6" />
              <CardTitle>Database Connectivity Status</CardTitle>
            </div>
            <CardDescription>
              Comprehensive audit of database connectivity and data flow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  {getStatusIcon(databaseWorking)}
                </div>
                <h3 className="font-semibold">Overall Status</h3>
                <Badge className={getStatusColor(databaseWorking)}>
                  {databaseWorking ? 'Connected' : 'Issues Detected'}
                </Badge>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <Cloud className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">Data Source</h3>
                <Badge variant="secondary">
                  {dbStatus?.usingMockData ? 'Mock Data' : 'Real Database'}
                </Badge>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <Server className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">Environment</h3>
                <Badge variant="outline">
                  {dbStatus?.environment || 'unknown'}
                </Badge>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t text-sm text-muted-foreground">
              Last checked: {lastCheck}
            </div>
          </CardContent>
        </Card>

        {/* Configuration Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>AWS Configuration</CardTitle>
              <CardDescription>Amazon Web Services database settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Credentials Valid:</span>
                  <Badge className={getStatusColor(dbStatus?.hasValidCredentials)}>
                    {dbStatus?.hasValidCredentials ? 'Yes' : 'No'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>AWS Region:</span>
                  <span className="font-mono text-sm">{dbStatus?.region || 'Not Set'}</span>
                </div>
                <div className="flex justify-between">
                  <span>User Pool ID:</span>
                  <span className="font-mono text-xs">{dbStatus?.userPoolId || 'Not Set'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Using Mock Data:</span>
                  <Badge variant={dbStatus?.usingMockData ? 'destructive' : 'default'}>
                    {dbStatus?.usingMockData ? 'Yes (Development)' : 'No'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Service Health</CardTitle>
              <CardDescription>Individual service connectivity tests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Products Service:</span>
                  <div className="flex items-center space-x-2">
                    {productsLoading ? (
                      <Badge variant="secondary">Loading...</Badge>
                    ) : (
                      <>
                        {getStatusIcon(productsWorking)}
                        <Badge className={getStatusColor(productsWorking)}>
                          {productsWorking ? 'Working' : 'Error'}
                        </Badge>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Orders Service:</span>
                  <div className="flex items-center space-x-2">
                    {ordersLoading ? (
                      <Badge variant="secondary">Loading...</Badge>
                    ) : (
                      <>
                        {getStatusIcon(ordersWorking)}
                        <Badge className={getStatusColor(ordersWorking)}>
                          {ordersWorking ? 'Working' : 'Error'}
                        </Badge>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Authentication:</span>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(!!dbStatus?.userPoolId)}
                    <Badge className={getStatusColor(!!dbStatus?.userPoolId)}>
                      {dbStatus?.userPoolId ? 'Configured' : 'Not Set'}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Data Summary</CardTitle>
            <CardDescription>Current data in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {productsData?.length || 0}
                </div>
                <div className="text-sm text-muted-foreground">Products</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {ordersData?.orders?.length || 0}
                </div>
                <div className="text-sm text-muted-foreground">Orders</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  ${(ordersData?.stats?.totalRevenue || 0).toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Revenue</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {ordersData?.stats?.totalCustomers || 0}
                </div>
                <div className="text-sm text-muted-foreground">Customers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common database management tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/admin/products">
                <Button variant="outline" className="w-full h-20 flex flex-col space-y-2">
                  <Database className="h-6 w-6" />
                  <span>View Products</span>
                </Button>
              </Link>
              
              <Link href="/admin/orders">
                <Button variant="outline" className="w-full h-20 flex flex-col space-y-2">
                  <ShoppingBag className="h-6 w-6" />
                  <span>View Orders</span>
                </Button>
              </Link>
              
              <Button 
                variant="outline" 
                className="w-full h-20 flex flex-col space-y-2"
                onClick={refreshStatus}
              >
                <RefreshCw className="h-6 w-6" />
                <span>Refresh Status</span>
              </Button>
              
              <Link href="/admin">
                <Button variant="outline" className="w-full h-20 flex flex-col space-y-2">
                  <Settings className="h-6 w-6" />
                  <span>Admin Dashboard</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Error Details */}
        {(productsError || ordersError) && (
          <Card className="mt-8 border-red-200">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                <CardTitle className="text-red-700">Error Details</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {productsError && (
                <div className="mb-4">
                  <h4 className="font-semibold text-red-700">Products Service Error:</h4>
                  <p className="text-sm text-red-600">{String(productsError)}</p>
                </div>
              )}
              {ordersError && (
                <div>
                  <h4 className="font-semibold text-red-700">Orders Service Error:</h4>
                  <p className="text-sm text-red-600">{String(ordersError)}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}