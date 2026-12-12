
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Loader2 } from 'lucide-react';
import { getErrorMessage } from '../api/axios';
import { useCart } from '../context/CartContext';
import {
  applyCartCoupon,
  clearCart,
  removeCartCoupon,
  removeCartItem,
  updateCartItemQuantity,
} from '../services/cartService';
import './Cart.css';

export default function Cart() {
  const navigate = useNavigate();
  const { cart, cartItems: items, loading, refreshCart } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    if (cart.coupon) {
      setCouponCode(cart.coupon);
      setCouponApplied(true);
    } else {
      setCouponApplied(false);
    }
  }, [cart.coupon]);

  const updateQuantity = async (item, amount) => {
    const new_quantity = item.quantity + amount;
    if (new_quantity < 1 || new_quantity > 100 || busy) return;

    try {
      setBusy(true);
      await updateCartItemQuantity(item.productId, new_quantity);
      await refreshCart();
    } catch (err) {
      toast.error(getErrorMessage(err));
      await refreshCart();
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (productId) => {
    if (busy) return;

    try {
      setBusy(true);
      setRemovingId(productId);
      await removeCartItem(productId);
      await refreshCart();
    } catch (err) {
      toast.error(getErrorMessage(err));
      await refreshCart();
    } finally {
      setRemovingId(null);
      setBusy(false);
    }
  };

  const handleClearCart = async () => {
    if (busy) return;

    try {
      setBusy(true);
      await clearCart();
      setCouponCode('');
      setCouponMessage('');
      setCouponApplied(false);
      await refreshCart();
    } catch (err) {
      toast.error(getErrorMessage(err));
      await refreshCart();
    } finally {
      setBusy(false);
    }
  };

  const applyCoupon = async () => {
    if (busy) return;
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      if (cart.coupon) {
        try {
          setBusy(true);
          const res = await removeCartCoupon();
          setCouponMessage(res?.message || 'Coupon removed.');
          setCouponApplied(false);
          await refreshCart();
        } catch (err) {
          setCouponMessage(getErrorMessage(err));
          setCouponApplied(false);
          await refreshCart();
        } finally {
          setBusy(false);
        }
      } else {
        setCouponMessage('Please enter a coupon code.');
        setCouponApplied(false);
      }
      return;
    }

    try {
      setBusy(true);
      const res = await applyCartCoupon(code);
      setCouponMessage(res?.message || 'Coupon applied successfully!');
      setCouponApplied(true);
      await refreshCart();
    } catch (err) {
      setCouponMessage(getErrorMessage(err));
      setCouponApplied(false);
      await refreshCart();
    } finally {
      setBusy(false);
    }
  };

  const subtotal = cart.subtotal;
  const discountAmount = cart.discountAmount;
  const total = cart.total;

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <p>You have {items.length} items in your cart</p>
      </div>

      {loading && items.length === 0 ? (
        <div className="empty-cart">
          <h2>Loading your cart...</h2>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>
            Looks like you haven't added anything to your cart yet.
          </p>

          <button onClick={() => navigate('/products')}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <button className="clear-cart-btn" onClick={handleClearCart}>
            Clear Cart
          </button>

          <div className="cart-content">
            <div className="cart-products">
              {items.map((item) => (
                <div className="cart-product" key={item._id || item.productId}>
                  <img src={item.image} alt={item.name} />

                  <div className="product-info">
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                    <strong>${item.price.toFixed(2)}</strong>
                  </div>

                  <div className="quantity-control">
                    <button onClick={() => updateQuantity(item, -1)}>
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => updateQuantity(item, 1)}>
                      +
                    </button>
                  </div>

                  <div className="product-total">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>

                  <button
                    className="remove-btn"
                    disabled={busy}
                    onClick={() => removeItem(item.productId)}
                  >
                    {removingId === item.productId ? (
                      <Loader2 size={16} className="loader animate-spin" />
                    ) : (
                      'Remove'
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h2>Order Summary</h2>


              <div className="summary-row">
                <span>Subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>


              <div className="coupon-box">
                <h3>Have a Coupon?</h3>

                <div className="coupon-input-group">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCouponMessage('');
                    }}
                  />

                  <button onClick={applyCoupon}>
                    Apply
                  </button>
                </div>

                {couponMessage && (
                  <p
                    className={
                      couponApplied ? 'coupon-success' : 'coupon-error'
                    }
                  >
                    {couponMessage}
                  </p>
                )}
              </div>


              <div className="summary-row">
                <span>Shipping</span>
                <strong>Free</strong>
              </div>


              {discountAmount > 0 && (
                <div className="summary-row discount-row">
                  <span>Discount{cart.coupon ? ` (${cart.coupon})` : ''}</span>
                  <strong>-${discountAmount.toFixed(2)}</strong>
                </div>
              )}


              <div className="summary-row total">
                <span>Total</span>
                <strong>${total.toFixed(2)}</strong>
              </div>

              <button
                className="checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
