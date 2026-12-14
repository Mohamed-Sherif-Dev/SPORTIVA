import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
    variantId: string;
    productId: string;
    slug: string;
    nameAr: string;
    nameEn: string;
    imageUrl: string | null;
    size: string | null;
    colorNameAr: string | null;
    colorNameEn: string | null;
    unitPrice: number;
    maxStock: number;
    quantity: number;
}

interface CartState {
    items: CartItem[];
    addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
    removeItem: (variantId: string) => void;
    updateQuantity: (variantId: string, quantity: number) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (newItem, quantity = 1) => {
                if (newItem.maxStock <= 0 || quantity <= 0) return;

                set((state) => {
                    const existing = state.items.find(
                        (i) => i.variantId === newItem.variantId
                    );

                    if (existing) {
                        const nextQty = Math.min(
                            existing.quantity + quantity,
                            newItem.maxStock
                        );
                        return {
                            items: state.items.map((i) =>
                                i.variantId === newItem.variantId
                                    ? { ...i, quantity: nextQty, maxStock: newItem.maxStock, unitPrice: newItem.unitPrice }
                                    : i
                            ),
                        };
                    }

                    return {
                        items: [
                            ...state.items,
                            {
                                ...newItem,
                                quantity: Math.min(quantity, newItem.maxStock),
                            },
                        ],
                    };
                });
            },

            removeItem: (variantId) => {
                set((state) => ({
                    items: state.items.filter((i) => i.variantId !== variantId),
                }));
            },

            updateQuantity: (variantId, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(variantId);
                    return;
                }

                set((state) => ({
                    items: state.items.map((i) =>
                        i.variantId === variantId
                            ? { ...i, quantity: Math.min(quantity, i.maxStock) }
                            : i
                    ),
                }));
            },

            clearCart: () => set({ items: [] }),

            getTotalItems: () =>
                get().items.reduce((sum, item) => sum + item.quantity, 0),

            getSubtotal: () =>
                get().items.reduce(
                    (sum, item) => sum + item.unitPrice * item.quantity,
                    0
                ),
        }),
        {
            name: "sportiva-cart",
        }
    )
);