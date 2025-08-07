import { create } from 'zustand';
import { persist } from 'zustand/middleware';
// Note: AWS services temporarily disabled for development
// import { cartService } from '@/services/aws-database';
// import { getCurrentUser } from 'aws-amplify/auth';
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
  productId: string; // Reference to actual product ID
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  sessionId: string;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  syncWithDatabase: () => Promise<void>;
}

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

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      sessionId: generateSessionId(),

      addItem: async (product, quantity = 1) => {
        const items = get().items;
        const existingItem = items.find(item => item.productId === product.id);

        // Try to get category name if we have categoryId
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

        const cartItem: CartItem = {
          id: `cart_${product.id}`, // Temporary local ID
          productId: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.comparePrice,
          quantity: existingItem ? existingItem.quantity + quantity : quantity,
          image: product.images?.[0] || '',
          category: categoryName,
          inStock: (product.quantity || 0) > 0,
        };

        if (existingItem) {
          set({
            items: items.map(item =>
              item.productId === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({
            items: [...items, cartItem],
          });
        }

        // Note: AWS sync temporarily disabled for development
        // Sync with AWS Amplify for authenticated users
        // try {
        //   const user = await getCurrentUser();
        //   if (user) {
        //     await cartService.addToCart(product.id, quantity);
        //   }
        // } catch (error) {
        //   // User not authenticated, keep local storage only
        //   console.log('Guest user - keeping cart in local storage');
        // }
      },

      removeItem: async (id) => {
        const item = get().items.find(item => item.id === id);
        
        set({
          items: get().items.filter(item => item.id !== id),
        });

        // Note: AWS sync temporarily disabled for development
        // Sync with database
        // if (item) {
        //   try {
        //     await cartService.removeFromCart(item.id);
        //   } catch (error) {
        //     console.warn('Failed to sync cart removal with database:', error);
        //   }
        // }
      },

      updateQuantity: async (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        const item = get().items.find(item => item.id === id);

        set({
          items: get().items.map(item =>
            item.id === id ? { ...item, quantity } : item
          ),
        });

        // Note: AWS sync temporarily disabled for development
        // Sync with database
        // if (item) {
        //   try {
        //     await cartService.updateCartItem(item.id, quantity);
        //   } catch (error) {
        //     console.warn('Failed to sync cart update with database:', error);
        //   }
        // }
      },

      clearCart: async () => {
        set({ items: [] });

        // Note: AWS sync temporarily disabled for development
        // Sync with database
        // try {
        //   await cartService.clearCart(get().sessionId);
        // } catch (error) {
        //   console.warn('Failed to sync cart clear with database:', error);
        // }
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),

      // Note: AWS sync temporarily disabled for development
      // Sync local cart with AWS Amplify (authenticated users only)
      syncWithDatabase: async () => {
        // try {
        //   const user = await getCurrentUser();
        //   if (!user) return; // Skip sync for guest users

        //   const dbCartItems = await cartService.getCartItems();
          
        //   const items: CartItem[] = dbCartItems.map(dbItem => ({
        //     id: dbItem.id,
        //     productId: dbItem.productId,
        //     name: dbItem.product?.name || 'Unknown Product',
        //     price: dbItem.product?.price || 0,
        //     originalPrice: dbItem.product?.comparePrice,
        //     quantity: dbItem.quantity,
        //     image: dbItem.product?.images?.[0] || '',
        //     category: 'Unknown', // We'll load category separately if needed
        //     inStock: (dbItem.product?.quantity || 0) > 0,
        //   }));

        //   set({ items });
        // } catch (error) {
        //   console.warn('Failed to sync cart with AWS Amplify:', error);
        // }
        console.log('Cart sync with AWS temporarily disabled for development');
      },
    }),
    {
      name: 'iwishbag-cart',
      partialize: (state) => ({ items: state.items, sessionId: state.sessionId }),
    }
  )
);