import { createContext, useContext, useReducer, type ReactNode, useCallback } from 'react';
import type { CartItem, MenuItem, SelectedCustomization } from '../types';

interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  deliveryFee: number;
  discount: number;
  scheduledFor?: Date;
  timeSlot?: { start: string; end: string; discountPercent: number };
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { item: MenuItem; restaurantId: string; customizations?: SelectedCustomization[] } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { itemId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_DELIVERY_FEE'; payload: number }
  | { type: 'SET_DISCOUNT'; payload: number }
  | { type: 'SET_SCHEDULE'; payload: { date: Date; timeSlot: { start: string; end: string; discountPercent: number } } | null }
  | { type: 'RESTORE_CART'; payload: CartState };

const initialState: CartState = {
  items: [],
  restaurantId: null,
  deliveryFee: 0,
  discount: 0,
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item, restaurantId, customizations } = action.payload;
      // If cart has items from different restaurant, clear first
      if (state.restaurantId && state.restaurantId !== restaurantId) {
        return {
          ...initialState,
          items: [{ menuItem: item, quantity: 1, customizations }],
          restaurantId,
        };
      }

      const existingIndex = state.items.findIndex(
        (i) => i.menuItem.id === item.id &&
          JSON.stringify(i.customizations) === JSON.stringify(customizations)
      );

      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex].quantity += 1;
        return { ...state, items: newItems, restaurantId };
      }

      return {
        ...state,
        items: [...state.items, { menuItem: item, quantity: 1, customizations }],
        restaurantId,
      };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter((_, index) => index !== parseInt(action.payload));
      if (newItems.length === 0) {
        return { ...initialState };
      }
      return { ...state, items: newItems };
    }

    case 'UPDATE_QUANTITY': {
      const { itemId, quantity } = action.payload;
      if (quantity <= 0) {
        const newItems = state.items.filter((_, index) => index !== parseInt(itemId));
        if (newItems.length === 0) {
          return { ...initialState };
        }
        return { ...state, items: newItems };
      }
      const newItems = [...state.items];
      newItems[parseInt(itemId)].quantity = quantity;
      return { ...state, items: newItems };
    }

    case 'CLEAR_CART':
      return { ...initialState };

    case 'SET_DELIVERY_FEE':
      return { ...state, deliveryFee: action.payload };

    case 'SET_DISCOUNT':
      return { ...state, discount: action.payload };

    case 'SET_SCHEDULE':
      return { ...state, scheduledFor: action.payload?.date, timeSlot: action.payload?.timeSlot };

    case 'RESTORE_CART':
      return action.payload;

    default:
      return state;
  }
}

interface CartContextType {
  state: CartState;
  addItem: (item: MenuItem, restaurantId: string, customizations?: SelectedCustomization[]) => void;
  removeItem: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  clearCart: () => void;
  setDeliveryFee: (fee: number) => void;
  setDiscount: (discount: number) => void;
  setSchedule: (date: Date | null, timeSlot?: { start: string; end: string; discountPercent: number } | null) => void;
  getSubtotal: () => number;
  getTotal: () => number;
  getItemCount: () => number;
  isEmpty: boolean;
  canCheckout: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = useCallback(
    (item: MenuItem, restaurantId: string, customizations?: SelectedCustomization[]) => {
      dispatch({ type: 'ADD_ITEM', payload: { item, restaurantId, customizations } });
    },
    []
  );

  const removeItem = useCallback((index: number) => {
    dispatch({ type: 'REMOVE_ITEM', payload: index.toString() });
  }, []);

  const updateQuantity = useCallback((index: number, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId: index.toString(), quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const setDeliveryFee = useCallback((fee: number) => {
    dispatch({ type: 'SET_DELIVERY_FEE', payload: fee });
  }, []);

  const setDiscount = useCallback((discount: number) => {
    dispatch({ type: 'SET_DISCOUNT', payload: discount });
  }, []);

  const setSchedule = useCallback(
    (date: Date | null, timeSlot?: { start: string; end: string; discountPercent: number } | null) => {
      dispatch({
        type: 'SET_SCHEDULE',
        payload: date ? { date, timeSlot: timeSlot! } : null,
      });
    },
    []
  );

  const getSubtotal = useCallback(() => {
    return state.items.reduce((sum, item) => {
      const customizationPrice = item.customizations?.reduce((s, c) => s + c.price, 0) || 0;
      return sum + (item.menuItem.price + customizationPrice) * item.quantity;
    }, 0);
  }, [state.items]);

  const getTotal = useCallback(() => {
    const subtotal = getSubtotal();
    return subtotal + state.deliveryFee - state.discount;
  }, [state.deliveryFee, state.discount, getSubtotal]);

  const getItemCount = useCallback(() => {
    return state.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [state.items]);

  const value: CartContextType = {
    state,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    setDeliveryFee,
    setDiscount,
    setSchedule,
    getSubtotal,
    getTotal,
    getItemCount,
    isEmpty: state.items.length === 0,
    canCheckout: state.items.length > 0 && getTotal() > 0,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}