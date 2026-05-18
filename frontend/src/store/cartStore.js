import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: async (meal, isLoggedIn) => {
        const items = get().items;
        const existing = items.find((i) => i.meal._id === meal._id);
        if (existing) {
          set({ items: items.map((i) => i.meal._id === meal._id ? { ...i, quantity: i.quantity + 1 } : i) });
        } else {
          set({ items: [...items, { meal, quantity: 1, price: meal.price }] });
        }
        if (isLoggedIn) {
          try { await api.post('/cart/add', { mealId: meal._id, quantity: 1 }); } catch {}
        }
      },

      updateItem: async (mealId, quantity, isLoggedIn) => {
        if (quantity <= 0) {
          get().removeItem(mealId, isLoggedIn);
          return;
        }
        set({ items: get().items.map((i) => i.meal._id === mealId ? { ...i, quantity } : i) });
        if (isLoggedIn) {
          try { await api.put('/cart/update', { mealId, quantity }); } catch {}
        }
      },

      removeItem: async (mealId, isLoggedIn) => {
        set({ items: get().items.filter((i) => i.meal._id !== mealId) });
        if (isLoggedIn) {
          try { await api.delete(`/cart/remove/${mealId}`); } catch {}
        }
      },

      clearCart: () => set({ items: [] }),

      syncFromServer: async () => {
        try {
          const { data } = await api.get('/cart');
          const serverItems = data.data.cart?.items || [];
          if (serverItems.length > 0) set({ items: serverItems });
        } catch {}
      },

      getTotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      getCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'cart-storage' }
  )
);
