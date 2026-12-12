import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { getCart } from '../services/cartService';

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountAmount: 0,
  total: 0,
  coupon: null,
};

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { token } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartItems, setCartItems] = useState([]);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));
  const requestIdRef = useRef(0);

  const refreshCart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!localStorage.getItem('token')) {
      setCart(EMPTY_CART);
      setCartItems([]);
      setItemCount(0);
      setLoading(false);
      return EMPTY_CART;
    }

    setLoading(true);
    try {
      const nextCart = await getCart();
      if (requestId !== requestIdRef.current) return nextCart;

      setCart(nextCart);
      setCartItems(nextCart.items);
      setItemCount(nextCart.itemCount);
      return nextCart;
    } catch {
      if (requestId !== requestIdRef.current) return EMPTY_CART;

      setCart(EMPTY_CART);
      setCartItems([]);
      setItemCount(0);
      return EMPTY_CART;
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const refreshCartItems = useCallback(async () => {
    const nextCart = await refreshCart();
    return nextCart.items;
  }, [refreshCart]);

  useEffect(() => {
    refreshCart();
  }, [token, refreshCart]);

  return (
    <CartContext.Provider
      value={{ cart, cartItems, itemCount, loading, refreshCart, refreshCartItems }}
    >
      {children}
    </CartContext.Provider>
  );
}
