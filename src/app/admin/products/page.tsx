'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Filter,
  Edit,
  Trash2,
  MoreVertical,
  Package,
  Eye,
  Star,
  TrendingUp,
  AlertTriangle,
  Loader2,
  Grid,
  List
} from "lucide-react";
import Link from "next/link";
import { useAdminProducts, useProductStats } from '@/hooks/useAdminProducts';
import { useCategories } from '@/hooks/useCategories';

const statusOptions = ["All", "Active", "Low Stock", "Out of Stock", "Inactive"];

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  // Fetch real data from database
  const { data: products = [], isLoading, error } = useAdminProducts({
    category: selectedCategory,
    status: selectedStatus,
    search: searchQuery,
  });
  
  const { data: stats, isLoading: statsLoading } = useProductStats();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  
  const categoryOptions = ['All', ...categories.map(cat => cat.name)];

  const getProductStatus = (product: { isActive?: boolean; quantity?: number }) => {
    if (!product.isActive) return 'Inactive';
    if ((product.quantity || 0) === 0) return 'Out of Stock';
    if ((product.quantity || 0) <= 10) return 'Low Stock';
    return 'Active';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Low Stock": return "bg-yellow-100 text-yellow-800";
      case "Out of Stock": return "bg-red-100 text-red-800";
      case "Inactive": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-4" />
          <p>Error loading products. Please try again.</p>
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
              <span className="text-gray-600">Products</span>
            </div>
            <Link href="/admin/products/add">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Products</p>
                  <p className="text-2xl font-bold">
                    {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.totalProducts || 0}
                  </p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active</p>
                  <p className="text-2xl font-bold">
                    {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.activeProducts || 0}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Low Stock</p>
                  <p className="text-2xl font-bold">
                    {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.lowStock || 0}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Out of Stock</p>
                  <p className="text-2xl font-bold">
                    {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.outOfStock || 0}
                  </p>
                </div>
                <Package className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                  <p className="text-2xl font-bold">
                    {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : `$${(stats?.totalValue || 0).toLocaleString()}`}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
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
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={categoriesLoading}
              >
                {categoriesLoading ? (
                  <option>Loading categories...</option>
                ) : (
                  categoryOptions.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))
                )}
              </select>
              
              <select 
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Table/Grid */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle>Products ({products.length})</CardTitle>
              <CardDescription>Manage your product inventory</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {products.map((product) => (
                <div key={product.id} className="border rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-800">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        {product.images && product.images.length > 0 ? (
                          <img 
                            src={product.images[0]} 
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-lg">{product.name}</h3>
                          <Badge className={getStatusColor(getProductStatus(product))}>
                            {getProductStatus(product)}
                          </Badge>
                          {product.isFeatured && (
                            <Badge variant="secondary">
                              <Star className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">SKU: {product.sku}</p>
                        <p className="text-sm text-muted-foreground">ID: {product.id}</p>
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
                    {/* Pricing */}
                    <div>
                      <h4 className="font-semibold mb-2">Pricing</h4>
                      <div className="space-y-1 text-sm">
                        <div>Price: <strong>${product.price}</strong></div>
                        {product.comparePrice && (
                          <div className="text-gray-500">Compare: <span className="line-through">${product.comparePrice}</span></div>
                        )}
                        {product.costPrice && (
                          <>
                            <div>Cost: <strong>${product.costPrice}</strong></div>
                            <div className="text-green-600">Profit: <strong>${(product.price - product.costPrice).toFixed(2)}</strong></div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Inventory */}
                    <div>
                      <h4 className="font-semibold mb-2">Inventory</h4>
                      <div className="space-y-1 text-sm">
                        <div>Stock: <strong>{product.quantity || 0}</strong></div>
                        <div>Status: <strong>{getProductStatus(product)}</strong></div>
                        <div className="text-blue-600">Value: <strong>${(product.price * (product.quantity || 0)).toFixed(2)}</strong></div>
                        {product.weight && <div>Weight: <strong>{product.weight} kg</strong></div>}
                      </div>
                    </div>

                    {/* Product Info */}
                    <div>
                      <h4 className="font-semibold mb-2">Product Info</h4>
                      <div className="space-y-1 text-sm">
                        <div>Active: <strong>{product.isActive ? 'Yes' : 'No'}</strong></div>
                        <div>Featured: <strong>{product.isFeatured ? 'Yes' : 'No'}</strong></div>
                        <div>Track Qty: <strong>{product.trackQuantity ? 'Yes' : 'No'}</strong></div>
                        {product.tags && product.tags.length > 0 && (
                          <div>Tags: <strong>{product.tags.slice(0, 2).join(', ')}</strong></div>
                        )}
                      </div>
                    </div>

                    {/* Details */}
                    <div>
                      <h4 className="font-semibold mb-2">Details</h4>
                      <div className="space-y-1 text-sm">
                        <div className="truncate">Name: <strong>{product.name}</strong></div>
                        <div>SKU: <strong>{product.sku}</strong></div>
                        <div className="truncate" title={product.description}>Description: {product.description ? product.description.substring(0, 50) + '...' : 'No description'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                    <Button size="sm" variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Product
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            {products.length === 0 && (
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'All' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Get started by adding your first product'
                  }
                </p>
                <Link href="/admin/products/add">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Product
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}