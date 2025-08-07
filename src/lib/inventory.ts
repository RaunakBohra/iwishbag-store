// Inventory Management Service
// Handles stock tracking, low stock alerts, and inventory operations

import { logInfo, logError } from './logger';
import { emailService } from './email';
import type { InventoryEmailData } from './email';

// Inventory interfaces
export interface InventoryItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  minimumStock: number;
  maximumStock?: number;
  reorderPoint: number;
  reorderQuantity: number;
  costPrice: number;
  averageCost: number;
  lastRestocked: string;
  lastSold: string;
  location?: string;
  supplier?: string;
  notes?: string;
  isActive: boolean;
  trackInventory: boolean;
  allowBackorders: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  sku: string;
  type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage' | 'transfer';
  quantity: number;
  previousStock: number;
  newStock: number;
  unitCost?: number;
  totalCost?: number;
  reference?: string; // Order ID, supplier reference, etc.
  reason?: string;
  userId: string;
  createdAt: string;
}

export interface StockAdjustment {
  productId: string;
  sku: string;
  quantityChange: number;
  type: 'increase' | 'decrease' | 'set';
  reason: string;
  reference?: string;
  userId: string;
}

export interface LowStockItem {
  productId: string;
  sku: string;
  productName: string;
  currentStock: number;
  minimumStock: number;
  reorderPoint: number;
  reorderQuantity: number;
  daysUntilStockout?: number;
  urgency: 'critical' | 'warning' | 'attention';
}

export interface InventoryReport {
  totalProducts: number;
  totalStockValue: number;
  lowStockItems: LowStockItem[];
  outOfStockItems: string[];
  topSellingProducts: Array<{
    productId: string;
    sku: string;
    productName: string;
    quantitySold: number;
    revenue: number;
  }>;
  slowMovingProducts: Array<{
    productId: string;
    sku: string;
    productName: string;
    daysSinceLastSale: number;
    currentStock: number;
  }>;
  recentTransactions: InventoryTransaction[];
  reportGeneratedAt: string;
}

class InventoryService {
  private lowStockAlerts: Set<string> = new Set();
  private alertCooldown = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Get inventory item by product ID
   */
  async getInventoryItem(productId: string): Promise<InventoryItem | null> {
    try {
      // TODO: Replace with actual database query
      // For now, return mock data
      const mockItem: InventoryItem = {
        id: `inv_${productId}`,
        productId,
        sku: `SKU-${productId}`,
        productName: `Product ${productId}`,
        currentStock: 50,
        reservedStock: 5,
        availableStock: 45,
        minimumStock: 10,
        maximumStock: 200,
        reorderPoint: 15,
        reorderQuantity: 50,
        costPrice: 25.00,
        averageCost: 26.50,
        lastRestocked: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        lastSold: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        location: 'Warehouse A - Shelf 12',
        supplier: 'Global Suppliers Inc.',
        notes: 'Fast-moving item, monitor closely',
        isActive: true,
        trackInventory: true,
        allowBackorders: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return mockItem;
    } catch (error) {
      logError('Error fetching inventory item', error as Error, { productId });
      return null;
    }
  }

  /**
   * Update inventory stock
   */
  async updateStock(adjustment: StockAdjustment): Promise<{ success: boolean; newStock?: number; error?: string }> {
    try {
      const inventoryItem = await this.getInventoryItem(adjustment.productId);
      
      if (!inventoryItem) {
        return { success: false, error: 'Inventory item not found' };
      }

      if (!inventoryItem.trackInventory) {
        return { success: false, error: 'Inventory tracking disabled for this product' };
      }

      let newStock: number;
      const previousStock = inventoryItem.currentStock;

      switch (adjustment.type) {
        case 'increase':
          newStock = previousStock + Math.abs(adjustment.quantityChange);
          break;
        case 'decrease':
          newStock = Math.max(0, previousStock - Math.abs(adjustment.quantityChange));
          break;
        case 'set':
          newStock = Math.max(0, adjustment.quantityChange);
          break;
        default:
          return { success: false, error: 'Invalid adjustment type' };
      }

      // Create transaction record
      const transaction: InventoryTransaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        productId: adjustment.productId,
        sku: adjustment.sku,
        type: 'adjustment',
        quantity: newStock - previousStock,
        previousStock,
        newStock,
        reference: adjustment.reference,
        reason: adjustment.reason,
        userId: adjustment.userId,
        createdAt: new Date().toISOString(),
      };

      // TODO: Update database with new stock and create transaction
      // For now, just log the changes
      logInfo('Inventory updated', {
        productId: adjustment.productId,
        sku: adjustment.sku,
        previousStock,
        newStock,
        change: newStock - previousStock,
        reason: adjustment.reason,
        userId: adjustment.userId
      });

      // Update inventory item
      inventoryItem.currentStock = newStock;
      inventoryItem.availableStock = newStock - inventoryItem.reservedStock;
      inventoryItem.updatedAt = new Date().toISOString();

      // Check for low stock after update
      await this.checkLowStock(inventoryItem);

      return { success: true, newStock };
    } catch (error) {
      logError('Error updating stock', error as Error, { adjustment });
      return { success: false, error: 'Failed to update stock' };
    }
  }

  /**
   * Reserve stock for orders
   */
  async reserveStock(productId: string, quantity: number, orderId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const inventoryItem = await this.getInventoryItem(productId);
      
      if (!inventoryItem) {
        return { success: false, error: 'Product not found' };
      }

      if (!inventoryItem.trackInventory) {
        return { success: true }; // Don't track inventory for this product
      }

      if (inventoryItem.availableStock < quantity) {
        if (!inventoryItem.allowBackorders) {
          return { success: false, error: 'Insufficient stock' };
        }
      }

      // Reserve the stock
      inventoryItem.reservedStock += quantity;
      inventoryItem.availableStock = Math.max(0, inventoryItem.currentStock - inventoryItem.reservedStock);

      // Create transaction record
      const transaction: InventoryTransaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        productId,
        sku: inventoryItem.sku,
        type: 'sale',
        quantity: -quantity,
        previousStock: inventoryItem.currentStock + quantity,
        newStock: inventoryItem.currentStock,
        reference: orderId,
        reason: 'Stock reserved for order',
        userId: 'system',
        createdAt: new Date().toISOString(),
      };

      logInfo('Stock reserved', {
        productId,
        quantity,
        orderId,
        remainingStock: inventoryItem.availableStock
      });

      return { success: true };
    } catch (error) {
      logError('Error reserving stock', error as Error, { productId, quantity, orderId });
      return { success: false, error: 'Failed to reserve stock' };
    }
  }

  /**
   * Release reserved stock (e.g., when order is cancelled)
   */
  async releaseStock(productId: string, quantity: number, orderId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const inventoryItem = await this.getInventoryItem(productId);
      
      if (!inventoryItem) {
        return { success: false, error: 'Product not found' };
      }

      if (!inventoryItem.trackInventory) {
        return { success: true };
      }

      // Release the reserved stock
      inventoryItem.reservedStock = Math.max(0, inventoryItem.reservedStock - quantity);
      inventoryItem.availableStock = inventoryItem.currentStock - inventoryItem.reservedStock;

      logInfo('Stock released', {
        productId,
        quantity,
        orderId,
        availableStock: inventoryItem.availableStock
      });

      return { success: true };
    } catch (error) {
      logError('Error releasing stock', error as Error, { productId, quantity, orderId });
      return { success: false, error: 'Failed to release stock' };
    }
  }

  /**
   * Fulfill order (convert reserved stock to sold)
   */
  async fulfillOrder(productId: string, quantity: number, orderId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const inventoryItem = await this.getInventoryItem(productId);
      
      if (!inventoryItem) {
        return { success: false, error: 'Product not found' };
      }

      if (!inventoryItem.trackInventory) {
        return { success: true };
      }

      // Reduce current stock and reserved stock
      inventoryItem.currentStock = Math.max(0, inventoryItem.currentStock - quantity);
      inventoryItem.reservedStock = Math.max(0, inventoryItem.reservedStock - quantity);
      inventoryItem.availableStock = inventoryItem.currentStock - inventoryItem.reservedStock;
      inventoryItem.lastSold = new Date().toISOString();

      // Create transaction record
      const transaction: InventoryTransaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        productId,
        sku: inventoryItem.sku,
        type: 'sale',
        quantity: -quantity,
        previousStock: inventoryItem.currentStock + quantity,
        newStock: inventoryItem.currentStock,
        reference: orderId,
        reason: 'Order fulfilled',
        userId: 'system',
        createdAt: new Date().toISOString(),
      };

      // Check for low stock after fulfillment
      await this.checkLowStock(inventoryItem);

      logInfo('Order fulfilled', {
        productId,
        quantity,
        orderId,
        remainingStock: inventoryItem.currentStock
      });

      return { success: true };
    } catch (error) {
      logError('Error fulfilling order', error as Error, { productId, quantity, orderId });
      return { success: false, error: 'Failed to fulfill order' };
    }
  }

  /**
   * Check for low stock and send alerts
   */
  async checkLowStock(inventoryItem: InventoryItem): Promise<void> {
    try {
      if (!inventoryItem.trackInventory) return;

      const alertKey = `${inventoryItem.productId}_${Date.now()}`;
      
      // Check if we've already sent an alert recently
      if (this.lowStockAlerts.has(inventoryItem.productId)) return;

      const isLowStock = inventoryItem.currentStock <= inventoryItem.minimumStock;
      const isCritical = inventoryItem.currentStock <= inventoryItem.reorderPoint;

      if (isLowStock || isCritical) {
        // Send low stock email alert
        const emailData: InventoryEmailData = {
          recipientEmail: process.env.ADMIN_EMAIL || 'admin@iwishbag.com',
          recipientName: 'Inventory Manager',
          productName: inventoryItem.productName,
          sku: inventoryItem.sku,
          currentStock: inventoryItem.currentStock,
          minimumStock: inventoryItem.minimumStock,
          productUrl: `${process.env.NEXT_PUBLIC_APP_DOMAIN || 'https://iwishbag.store'}/admin/inventory/${inventoryItem.productId}`,
        };

        const result = await emailService.sendLowInventoryAlert(emailData);
        
        if (result.success) {
          logInfo('Low stock alert sent', {
            productId: inventoryItem.productId,
            sku: inventoryItem.sku,
            currentStock: inventoryItem.currentStock,
            minimumStock: inventoryItem.minimumStock
          });

          // Add to cooldown to prevent spam
          this.lowStockAlerts.add(inventoryItem.productId);
          setTimeout(() => {
            this.lowStockAlerts.delete(inventoryItem.productId);
          }, this.alertCooldown);
        } else {
          logError(`Failed to send low stock alert: ${result.error}`, undefined, {
            productId: inventoryItem.productId
          });
        }
      }
    } catch (error) {
      logError('Error checking low stock', error as Error, {
        productId: inventoryItem.productId
      });
    }
  }

  /**
   * Get low stock items
   */
  async getLowStockItems(): Promise<LowStockItem[]> {
    try {
      // TODO: Replace with actual database query
      // For now, return mock data
      const mockLowStockItems: LowStockItem[] = [
        {
          productId: '1',
          sku: 'PWH-001',
          productName: 'Premium Wireless Headphones',
          currentStock: 8,
          minimumStock: 10,
          reorderPoint: 15,
          reorderQuantity: 50,
          daysUntilStockout: 3,
          urgency: 'critical'
        },
        {
          productId: '2',
          sku: 'SFW-001',
          productName: 'Smart Fitness Watch',
          currentStock: 12,
          minimumStock: 15,
          reorderPoint: 20,
          reorderQuantity: 30,
          daysUntilStockout: 7,
          urgency: 'warning'
        }
      ];

      return mockLowStockItems;
    } catch (error) {
      logError('Error fetching low stock items', error as Error);
      return [];
    }
  }

  /**
   * Generate inventory report
   */
  async generateInventoryReport(): Promise<InventoryReport> {
    try {
      const lowStockItems = await this.getLowStockItems();

      // TODO: Replace with actual database queries
      const mockReport: InventoryReport = {
        totalProducts: 150,
        totalStockValue: 45000.00,
        lowStockItems,
        outOfStockItems: ['3', '7', '12'],
        topSellingProducts: [
          {
            productId: '1',
            sku: 'PWH-001',
            productName: 'Premium Wireless Headphones',
            quantitySold: 45,
            revenue: 8997.55
          },
          {
            productId: '2',
            sku: 'SFW-001',
            productName: 'Smart Fitness Watch',
            quantitySold: 32,
            revenue: 9599.68
          }
        ],
        slowMovingProducts: [
          {
            productId: '15',
            sku: 'OLD-001',
            productName: 'Legacy Product',
            daysSinceLastSale: 45,
            currentStock: 23
          }
        ],
        recentTransactions: [], // TODO: Fetch recent transactions
        reportGeneratedAt: new Date().toISOString(),
      };

      logInfo('Inventory report generated', {
        totalProducts: mockReport.totalProducts,
        lowStockCount: lowStockItems.length,
        outOfStockCount: mockReport.outOfStockItems.length
      });

      return mockReport;
    } catch (error) {
      logError('Error generating inventory report', error as Error);
      throw new Error('Failed to generate inventory report');
    }
  }
}

// Export singleton instance
export const inventoryService = new InventoryService();

// Utility functions
export const updateProductStock = (productId: string, adjustment: Omit<StockAdjustment, 'productId'>) =>
  inventoryService.updateStock({ ...adjustment, productId });

export const reserveProductStock = (productId: string, quantity: number, orderId: string) =>
  inventoryService.reserveStock(productId, quantity, orderId);

export const releaseProductStock = (productId: string, quantity: number, orderId: string) =>
  inventoryService.releaseStock(productId, quantity, orderId);

export const fulfillProductOrder = (productId: string, quantity: number, orderId: string) =>
  inventoryService.fulfillOrder(productId, quantity, orderId);