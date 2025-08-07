import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/services/aws-database';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image?: string;
  category: string;
  inStock: boolean;
  productId: string;
  maxQuantity?: number;
  variant?: {
    size?: string;
    color?: string;
    [key: string]: string | undefined;
  };
  addedAt: number;
  lastUpdated: number;
}

export interface CartSummary {
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  totalItems: number;
  totalSavings: number;
}

export interface CartPromoCode {
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
  minPurchase?: number;
  isValid: boolean;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  sessionId: string;
  appliedPromoCode?: CartPromoCode;
  savedForLater: CartItem[];
  recentlyViewed: Product[];
  isLoading: boolean;
  
  // Core cart functions
  addItem: (product: Product, quantity?: number, variant?: CartItem['variant']) => Promise<void>;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  
  // Enhanced cart functions
  saveForLater: (id: string) => void;
  moveToCart: (id: string) => void;
  addToRecentlyViewed: (product: Product) => void;
  applyPromoCode: (code: string) => Promise<boolean>;
  removePromoCode: () => void;
  
  // Calculations
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getCartSummary: () => CartSummary;
  getTotalSavings: () => number;
  
  // UI state
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setLoading: (loading: boolean) => void;
  
  // Persistence
  syncWithDatabase: () => Promise<void>;
  validateCartItems: () => Promise<void>;
}

// Mock promo codes for demonstration
const MOCK_PROMO_CODES: Record<string, CartPromoCode> = {
  'SAVE10': {
    code: 'SAVE10',
    discount: 10,
    type: 'percentage',
    minPurchase: 50,
    isValid: true
  },
  'WELCOME20': {
    code: 'WELCOME20',
    discount: 20,
    type: 'percentage',
    minPurchase: 100,
    isValid: true
  },
  'FLAT15': {
    code: 'FLAT15',
    discount: 15,
    type: 'fixed',
    minPurchase: 25,
    isValid: true
  }
};

// Generate a unique session ID for guest users
const generateSessionId = () => {
  if (typeof window !== 'undefined') {
    let sessionId = localStorage.getItem('iwishbag-session-id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('iwishbag-session-id', sessionId);
    }
    return sessionId;
  }
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Utility functions
const calculateShipping = (subtotal: number): number => {
  if (subtotal >= 75) return 0; // Free shipping over $75
  if (subtotal >= 50) return 5.99; // Reduced shipping $50-$75
  return 9.99; // Standard shipping under $50
};

const calculateTax = (subtotal: number): number => {
  return subtotal * 0.08; // 8% tax rate
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      sessionId: generateSessionId(),
      savedForLater: [],
      recentlyViewed: [],
      isLoading: false,

      // Core cart functions
      addItem: async (product, quantity = 1, variant = undefined) => {
        set({ isLoading: true });
        
        try {
          const items = get().items;
          const variantKey = variant ? JSON.stringify(variant) : '';
          const itemKey = `${product.id}_${variantKey}`;
          const existingItem = items.find(item => 
            item.productId === product.id && 
            JSON.stringify(item.variant || {}) === JSON.stringify(variant || {})
          );

          // Get category name
          let categoryName = 'Unknown';
          if (product.categoryId) {
            try {
              const categoryResponse = await fetch(`/api/categories`);
              const categoriesData = await categoryResponse.json();
              if (categoriesData.success) {
                const category = categoriesData.categories.find((cat: any) => cat.id === product.categoryId);
                if (category) {
                  categoryName = category.name;
                }
              }
            } catch (error) {
              console.warn('Could not fetch category name:', error);
            }
          }

          const now = Date.now();
          const cartItem: CartItem = {
            id: `cart_${itemKey}_${now}`,
            productId: product.id,
            name: product.name,
            price: product.price,
            originalPrice: product.comparePrice,
            quantity: existingItem ? existingItem.quantity + quantity : quantity,
            image: product.images?.[0] || '',
            category: categoryName,
            inStock: (product.quantity || 0) > 0,
            maxQuantity: product.quantity,
            variant,
            addedAt: existingItem ? existingItem.addedAt : now,
            lastUpdated: now,
          };

          if (existingItem) {
            set({
              items: items.map(item =>
                item.id === existingItem.id
                  ? { ...item, quantity: item.quantity + quantity, lastUpdated: now }
                  : item
              ),
            });
          } else {
            set({
              items: [...items, cartItem],
            });
          }

          // Add to recently viewed
          get().addToRecentlyViewed(product);
        } catch (error) {
          console.error('Failed to add item to cart:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: (id) => {
        set({
          items: get().items.filter(item => item.id !== id),
        });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        const item = get().items.find(item => item.id === id);
        if (item && item.maxQuantity && quantity > item.maxQuantity) {
          quantity = item.maxQuantity; // Enforce max quantity limit
        }

        set({
          items: get().items.map(item =>
            item.id === id 
              ? { ...item, quantity, lastUpdated: Date.now() } 
              : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [], appliedPromoCode: undefined });
      },

      // Enhanced cart functions
      saveForLater: (id) => {
        const item = get().items.find(item => item.id === id);
        if (item) {
          set({
            items: get().items.filter(item => item.id !== id),
            savedForLater: [...get().savedForLater, item],
          });
        }
      },

      moveToCart: (id) => {
        const item = get().savedForLater.find(item => item.id === id);
        if (item) {
          set({
            savedForLater: get().savedForLater.filter(item => item.id !== id),
            items: [...get().items, { ...item, lastUpdated: Date.now() }],
          });
        }
      },

      addToRecentlyViewed: (product) => {
        const recentlyViewed = get().recentlyViewed;
        const filtered = recentlyViewed.filter(p => p.id !== product.id);
        const updated = [product, ...filtered].slice(0, 8); // Keep last 8 items
        
        set({ recentlyViewed: updated });
      },

      applyPromoCode: async (code) => {
        set({ isLoading: true });
        
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const promoCode = MOCK_PROMO_CODES[code.toUpperCase()];
          if (!promoCode) {
            return false;
          }

          const subtotal = get().getTotalPrice();
          if (promoCode.minPurchase && subtotal < promoCode.minPurchase) {
            return false;
          }

          set({ appliedPromoCode: promoCode });
          return true;
        } catch (error) {
          console.error('Failed to apply promo code:', error);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      removePromoCode: () => {
        set({ appliedPromoCode: undefined });
      },

      // Calculations
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      getCartSummary: () => {
        const subtotal = get().getTotalPrice();
        const shipping = calculateShipping(subtotal);
        const tax = calculateTax(subtotal);
        
        let discount = 0;
        const promoCode = get().appliedPromoCode;
        if (promoCode && promoCode.isValid) {
          if (promoCode.type === 'percentage') {
            discount = subtotal * (promoCode.discount / 100);
          } else {
            discount = promoCode.discount;
          }
        }

        const discountedSubtotal = subtotal - discount;
        const total = discountedSubtotal + shipping + tax;
        
        const totalSavings = get().getTotalSavings() + discount;

        return {
          subtotal,
          shipping,
          tax,
          discount,
          total: Math.max(0, total),
          totalItems: get().getTotalItems(),
          totalSavings,
        };
      },

      getTotalSavings: () => {
        return get().items.reduce((savings, item) => {
          if (item.originalPrice && item.originalPrice > item.price) {
            return savings + ((item.originalPrice - item.price) * item.quantity);
          }
          return savings;
        }, 0);
      },

      // UI state
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      setLoading: (loading) => set({ isLoading: loading }),

      // Persistence
      syncWithDatabase: async () => {
        console.log('Cart sync with database temporarily disabled for development');
      },

      validateCartItems: async () => {
        // Validate stock availability and prices
        set({ isLoading: true });
        
        try {
          const items = get().items;
          const validItems = [];
          
          for (const item of items) {
            // In real implementation, fetch current product data
            // For now, just simulate validation
            if (item.inStock && item.quantity > 0) {
              validItems.push(item);
            }
          }
          
          set({ items: validItems });
        } catch (error) {
          console.error('Failed to validate cart items:', error);
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'iwishbag-cart',
      partialize: (state) => ({ 
        items: state.items, 
        sessionId: state.sessionId,
        savedForLater: state.savedForLater,
        recentlyViewed: state.recentlyViewed,
        appliedPromoCode: state.appliedPromoCode,
      }),
    }
  )
);