import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { getErrorMessage } from '../utils/formatters';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  couponCode: '',
  subtotal: 0,
  discountAmount: 0,
  shippingFee: 0,
  freeShippingThreshold: 799,
  totalAmount: 0,
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshStoreState = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      setWishlist([]);
      setUnreadNotifications(0);
      return;
    }
    try {
      const [cartRes, wishRes, notifRes] = await Promise.all([
        api.get('/cart'),
        api.get('/wishlist'),
        api.get('/notifications'),
      ]);
      setCart(cartRes.data.cart || EMPTY_CART);
      setWishlist(wishRes.data.books || []);
      setUnreadNotifications(notifRes.data.unreadCount || 0);
    } catch {
      // Ignore transient errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshStoreState();
  }, [refreshStoreState]);

  const addToCart = async (bookId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add books to your cart.');
      return false;
    }
    setCartLoading(true);
    try {
      const { data } = await api.post('/cart/items', { bookId, quantity });
      setCart(data.cart);
      toast.success('Added to your shopping bag');
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    } finally {
      setCartLoading(false);
    }
  };

  const updateCartQuantity = async (bookId, quantity) => {
    setCartLoading(true);
    try {
      const { data } = await api.put(`/cart/items/${bookId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCartLoading(false);
    }
  };

  const removeFromCart = async (bookId) => {
    setCartLoading(true);
    try {
      const { data } = await api.delete(`/cart/items/${bookId}`);
      setCart(data.cart);
      toast.success('Removed from bag');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCartLoading(false);
    }
  };

  const applyCoupon = async (code) => {
    setCartLoading(true);
    try {
      const { data } = await api.post('/cart/coupon', { code });
      setCart(data.cart);
      toast.success(data.message || 'Coupon updated');
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    } finally {
      setCartLoading(false);
    }
  };

  const toggleWishlist = async (bookId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save books to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post(`/wishlist/toggle/${bookId}`);
      setWishlist(data.books || []);
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const wishlistIds = new Set(wishlist.map((b) => b._id));
  const cartItemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItemCount,
        cartLoading,
        wishlist,
        wishlistIds,
        unreadNotifications,
        refreshStoreState,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        applyCoupon,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
