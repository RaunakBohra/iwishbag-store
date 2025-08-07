'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Search, 
  Eye,
  Edit,
  MoreVertical,
  Package,
  Truck,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  Download,
  RefreshCw,
  Loader2,
  X,
  XCircle
} from "lucide-react";
import Link from "next/link";
import { useAdminOrders, useUpdateOrder, parseOrderItems, parseShippingAddress } from '@/hooks/useAdminOrders';

const statusOptions = ["All", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"];
const paymentStatusOptions = ["All", "pending", "paid", "failed", "refunded"];

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState("All");

  // Fetch real data from database
  const { data, isLoading, error } = useAdminOrders({
    status: selectedStatus,
    paymentStatus: selectedPaymentStatus,
    search: searchQuery,
  });

  const orders = data?.orders || [];
  const stats = data?.stats;

  const updateOrderMutation = useUpdateOrder();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-blue-100 text-blue-800";
      case "processing": return "bg-orange-100 text-orange-800";
      case "shipped": return "bg-purple-100 text-purple-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "refunded": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      case "refunded": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-4 w-4" />;
      case "confirmed": return <CheckCircle className="h-4 w-4" />;
      case "processing": return <Package className="h-4 w-4" />;
      case "shipped": return <Truck className="h-4 w-4" />;
      case "delivered": return <CheckCircle className="h-4 w-4" />;
      case "cancelled": return <X className="h-4 w-4" />;
      case "refunded": return <DollarSign className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderMutation.mutateAsync({
        orderId,
        status: newStatus,
      });
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
          <p>Error loading orders. Please try again.</p>
        </div>
      </div>
    );
  }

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
              <span className="text-gray-600">Orders</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{stats?.totalOrders || 0}</p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">{stats?.pendingOrders || 0}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Processing</p>
                  <p className="text-2xl font-bold">{stats?.processingOrders || 0}</p>
                </div>
                <Package className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Shipped</p>
                  <p className="text-2xl font-bold">{stats?.shippedOrders || 0}</p>
                </div>
                <Truck className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Delivered</p>
                  <p className="text-2xl font-bold">{stats?.deliveredOrders || 0}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                  <p className="text-2xl font-bold">${(stats?.totalRevenue || 0).toLocaleString()}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by order #, customer email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <select 
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>Status: {status}</option>
                ))}
              </select>
              
              <select 
                value={selectedPaymentStatus}
                onChange={(e) => setSelectedPaymentStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {paymentStatusOptions.map(status => (
                  <option key={status} value={status}>Payment: {status}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle>Orders ({orders.length})</CardTitle>
            <CardDescription>Manage and track customer orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.map((order) => {
                const orderItems = parseOrderItems(order.items);
                const shippingAddress = parseShippingAddress(order.shippingAddress);
                
                return (
                  <div key={order.id} className="border rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                          {getStatusIcon(order.status)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold text-lg">#{order.orderNumber}</h3>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                            <Badge className={getPaymentStatusColor(order.paymentStatus || 'pending')}>
                              {order.paymentStatus || 'pending'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">{order.customerEmail}</p>
                          <p className="text-sm text-muted-foreground">{order.customerName || 'Unknown Customer'}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {/* Order Details */}
                      <div>
                        <h4 className="font-semibold mb-2">Order Details</h4>
                        <div className="space-y-1 text-sm">
                          <div>Total: <strong>${order.total}</strong></div>
                          <div>Subtotal: <strong>${order.subtotal}</strong></div>
                          <div>Tax: <strong>${order.tax}</strong></div>
                          <div>Shipping: <strong>${order.shipping}</strong></div>
                          <div>Items: <strong>{orderItems.length}</strong></div>
                        </div>
                      </div>

                      {/* Items */}
                      <div>
                        <h4 className="font-semibold mb-2">Items</h4>
                        <div className="space-y-1 text-sm">
                          {orderItems.slice(0, 3).map((item, index) => (
                            <div key={index} className="truncate">
                              {item.quantity}x {item.productName}
                            </div>
                          ))}
                          {orderItems.length > 3 && (
                            <div className="text-muted-foreground">
                              +{orderItems.length - 3} more items
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Shipping */}
                      <div>
                        <h4 className="font-semibold mb-2">Shipping</h4>
                        <div className="space-y-1 text-sm">
                          {shippingAddress ? (
                            <>
                              <div>{shippingAddress.fullName}</div>
                              <div>{shippingAddress.city}, {shippingAddress.state}</div>
                              <div>{shippingAddress.country}</div>
                              {order.trackingNumber && (
                                <div>Track: <strong>{order.trackingNumber}</strong></div>
                              )}
                            </>
                          ) : (
                            <div>Address not available</div>
                          )}
                        </div>
                      </div>

                      {/* Dates & Status */}
                      <div>
                        <h4 className="font-semibold mb-2">Timeline</h4>
                        <div className="space-y-1 text-sm">
                          <div>Created: {new Date(order.createdAt).toLocaleDateString()}</div>
                          <div>Updated: {new Date(order.updatedAt).toLocaleDateString()}</div>
                          {order.deliveredAt && (
                            <div>Delivered: {new Date(order.deliveredAt).toLocaleDateString()}</div>
                          )}
                          <div>Status: <strong>{order.status}</strong></div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={updateOrderMutation.isPending}
                      >
                        {statusOptions.slice(1).map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button size="sm" variant="outline">
                        <Package className="h-4 w-4 mr-2" />
                        Update Tracking
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {orders.length === 0 && (
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || selectedStatus !== 'All' || selectedPaymentStatus !== 'All' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Orders will appear here when customers place them'
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}