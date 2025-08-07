'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ShoppingBag, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Package,
  ShoppingCart,
  Eye,
  RefreshCw,
  Download,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Clock
} from "lucide-react";
import Link from "next/link";

// Mock analytics data
const analyticsData = {
  overview: {
    totalRevenue: 125430.50,
    revenueChange: 12.5,
    totalOrders: 1834,
    ordersChange: 8.2,
    totalCustomers: 542,
    customersChange: 15.3,
    avgOrderValue: 68.34,
    avgOrderChange: -2.1,
    conversionRate: 3.2,
    conversionChange: 0.5
  },
  revenueData: [
    { month: 'Jan', revenue: 45230, orders: 234, customers: 156 },
    { month: 'Feb', revenue: 52340, orders: 287, customers: 189 },
    { month: 'Mar', revenue: 48560, orders: 267, customers: 178 },
    { month: 'Apr', revenue: 61230, orders: 324, customers: 212 },
    { month: 'May', revenue: 58940, orders: 298, customers: 201 },
    { month: 'Jun', revenue: 67890, orders: 356, customers: 245 }
  ],
  topProducts: [
    { name: 'Premium Wireless Headphones', sales: 145, revenue: 28980, growth: 15.2 },
    { name: 'Smart Fitness Watch', sales: 89, revenue: 26697, growth: 8.7 },
    { name: 'Bluetooth Speaker', sales: 134, revenue: 10716, growth: -5.3 },
    { name: 'Eco-Friendly Water Bottle', sales: 234, revenue: 5848, growth: 22.1 },
    { name: 'Leather Laptop Bag', sales: 67, revenue: 6029, growth: 3.4 }
  ],
  customerMetrics: {
    newCustomers: 89,
    returningCustomers: 453,
    customerRetentionRate: 76.8,
    averageLifetimeValue: 234.56,
    churnRate: 3.2
  },
  trafficSources: [
    { source: 'Organic Search', visitors: 12543, percentage: 45.2, conversion: 3.8 },
    { source: 'Direct', visitors: 8976, percentage: 32.4, conversion: 4.2 },
    { source: 'Social Media', visitors: 3421, percentage: 12.3, conversion: 2.1 },
    { source: 'Email Marketing', visitors: 1876, percentage: 6.8, conversion: 6.5 },
    { source: 'Paid Ads', visitors: 932, percentage: 3.3, conversion: 1.9 }
  ]
};

const timeRanges = ['7 days', '30 days', '90 days', '1 year'];

export default function AnalyticsPage() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('30 days');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value}%`;
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getChangeIcon = (change: number) => {
    return change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />;
  };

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
              <span className="text-gray-600">Analytics</span>
            </div>
            <div className="flex items-center space-x-2">
              <select 
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {timeRanges.map(range => (
                  <option key={range} value={range}>{range}</option>
                ))}
              </select>
              <Button variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Key Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(analyticsData.overview.totalRevenue)}</p>
                  <div className={`flex items-center text-sm ${getChangeColor(analyticsData.overview.revenueChange)}`}>
                    {getChangeIcon(analyticsData.overview.revenueChange)}
                    <span className="ml-1">{formatPercentage(analyticsData.overview.revenueChange)}</span>
                  </div>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{analyticsData.overview.totalOrders.toLocaleString()}</p>
                  <div className={`flex items-center text-sm ${getChangeColor(analyticsData.overview.ordersChange)}`}>
                    {getChangeIcon(analyticsData.overview.ordersChange)}
                    <span className="ml-1">{formatPercentage(analyticsData.overview.ordersChange)}</span>
                  </div>
                </div>
                <ShoppingCart className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Customers</p>
                  <p className="text-2xl font-bold">{analyticsData.overview.totalCustomers}</p>
                  <div className={`flex items-center text-sm ${getChangeColor(analyticsData.overview.customersChange)}`}>
                    {getChangeIcon(analyticsData.overview.customersChange)}
                    <span className="ml-1">{formatPercentage(analyticsData.overview.customersChange)}</span>
                  </div>
                </div>
                <Users className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Order Value</p>
                  <p className="text-2xl font-bold">{formatCurrency(analyticsData.overview.avgOrderValue)}</p>
                  <div className={`flex items-center text-sm ${getChangeColor(analyticsData.overview.avgOrderChange)}`}>
                    {getChangeIcon(analyticsData.overview.avgOrderChange)}
                    <span className="ml-1">{formatPercentage(analyticsData.overview.avgOrderChange)}</span>
                  </div>
                </div>
                <Target className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversion Rate</p>
                  <p className="text-2xl font-bold">{analyticsData.overview.conversionRate}%</p>
                  <div className={`flex items-center text-sm ${getChangeColor(analyticsData.overview.conversionChange)}`}>
                    {getChangeIcon(analyticsData.overview.conversionChange)}
                    <span className="ml-1">{formatPercentage(analyticsData.overview.conversionChange)}</span>
                  </div>
                </div>
                <Activity className="h-8 w-8 text-indigo-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Revenue Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Revenue Trends
              </CardTitle>
              <CardDescription>Monthly revenue and order trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Revenue Chart</p>
                  <p className="text-sm text-gray-400">Interactive chart would be rendered here</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(67890)}</p>
                  <p className="text-sm text-muted-foreground">This Month</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatCurrency(58940)}</p>
                  <p className="text-sm text-muted-foreground">Last Month</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">+15.2%</p>
                  <p className="text-sm text-muted-foreground">Growth</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Traffic Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2" />
                Traffic Sources
              </CardTitle>
              <CardDescription>Where your customers come from</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.trafficSources.map((source, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full bg-blue-500" style={{
                        backgroundColor: `hsl(${index * 72}, 70%, 50%)`
                      }}></div>
                      <div>
                        <p className="font-medium">{source.source}</p>
                        <p className="text-sm text-muted-foreground">{source.visitors.toLocaleString()} visitors</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{source.percentage}%</p>
                      <p className="text-sm text-muted-foreground">{source.conversion}% conv.</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="h-5 w-5 mr-2" />
                Top Performing Products
              </CardTitle>
              <CardDescription>Best selling products by revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.sales} sales</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatCurrency(product.revenue)}</p>
                      <div className={`text-sm flex items-center ${getChangeColor(product.growth)}`}>
                        {getChangeIcon(product.growth)}
                        <span className="ml-1">{formatPercentage(product.growth)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Customer Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Customer Insights
              </CardTitle>
              <CardDescription>Customer behavior and retention metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{analyticsData.customerMetrics.newCustomers}</p>
                    <p className="text-sm text-muted-foreground">New Customers</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{analyticsData.customerMetrics.returningCustomers}</p>
                    <p className="text-sm text-muted-foreground">Returning Customers</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Customer Retention Rate</span>
                    <span className="text-sm font-medium">{analyticsData.customerMetrics.customerRetentionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${analyticsData.customerMetrics.customerRetentionRate}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Average Lifetime Value</span>
                    <span className="text-sm font-medium">{formatCurrency(analyticsData.customerMetrics.averageLifetimeValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Churn Rate</span>
                    <span className="text-sm font-medium text-red-600">{analyticsData.customerMetrics.churnRate}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Insights */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Eye className="h-5 w-5 mr-2" />
              Quick Insights & Recommendations
            </CardTitle>
            <CardDescription>AI-powered insights to grow your business</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 rounded-lg">
                <div className="flex items-center mb-2">
                  <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                  <span className="font-semibold text-green-800">Revenue Growth</span>
                </div>
                <p className="text-sm text-green-700">
                  Revenue is up 12.5% this month. Consider increasing marketing spend on high-performing channels.
                </p>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg">
                <div className="flex items-center mb-2">
                  <Users className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="font-semibold text-blue-800">Customer Retention</span>
                </div>
                <p className="text-sm text-blue-700">
                  76.8% retention rate is above industry average. Focus on converting new customers to repeat buyers.
                </p>
              </div>

              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 rounded-lg">
                <div className="flex items-center mb-2">
                  <Package className="h-5 w-5 text-orange-600 mr-2" />
                  <span className="font-semibold text-orange-800">Product Performance</span>
                </div>
                <p className="text-sm text-orange-700">
                  Premium Wireless Headphones show 15.2% growth. Consider expanding this product line.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}