import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {CartItem} from '../../../types/cart';

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const CartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const index = state.items.findIndex(
        item => item.product.id === action.payload.product.id,
      );
      if (index >= 0) {
        // Replace the existing item completely instead of incrementing
        state.items[index] = action.payload;
      } else {
        state.items.push({...action.payload});
      }
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(item => item.product.id !== action.payload);
    },
    incrementQuantity: (state, action: PayloadAction<number>) => {
      const index = state.items.findIndex(item => item.product.id === action.payload);
      if (index >= 0) {
        state.items[index].quantity += 1;
      }
    },
    decrementQuantity: (state, action: PayloadAction<number>) => {
      const index = state.items.findIndex(item => item.product.id === action.payload);
      if (index >= 0 && state.items[index].quantity > 1) {
        state.items[index].quantity -= 1;
      } else {
        state.items.splice(index, 1);
      }
    },
    clearCart: state => {
      state.items = [];
    },
    // appointmentVerification: (
    //   state,
    //   action: PayloadAction<{id: string; appointmentStatus: boolean}>,
    // ) => {
    //   const index = state.items.findIndex(
    //     item => item.product.id === action.payload?.id,
    //   );
    //   if (index >= 0) {
    //     state.items[index].appointmentStatus =
    //       action.payload?.appointmentStatus;
    //   }
    // },
    updateCartItem(
      state,
      action: PayloadAction<{id: number; updates: Partial<CartItem>}>,
    ) {
      const {id, updates} = action.payload;
      const index = state.items.findIndex(item => item.product.id === id);
      if (index !== -1) {
        state.items[index] = {...state.items[index], ...updates};
      }
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  // appointmentVerification,
  updateCartItem,
} = CartSlice.actions;

export default CartSlice.reducer;
