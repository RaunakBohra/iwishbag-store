import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ShoppingBag, 
  Plus, 
  Package, 
  Users, 
  DollarSign, 
  TrendingUp,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Mail,
  Star,
  AlertTriangle,
  Settings,
  TestTube
} from "lucide-react";
import Link from "next/link";

const recentOrders = [
  { id: "ORD-001", customer: "John Doe", total: 199.99, status: "Processing", date: "2025-01-15" },
  { id: "ORD-002", customer: "Jane Smith", total: 89.99, status: "Shipped", date: "2025-01-15" },
  { id: "ORD-003", customer: "Bob Johnson", total: 299.99, status: "Delivered", date: "2025-01-14" },
  { id: "ORD-004", customer: "Alice Brown", total: 49.99, status: "Pending", date: "2025-01-14" },
];

const recentProducts = [
  { id: 1, name: "Premium Wireless Headphones", price: 199.99, stock: 25, status: "Active" },
  { id: 2, name: "Smart Fitness Watch", price: 299.99, stock: 12, status: "Active" },
  { id: 3, name: "Eco-Friendly Water Bottle", price: 24.99, stock: 0, status: "Out of Stock" },
  { id: 4, name: "Leather Laptop Bag", price: 89.99, stock: 8, status: "Low Stock" },
];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-6 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <ShoppingBag className="h-8 w-8" />
                <span className="font-bold text-xl">iwishBag Admin</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Link href="/admin/products/add">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white dark:bg-gray-800 border-r min-h-screen">
          <div className="p-6">
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start bg-gray-100 dark:bg-gray-700">
                <Package className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <Link href="/admin/products">
                <Button variant="ghost" className="w-full justify-start">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Products
                </Button>
              </Link>
              <Link href="/admin/orders">
                <Button variant="ghost" className="w-full justify-start">
                  <Package className="h-4 w-4 mr-2" />
                  Orders
                </Button>
              </Link>
              <Link href="/admin/customers">
                <Button variant="ghost" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Customers
                </Button>
              </Link>
              <Link href="/admin/users">
                <Button variant="ghost" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Users & Permissions
                </Button>
              </Link>
              <Link href="/admin/analytics">
                <Button variant="ghost" className="w-full justify-start">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Analytics
                </Button>
              </Link>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6 max-w-6xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold">$12,345</p>
                    <p className="text-xs text-green-600">+12% from last month</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Orders</p>
                    <p className="text-2xl font-bold">145</p>
                    <p className="text-xs text-green-600">+8% from last month</p>
                  </div>
                  <ShoppingBag className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Products</p>
                    <p className="text-2xl font-bold">89</p>
                    <p className="text-xs text-green-600">+3 new this week</p>
                  </div>
                  <Package className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Customers</p>
                    <p className="text-2xl font-bold">1,234</p>
                    <p className="text-xs text-green-600">+15% from last month</p>
                  </div>
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* New Features Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">🎯 New Features & Management</h2>
              <Link href="/test-features">
                <Button className="flex items-center gap-2">
                  <TestTube className="h-4 w-4" />
                  Test All Features
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-purple-200 hover:border-purple-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Mail className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Email Management</h3>
                      <p className="text-sm text-muted-foreground">AWS SES Templates & Testing</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Link href="/admin/emails">
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Settings className="h-4 w-4 mr-2" />
                        Manage Email Templates
                      </Button>
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      ✅ Order notifications • ✅ Review emails • ✅ Auth emails
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 hover:border-yellow-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Star className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Review Management</h3>
                      <p className="text-sm text-muted-foreground">Moderate & Approve Reviews</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Link href="/admin/reviews">
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Star className="h-4 w-4 mr-2" />
                        Manage Reviews
                      </Button>
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      ✅ Review system • ✅ Email notifications • ✅ Rating system
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 hover:border-green-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Package className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Inventory Management</h3>
                      <p className="text-sm text-muted-foreground">Stock Tracking & Alerts</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Link href="/admin/inventory">
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        Manage Inventory
                      </Button>
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      🚧 Stock adjustments • 🚧 Low stock alerts • 🚧 Reports
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>Latest orders from customers</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">View All</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{order.id}</p>
                        <p className="text-sm text-muted-foreground">{order.customer}</p>
                        <p className="text-xs text-muted-foreground">{order.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${order.total}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Product Inventory */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Product Inventory</CardTitle>
                    <CardDescription>Current stock levels</CardDescription>
                  </div>
                  <Link href="/admin/products/add">
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">${product.price}</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm">Stock: {product.stock}</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            product.status === 'Active' ? 'bg-green-100 text-green-800' :
                            product.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {product.status}
                          </span>
                        </div>
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link href="/admin/products/add">
                  <Button variant="outline" className="h-20 flex flex-col space-y-2 w-full">
                    <Plus className="h-6 w-6" />
                    <span>Add Product</span>
                  </Button>
                </Link>
                <Link href="/admin/inventory">
                  <Button variant="outline" className="h-20 flex flex-col space-y-2 w-full">
                    <Package className="h-6 w-6" />
                    <span>Manage Inventory</span>
                  </Button>
                </Link>
                <Link href="/admin/customers">
                  <Button variant="outline" className="h-20 flex flex-col space-y-2 w-full">
                    <Users className="h-6 w-6" />
                    <span>View Customers</span>
                  </Button>
                </Link>
                <Link href="/admin/analytics">
                  <Button variant="outline" className="h-20 flex flex-col space-y-2 w-full">
                    <TrendingUp className="h-6 w-6" />
                    <span>Analytics</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}