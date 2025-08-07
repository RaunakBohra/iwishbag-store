'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Search, 
  Filter,
  Eye,
  Edit,
  MoreVertical,
  Users,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  Package,
  Star,
  UserPlus,
  Download,
  RefreshCw,
  Shield,
  AlertCircle
} from "lucide-react";
import Link from "next/link";

// Mock customer data
const customers = [
  {
    id: "CUST-001",
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+1 (555) 123-4567",
    address: "123 Main St, New York, NY 10001",
    joinDate: "2024-01-15",
    lastOrder: "2025-01-15",
    totalOrders: 12,
    totalSpent: 2456.78,
    averageOrder: 204.73,
    status: "Active",
    tier: "Gold",
    notes: "VIP customer, prefers express shipping"
  },
  {
    id: "CUST-002",
    name: "Jane Smith",
    email: "jane.smith@email.com",
    phone: "+1 (555) 987-6543",
    address: "456 Oak Ave, Los Angeles, CA 90210",
    joinDate: "2024-02-20",
    lastOrder: "2025-01-14",
    totalOrders: 8,
    totalSpent: 1234.56,
    averageOrder: 154.32,
    status: "Active",
    tier: "Silver",
    notes: "Frequent returns, handle with care"
  },
  {
    id: "CUST-003",
    name: "Bob Johnson",
    email: "bob.johnson@email.com",
    phone: "+1 (555) 456-7890",
    address: "789 Pine St, Chicago, IL 60601",
    joinDate: "2023-11-10",
    lastOrder: "2025-01-12",
    totalOrders: 25,
    totalSpent: 4567.89,
    averageOrder: 182.72,
    status: "Active",
    tier: "Platinum",
    notes: "Bulk buyer, eligible for wholesale pricing"
  },
  {
    id: "CUST-004",
    name: "Alice Brown",
    email: "alice.brown@email.com",
    phone: "+1 (555) 234-5678",
    address: "321 Elm St, Miami, FL 33101",
    joinDate: "2024-05-03",
    lastOrder: "2024-12-20",
    totalOrders: 3,
    totalSpent: 256.47,
    averageOrder: 85.49,
    status: "Inactive",
    tier: "Bronze",
    notes: "New customer, potential for growth"
  },
  {
    id: "CUST-005",
    name: "Charlie Wilson",
    email: "charlie.wilson@email.com",
    phone: "+1 (555) 345-6789",
    address: "654 Maple Ave, Seattle, WA 98101",
    joinDate: "2024-03-15",
    lastOrder: "2024-11-30",
    totalOrders: 6,
    totalSpent: 789.12,
    averageOrder: 131.52,
    status: "At Risk",
    tier: "Bronze",
    notes: "Haven't ordered in 2 months"
  }
];

const statusOptions = ["All", "Active", "Inactive", "At Risk"];
const tierOptions = ["All", "Bronze", "Silver", "Gold", "Platinum"];

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedTier, setSelectedTier] = useState("All");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = selectedStatus === "All" || customer.status === selectedStatus;
    const matchesTier = selectedTier === "All" || customer.tier === selectedTier;
    
    return matchesSearch && matchesStatus && matchesTier;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Inactive": return "bg-gray-100 text-gray-800";
      case "At Risk": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Bronze": return "bg-amber-100 text-amber-800";
      case "Silver": return "bg-gray-100 text-gray-800";
      case "Gold": return "bg-yellow-100 text-yellow-800";
      case "Platinum": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case "Platinum": return "💎";
      case "Gold": return "🥇";
      case "Silver": return "🥈";
      case "Bronze": return "🥉";
      default: return "👤";
    }
  };

  // Calculate stats
  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === "Active").length;
  const totalRevenue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
  const averageOrderValue = customers.reduce((sum, customer) => sum + customer.averageOrder, 0) / customers.length;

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
              <span className="text-gray-600">Customers</span>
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
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Customer
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Customers</p>
                  <p className="text-2xl font-bold">{totalCustomers}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Customers</p>
                  <p className="text-2xl font-bold">{activeCustomers}</p>
                  <p className="text-xs text-green-600">
                    {((activeCustomers / totalCustomers) * 100).toFixed(1)}% active rate
                  </p>
                </div>
                <Shield className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Order Value</p>
                  <p className="text-2xl font-bold">${averageOrderValue.toFixed(2)}</p>
                </div>
                <Package className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search customers..."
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
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {tierOptions.map(tier => (
                    <option key={tier} value={tier}>Tier: {tier}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  List
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customers Display */}
        <Card>
          <CardHeader>
            <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
            <CardDescription>Manage customer relationships and data</CardDescription>
          </CardHeader>
          <CardContent>
            {viewMode === 'list' ? (
              <div className="space-y-4">
                {filteredCustomers.map((customer) => (
                  <div key={customer.id} className="border rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                          <span className="text-xl">{getTierIcon(customer.tier)}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{customer.name}</h3>
                          <p className="text-sm text-muted-foreground">{customer.id}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={getStatusColor(customer.status)}>
                              {customer.status}
                            </Badge>
                            <Badge className={getTierColor(customer.tier)}>
                              {customer.tier}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Mail className="h-4 w-4" />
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
                      {/* Contact Info */}
                      <div>
                        <h4 className="font-semibold mb-2">Contact</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>{customer.email}</span>
                          </div>
                          <div className="flex items-center">
                            <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>{customer.phone}</span>
                          </div>
                          <div className="flex items-start">
                            <MapPin className="h-4 w-4 mr-2 text-muted-foreground mt-0.5" />
                            <span className="text-xs">{customer.address}</span>
                          </div>
                        </div>
                      </div>

                      {/* Order Stats */}
                      <div>
                        <h4 className="font-semibold mb-2">Order History</h4>
                        <div className="space-y-1 text-sm">
                          <div>Total Orders: <strong>{customer.totalOrders}</strong></div>
                          <div>Total Spent: <strong>${customer.totalSpent.toFixed(2)}</strong></div>
                          <div>Average Order: <strong>${customer.averageOrder.toFixed(2)}</strong></div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div>
                        <h4 className="font-semibold mb-2">Timeline</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>Joined: {customer.joinDate}</span>
                          </div>
                          <div className="flex items-center">
                            <Package className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>Last Order: {customer.lastOrder}</span>
                          </div>
                        </div>
                      </div>

                      {/* Notes */}
                      <div>
                        <h4 className="font-semibold mb-2">Notes</h4>
                        <p className="text-sm text-muted-foreground">{customer.notes}</p>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                      <Button size="sm" variant="outline">
                        <Mail className="h-4 w-4 mr-2" />
                        Send Email
                      </Button>
                      <Button size="sm" variant="outline">
                        <Package className="h-4 w-4 mr-2" />
                        View Orders
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                      {customer.status === "At Risk" && (
                        <Button size="sm" variant="outline" className="text-yellow-600">
                          <AlertCircle className="h-4 w-4 mr-2" />
                          Follow Up
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCustomers.map((customer) => (
                  <Card key={customer.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                          <span className="text-xl">{getTierIcon(customer.tier)}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{customer.name}</h3>
                          <p className="text-sm text-muted-foreground">{customer.id}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <Badge className={getStatusColor(customer.status)}>
                          {customer.status}
                        </Badge>
                        <Badge className={getTierColor(customer.tier)}>
                          {customer.tier}
                        </Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm">
                          <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="truncate">{customer.email}</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Package className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>{customer.totalOrders} orders</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>${customer.totalSpent.toFixed(2)} total</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm" className="flex-1">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="flex-1">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="flex-1">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {filteredCustomers.length === 0 && (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No customers found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your search or filter criteria</p>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add New Customer
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}