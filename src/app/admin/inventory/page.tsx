'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  Plus,
  Minus,
  Settings,
  FileText,
  Search
} from 'lucide-react';

interface InventoryItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  minimumStock: number;
  reorderPoint: number;
  lastSold: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

const mockInventoryItems: InventoryItem[] = [
  {
    id: '1',
    productId: '1',
    sku: 'PWH-001',
    productName: 'Premium Wireless Headphones',
    currentStock: 8,
    reservedStock: 3,
    availableStock: 5,
    minimumStock: 10,
    reorderPoint: 15,
    lastSold: '2024-01-07T10:30:00Z',
    status: 'low_stock'
  },
  {
    id: '2',
    productId: '2',
    sku: 'SFW-001',
    productName: 'Smart Fitness Watch',
    currentStock: 25,
    reservedStock: 2,
    availableStock: 23,
    minimumStock: 15,
    reorderPoint: 20,
    lastSold: '2024-01-07T14:22:00Z',
    status: 'in_stock'
  },
  {
    id: '3',
    productId: '3',
    sku: 'EWB-001',
    productName: 'Eco-Friendly Water Bottle',
    currentStock: 0,
    reservedStock: 0,
    availableStock: 0,
    minimumStock: 20,
    reorderPoint: 30,
    lastSold: '2024-01-05T09:15:00Z',
    status: 'out_of_stock'
  },
  {
    id: '4',
    productId: '4',
    sku: 'BTS-001',
    productName: 'Bluetooth Speaker',
    currentStock: 45,
    reservedStock: 7,
    availableStock: 38,
    minimumStock: 15,
    reorderPoint: 25,
    lastSold: '2024-01-07T16:45:00Z',
    status: 'in_stock'
  }
];

export default function AdminInventoryPage() {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(mockInventoryItems);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'increase' | 'decrease' | 'set'>('increase');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState<number>(0);
  const [adjustmentReason, setAdjustmentReason] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-green-100 text-green-800';
      case 'low_stock':
        return 'bg-yellow-100 text-yellow-800';
      case 'out_of_stock':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in_stock':
        return <Package className="h-4 w-4 text-green-600" />;
      case 'low_stock':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'out_of_stock':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const handleStockAdjustment = async () => {
    if (!selectedProduct || adjustmentQuantity <= 0 || !adjustmentReason.trim()) {
      alert('Please fill in all fields');
      return;
    }

    try {
      // Mock API call - in real app, this would call the inventory API
      console.log('Adjusting stock:', {
        productId: selectedProduct,
        type: adjustmentType,
        quantity: adjustmentQuantity,
        reason: adjustmentReason
      });

      // Update local state for demo
      setInventoryItems(prev => prev.map(item => {
        if (item.productId === selectedProduct) {
          let newStock = item.currentStock;
          switch (adjustmentType) {
            case 'increase':
              newStock += adjustmentQuantity;
              break;
            case 'decrease':
              newStock = Math.max(0, newStock - adjustmentQuantity);
              break;
            case 'set':
              newStock = adjustmentQuantity;
              break;
          }

          const newAvailableStock = newStock - item.reservedStock;
          let newStatus: InventoryItem['status'] = 'in_stock';
          
          if (newStock === 0) {
            newStatus = 'out_of_stock';
          } else if (newStock <= item.minimumStock) {
            newStatus = 'low_stock';
          }

          return {
            ...item,
            currentStock: newStock,
            availableStock: newAvailableStock,
            status: newStatus
          };
        }
        return item;
      }));

      // Reset form
      setSelectedProduct('');
      setAdjustmentQuantity(0);
      setAdjustmentReason('');
      
      alert('Stock adjusted successfully!');
    } catch (error) {
      alert('Failed to adjust stock');
    }
  };

  const filteredItems = inventoryItems.filter(item =>
    item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalValue = inventoryItems.reduce((sum, item) => sum + (item.currentStock * 25), 0); // Mock price
  const lowStockCount = inventoryItems.filter(item => item.status === 'low_stock').length;
  const outOfStockCount = inventoryItems.filter(item => item.status === 'out_of_stock').length;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Track and manage your product inventory</p>
        </div>
        <Button className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Generate Report
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventoryItems.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stock Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{lowStockCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{outOfStockCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Adjustment */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Stock Adjustment
          </CardTitle>
          <CardDescription>Adjust inventory levels for products</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label>Product</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {inventoryItems.map(item => (
                    <SelectItem key={item.productId} value={item.productId}>
                      {item.productName} ({item.sku})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Adjustment Type</Label>
              <Select value={adjustmentType} onValueChange={setAdjustmentType as any}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="increase">
                    <div className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Increase
                    </div>
                  </SelectItem>
                  <SelectItem value="decrease">
                    <div className="flex items-center gap-2">
                      <Minus className="h-4 w-4" />
                      Decrease
                    </div>
                  </SelectItem>
                  <SelectItem value="set">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Set To
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Quantity</Label>
              <Input 
                type="number" 
                value={adjustmentQuantity}
                onChange={(e) => setAdjustmentQuantity(parseInt(e.target.value) || 0)}
                min="0"
              />
            </div>

            <div>
              <Label>Reason</Label>
              <Input 
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                placeholder="e.g., Restock, Damage, etc."
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleStockAdjustment} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Adjust Stock
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Current Inventory</CardTitle>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Product</th>
                  <th className="text-left p-4">SKU</th>
                  <th className="text-right p-4">Current Stock</th>
                  <th className="text-right p-4">Reserved</th>
                  <th className="text-right p-4">Available</th>
                  <th className="text-right p-4">Min Stock</th>
                  <th className="text-center p-4">Status</th>
                  <th className="text-left p-4">Last Sold</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <span className="font-medium">{item.productName}</span>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{item.sku}</td>
                    <td className="p-4 text-right font-mono">{item.currentStock}</td>
                    <td className="p-4 text-right font-mono text-orange-600">{item.reservedStock}</td>
                    <td className="p-4 text-right font-mono font-semibold">{item.availableStock}</td>
                    <td className="p-4 text-right font-mono text-muted-foreground">{item.minimumStock}</td>
                    <td className="p-4 text-center">
                      <Badge className={getStatusColor(item.status)}>
                        {item.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {new Date(item.lastSold).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}