import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useEffect, useState } from 'react';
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
        console.log('➕ [CART DEBUG] === addItem START ===');
        console.log('➕ [CART DEBUG] Adding product:', {
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          comparePrice: product.comparePrice,
          requestedQuantity: quantity,
          variant: variant
        });
        
        set({ isLoading: true });
        
        try {
          const items = get().items;
          console.log('➕ [CART DEBUG] Current cart items:', items.length);
          
          const variantKey = variant ? JSON.stringify(variant) : '';
          const itemKey = `${product.id}_${variantKey}`;
          const existingItem = items.find(item => 
            item.productId === product.id && 
            JSON.stringify(item.variant || {}) === JSON.stringify(variant || {})
          );

          console.log('➕ [CART DEBUG] Existing item check:', {
            itemKey,
            existingItem: existingItem ? {
              id: existingItem.id,
              name: existingItem.name,
              currentQuantity: existingItem.quantity
            } : null
          });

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
          const finalQuantity = existingItem ? existingItem.quantity + quantity : quantity;
          
          console.log('➕ [CART DEBUG] Cart item being created/updated:', {
            isUpdate: !!existingItem,
            finalQuantity,
            categoryName,
            price: product.price,
            originalPrice: product.comparePrice,
            inStock: (product.quantity || 0) > 0,
            maxQuantity: product.quantity
          });

          const cartItem: CartItem = {
            id: `cart_${itemKey}_${now}`,
            productId: product.id,
            name: product.name,
            price: product.price,
            originalPrice: product.comparePrice,
            quantity: finalQuantity,
            image: product.images?.[0] || '',
            category: categoryName,
            inStock: (product.quantity || 0) > 0,
            maxQuantity: product.quantity,
            variant,
            addedAt: existingItem ? existingItem.addedAt : now,
            lastUpdated: now,
          };

          if (existingItem) {
            console.log('➕ [CART DEBUG] Updating existing item quantity from', existingItem.quantity, 'to', finalQuantity);
            set({
              items: items.map(item =>
                item.id === existingItem.id
                  ? { ...item, quantity: item.quantity + quantity, lastUpdated: now }
                  : item
              ),
            });
          } else {
            console.log('➕ [CART DEBUG] Adding new item to cart');
            set({
              items: [...items, cartItem],
            });
          }

          const newItems = get().items;
          console.log('➕ [CART DEBUG] Cart after update:', {
            totalItems: newItems.length,
            totalQuantity: newItems.reduce((sum, item) => sum + item.quantity, 0)
          });

          // Add to recently viewed
          get().addToRecentlyViewed(product);
          
          console.log('➕ [CART DEBUG] === addItem SUCCESS ===');
        } catch (error) {
          console.error('🚨 [CART DEBUG] Failed to add item to cart:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: (id) => {
        const items = get().items;
        const itemToRemove = items.find(item => item.id === id);
        const newItems = items.filter(item => item.id !== id);
        
        console.log('🗑️ [CART DEBUG] removeItem:', {
          itemId: id,
          itemName: itemToRemove?.name || 'Unknown',
          itemPrice: itemToRemove?.price || 0,
          itemQuantity: itemToRemove?.quantity || 0,
          cartItemsBefore: items.length,
          cartItemsAfter: newItems.length
        });

        set({
          items: newItems,
        });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          console.log('➖ [CART DEBUG] updateQuantity: removing item (quantity ≤ 0):', { id, quantity });
          get().removeItem(id);
          return;
        }

        const items = get().items;
        const item = items.find(item => item.id === id);
        const originalQuantity = item?.quantity || 0;
        
        if (item && item.maxQuantity && quantity > item.maxQuantity) {
          console.log('⚠️ [CART DEBUG] updateQuantity: enforcing max quantity limit:', {
            itemName: item.name,
            requestedQuantity: quantity,
            maxQuantity: item.maxQuantity,
            enforcedQuantity: item.maxQuantity
          });
          quantity = item.maxQuantity; // Enforce max quantity limit
        }

        console.log('🔄 [CART DEBUG] updateQuantity:', {
          itemId: id,
          itemName: item?.name || 'Unknown',
          quantityBefore: originalQuantity,
          quantityAfter: quantity,
          quantityChange: quantity - originalQuantity
        });

        set({
          items: get().items.map(item =>
            item.id === id 
              ? { ...item, quantity, lastUpdated: Date.now() } 
              : item
          ),
        });
      },

      clearCart: () => {
        const items = get().items;
        const totalItemsCleared = items.reduce((sum, item) => sum + item.quantity, 0);
        console.log('🧹 [CART DEBUG] clearCart:', {
          itemsCleared: items.length,
          totalQuantityCleared: totalItemsCleared,
          promoCodeRemoved: get().appliedPromoCode?.code || 'None'
        });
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
        console.log('🏷️ [CART DEBUG] applyPromoCode attempt:', { code: code.toUpperCase() });
        set({ isLoading: true });
        
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const promoCode = MOCK_PROMO_CODES[code.toUpperCase()];
          if (!promoCode) {
            console.log('❌ [CART DEBUG] applyPromoCode: invalid code:', { code: code.toUpperCase() });
            return false;
          }

          const subtotal = get().getTotalPrice();
          if (promoCode.minPurchase && subtotal < promoCode.minPurchase) {
            console.log('❌ [CART DEBUG] applyPromoCode: minimum purchase not met:', {
              code: code.toUpperCase(),
              currentSubtotal: subtotal.toFixed(2),
              minPurchaseRequired: promoCode.minPurchase.toFixed(2)
            });
            return false;
          }

          console.log('✅ [CART DEBUG] applyPromoCode: success:', {
            code: promoCode.code,
            discount: promoCode.discount,
            type: promoCode.type,
            subtotal: subtotal.toFixed(2),
            minPurchase: promoCode.minPurchase
          });

          set({ appliedPromoCode: promoCode });
          return true;
        } catch (error) {
          console.error('🚨 [CART DEBUG] applyPromoCode: error:', error);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      removePromoCode: () => {
        const removedCode = get().appliedPromoCode;
        console.log('🏷️ [CART DEBUG] removePromoCode:', { 
          removedCode: removedCode?.code || 'None',
          discount: removedCode?.discount || 0,
          type: removedCode?.type || 'N/A'
        });
        set({ appliedPromoCode: undefined });
      },

      // Calculations
      getTotalItems: () => {
        const items = get().items;
        const totalItems = items.reduce((total, item) => total + item.quantity, 0);
        console.log('🛒 [CART DEBUG] getTotalItems:', {
          itemsCount: items.length,
          totalItems,
          itemBreakdown: items.map(item => ({ name: item.name, quantity: item.quantity }))
        });
        return totalItems;
      },

      getTotalPrice: () => {
        const items = get().items;
        const itemPrices = items.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          total: item.price * item.quantity
        }));
        const totalPrice = items.reduce((total, item) => total + (item.price * item.quantity), 0);
        console.log('💰 [CART DEBUG] getTotalPrice:', {
          itemsCount: items.length,
          itemPrices,
          totalPrice: totalPrice.toFixed(2)
        });
        return totalPrice;
      },

      getCartSummary: () => {
        console.log('📊 [CART DEBUG] === CART SUMMARY CALCULATION START ===');
        
        const subtotal = get().getTotalPrice();
        console.log('📊 [CART DEBUG] Step 1 - Subtotal:', subtotal.toFixed(2));
        
        let discount = 0;
        const promoCode = get().appliedPromoCode;
        console.log('📊 [CART DEBUG] Step 2 - Promo Code:', promoCode);
        
        if (promoCode && promoCode.isValid) {
          if (promoCode.type === 'percentage') {
            discount = subtotal * (promoCode.discount / 100);
            console.log('📊 [CART DEBUG] Percentage discount calculation:', {
              percentage: promoCode.discount,
              subtotal,
              discount: discount.toFixed(2)
            });
          } else {
            discount = promoCode.discount;
            console.log('📊 [CART DEBUG] Fixed discount:', discount.toFixed(2));
          }
        }

        const discountedSubtotal = Math.max(0, subtotal - discount);
        console.log('📊 [CART DEBUG] Step 3 - Discounted Subtotal:', {
          originalSubtotal: subtotal.toFixed(2),
          discount: discount.toFixed(2),
          discountedSubtotal: discountedSubtotal.toFixed(2)
        });

        const shipping = calculateShipping(discountedSubtotal);
        console.log('📊 [CART DEBUG] Step 4 - Shipping calculation:', {
          basedOnAmount: discountedSubtotal.toFixed(2),
          shipping: shipping.toFixed(2),
          logic: discountedSubtotal >= 75 ? 'FREE (≥$75)' : discountedSubtotal >= 50 ? 'REDUCED ($50-$75)' : 'STANDARD (<$50)'
        });

        const tax = calculateTax(discountedSubtotal);
        console.log('📊 [CART DEBUG] Step 5 - Tax calculation:', {
          basedOnAmount: discountedSubtotal.toFixed(2),
          taxRate: '8%',
          tax: tax.toFixed(2)
        });

        const total = discountedSubtotal + shipping + tax;
        console.log('📊 [CART DEBUG] Step 6 - Total calculation:', {
          discountedSubtotal: discountedSubtotal.toFixed(2),
          shipping: shipping.toFixed(2),
          tax: tax.toFixed(2),
          total: total.toFixed(2)
        });
        
        const totalSavings = get().getTotalSavings() + discount;
        console.log('📊 [CART DEBUG] Step 7 - Savings calculation:', {
          itemSavings: get().getTotalSavings().toFixed(2),
          promoDiscount: discount.toFixed(2),
          totalSavings: totalSavings.toFixed(2)
        });

        const summary = {
          subtotal,
          shipping,
          tax,
          discount,
          total: Math.max(0, total),
          totalItems: get().getTotalItems(),
          totalSavings,
        };

        console.log('📊 [CART DEBUG] === FINAL CART SUMMARY ===', {
          subtotal: summary.subtotal.toFixed(2),
          discount: summary.discount.toFixed(2),
          shipping: summary.shipping.toFixed(2),
          tax: summary.tax.toFixed(2),
          total: summary.total.toFixed(2),
          totalItems: summary.totalItems,
          totalSavings: summary.totalSavings.toFixed(2)
        });
        console.log('📊 [CART DEBUG] === CART SUMMARY CALCULATION END ===');

        return summary;
      },

      getTotalSavings: () => {
        const items = get().items;
        const savingsBreakdown = items.map(item => {
          const itemSavings = (item.originalPrice && item.originalPrice > item.price) 
            ? (item.originalPrice - item.price) * item.quantity 
            : 0;
          return {
            name: item.name,
            originalPrice: item.originalPrice || 0,
            currentPrice: item.price,
            quantity: item.quantity,
            savingsPerItem: item.originalPrice && item.originalPrice > item.price ? item.originalPrice - item.price : 0,
            totalSavings: itemSavings
          };
        });
        
        const totalSavings = items.reduce((savings, item) => {
          if (item.originalPrice && item.originalPrice > item.price) {
            return savings + ((item.originalPrice - item.price) * item.quantity);
          }
          return savings;
        }, 0);

        console.log('💎 [CART DEBUG] getTotalSavings:', {
          itemsWithSavings: savingsBreakdown.filter(item => item.totalSavings > 0),
          totalSavings: totalSavings.toFixed(2)
        });

        return totalSavings;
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

// Hydration-safe hook to prevent SSR mismatch
export const useCartStoreHydrated = () => {
  const store = useCartStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    console.log('🚀 [CART HYDRATION] Hydration started');
    setHydrated(true);
    console.log('✅ [CART HYDRATION] Hydration completed, cart items:', store.items.length);
  }, [store.items.length]);

  // During hydration, return the actual store but log the state
  useEffect(() => {
    if (hydrated) {
      console.log('🔄 [CART HYDRATION] Post-hydration state check:', {
        itemsCount: store.items.length,
        totalItems: store.getTotalItems(),
        totalPrice: store.getTotalPrice().toFixed(2),
        isHydrated: true
      });
    }
  }, [hydrated, store]);

  if (!hydrated) {
    console.log('⏳ [CART HYDRATION] Still hydrating, returning store with logging...');
    // During SSR/hydration, still return the store but with logging
    return {
      ...store,
      getTotalItems: () => {
        const count = store.items.reduce((total, item) => total + item.quantity, 0);
        console.log('🔢 [CART HYDRATION] getTotalItems during hydration:', count);
        return count;
      },
      getTotalPrice: () => {
        const price = store.items.reduce((total, item) => total + (item.price * item.quantity), 0);
        console.log('💰 [CART HYDRATION] getTotalPrice during hydration:', price.toFixed(2));
        return price;
      },
      getCartSummary: () => {
        const summary = store.getCartSummary();
        console.log('📊 [CART HYDRATION] getCartSummary during hydration:', summary);
        return summary;
      }
    };
  }

  return store;
};