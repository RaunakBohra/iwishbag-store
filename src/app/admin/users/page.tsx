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
  Shield,
  UserPlus,
  UserX,
  Settings,
  Mail,
  Phone,
  Calendar,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Crown,
  Download,
  RefreshCw
} from "lucide-react";
import Link from "next/link";

// Mock users data (admin users, not customers)
const users = [
  {
    id: "USER-001",
    name: "Sarah Johnson",
    email: "sarah.johnson@iwishbag.com",
    role: "Super Admin",
    status: "Active",
    lastLogin: "2025-01-15 14:30",
    loginCount: 1245,
    createdAt: "2023-06-01",
    permissions: ["all"],
    department: "Management",
    phone: "+1 (555) 123-4567",
    avatar: null
  },
  {
    id: "USER-002",
    name: "Michael Chen",
    email: "michael.chen@iwishbag.com",
    role: "Admin",
    status: "Active",
    lastLogin: "2025-01-15 09:15",
    loginCount: 892,
    createdAt: "2023-08-15",
    permissions: ["products", "orders", "customers", "analytics"],
    department: "Operations",
    phone: "+1 (555) 987-6543",
    avatar: null
  },
  {
    id: "USER-003",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@iwishbag.com",
    role: "Manager",
    status: "Active",
    lastLogin: "2025-01-14 16:45",
    loginCount: 456,
    createdAt: "2024-02-20",
    permissions: ["products", "inventory", "orders"],
    department: "Inventory",
    phone: "+1 (555) 456-7890",
    avatar: null
  },
  {
    id: "USER-004",
    name: "David Park",
    email: "david.park@iwishbag.com",
    role: "Support",
    status: "Active",
    lastLogin: "2025-01-15 11:20",
    loginCount: 234,
    createdAt: "2024-05-10",
    permissions: ["customers", "orders"],
    department: "Customer Service",
    phone: "+1 (555) 234-5678",
    avatar: null
  },
  {
    id: "USER-005",
    name: "Lisa Wang",
    email: "lisa.wang@iwishbag.com",
    role: "Analyst",
    status: "Inactive",
    lastLogin: "2024-12-20 13:30",
    loginCount: 89,
    createdAt: "2024-09-01",
    permissions: ["analytics", "reports"],
    department: "Analytics",
    phone: "+1 (555) 345-6789",
    avatar: null
  }
];

const roles = ["All", "Super Admin", "Admin", "Manager", "Support", "Analyst"];
const statusOptions = ["All", "Active", "Inactive", "Pending"];
const departments = ["All", "Management", "Operations", "Inventory", "Customer Service", "Analytics", "Marketing"];

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = selectedRole === "All" || user.role === selectedRole;
    const matchesStatus = selectedStatus === "All" || user.status === selectedStatus;
    const matchesDepartment = selectedDepartment === "All" || user.department === selectedDepartment;
    
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Inactive": return "bg-gray-100 text-gray-800";
      case "Pending": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Super Admin": return "bg-purple-100 text-purple-800";
      case "Admin": return "bg-blue-100 text-blue-800";
      case "Manager": return "bg-indigo-100 text-indigo-800";
      case "Support": return "bg-green-100 text-green-800";
      case "Analyst": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Super Admin": return <Crown className="h-4 w-4" />;
      case "Admin": return <Shield className="h-4 w-4" />;
      case "Manager": return <Settings className="h-4 w-4" />;
      case "Support": return <Users className="h-4 w-4" />;
      case "Analyst": return <Activity className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Active": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "Inactive": return <UserX className="h-4 w-4 text-gray-600" />;
      case "Pending": return <Clock className="h-4 w-4 text-yellow-600" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  // Calculate stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === "Active").length;
  const adminUsers = users.filter(u => u.role === "Admin" || u.role === "Super Admin").length;
  const avgLoginCount = Math.round(users.reduce((sum, user) => sum + user.loginCount, 0) / users.length);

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
              <span className="text-gray-600">Users & Permissions</span>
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
                Add User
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
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold">{activeUsers}</p>
                  <p className="text-xs text-green-600">
                    {((activeUsers / totalUsers) * 100).toFixed(1)}% active rate
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Admin Users</p>
                  <p className="text-2xl font-bold">{adminUsers}</p>
                </div>
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Logins</p>
                  <p className="text-2xl font-bold">{avgLoginCount}</p>
                </div>
                <Activity className="h-8 w-8 text-orange-600" />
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
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <select 
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {roles.map(role => (
                  <option key={role} value={role}>Role: {role}</option>
                ))}
              </select>
              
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
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {departments.map(dept => (
                  <option key={dept} value={dept}>Dept: {dept}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>System Users ({filteredUsers.length})</CardTitle>
            <CardDescription>Manage admin users and their permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="border rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-800">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-blue-600">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-lg">{user.name}</h3>
                          {getStatusIcon(user.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">{user.id}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge className={getRoleColor(user.role)}>
                            <div className="flex items-center space-x-1">
                              {getRoleIcon(user.role)}
                              <span>{user.role}</span>
                            </div>
                          </Badge>
                          <Badge className={getStatusColor(user.status)}>
                            {user.status}
                          </Badge>
                        </div>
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
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Contact & Department */}
                    <div>
                      <h4 className="font-semibold mb-2">Contact & Department</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="truncate">{user.email}</span>
                        </div>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>{user.phone}</span>
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>{user.department}</span>
                        </div>
                      </div>
                    </div>

                    {/* Activity Stats */}
                    <div>
                      <h4 className="font-semibold mb-2">Activity</h4>
                      <div className="space-y-1 text-sm">
                        <div>Last Login: <strong>{user.lastLogin}</strong></div>
                        <div>Total Logins: <strong>{user.loginCount.toLocaleString()}</strong></div>
                        <div className="flex items-center">
                          <Activity className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-green-600">Online</span>
                        </div>
                      </div>
                    </div>

                    {/* Account Info */}
                    <div>
                      <h4 className="font-semibold mb-2">Account</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>Created: {user.createdAt}</span>
                        </div>
                        <div>Status: <strong>{user.status}</strong></div>
                        <div>Role: <strong>{user.role}</strong></div>
                      </div>
                    </div>

                    {/* Permissions */}
                    <div>
                      <h4 className="font-semibold mb-2">Permissions</h4>
                      <div className="flex flex-wrap gap-1">
                        {user.permissions[0] === "all" ? (
                          <Badge variant="secondary" className="text-xs">All Permissions</Badge>
                        ) : (
                          user.permissions.map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                    {user.status === "Active" ? (
                      <Button size="sm" variant="outline" className="text-red-600">
                        <UserX className="h-4 w-4 mr-2" />
                        Deactivate
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Activate
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Edit Permissions
                    </Button>
                    <Button size="sm" variant="outline">
                      <Mail className="h-4 w-4 mr-2" />
                      Send Email
                    </Button>
                    <Button size="sm" variant="outline">
                      Reset Password
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No users found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your search or filter criteria</p>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add New User
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common user management tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" className="h-20 flex flex-col space-y-2">
                <UserPlus className="h-6 w-6" />
                <span>Add User</span>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col space-y-2">
                <Settings className="h-6 w-6" />
                <span>Bulk Permissions</span>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col space-y-2">
                <Download className="h-6 w-6" />
                <span>Export Users</span>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col space-y-2">
                <Activity className="h-6 w-6" />
                <span>Activity Log</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}