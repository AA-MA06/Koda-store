
import { useState } from 'react';
// import './TempCart.jsx';
import './Cart.css';

const initialItems = [
  {
    id: 1,
    name: 'Razer DeathAdder V3 Pro',
    category: 'Gaming Mouse',
    price: 89.99,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=300',
  },
  {
    id: 2,
    name: 'Wireless Headphones',
    category: 'Audio',
    price: 129.99,
    quantity: 2,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
  },
  {
    id: 3,
    name: 'Smart Watch',
    category: 'Accessories',
    price: 159.99,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300',
  },
];

export default function Cart() {
  const [items, setItems] = useState(initialItems);


  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const updateQuantity = (id, amount) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item
      )
    );
  };


  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };


  const handleClearCart = () => {
    setItems([]);
    setDiscount(0);
    setCouponCode('');
    setCouponMessage('');
    setCouponApplied(false);
  };


  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();

    if (code === 'SAVE10') {
      setDiscount(10);
      setCouponMessage('10% discount applied successfully!');
      setCouponApplied(true);
    } else if (code === 'SAVE20') {
      setDiscount(20);
      setCouponMessage('20% discount applied successfully!');
      setCouponApplied(true);
    } else {
      setDiscount(0);
      setCouponMessage('Invalid coupon code. Try again.');
      setCouponApplied(false);
    }
  };


  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount;

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <p>You have {items.length} items in your cart</p>
      </div>

      {items.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>
            Looks like you haven't added anything to your cart yet.
          </p>

          <button onClick={() => (window.location.href = '/products')}>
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
                <div className="cart-product" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="product-info">
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                    <strong>${item.price.toFixed(2)}</strong>
                  </div>

                  <div className="quantity-control">
                    <button onClick={() => updateQuantity(item.id, -1)}>
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => updateQuantity(item.id, 1)}>
                      +
                    </button>
                  </div>

                  <div className="product-total">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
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
                      setDiscount(0);
                      setCouponApplied(false);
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


              {discount > 0 && (
                <div className="summary-row discount-row">
                  <span>Discount ({discount}%)</span>
                  <strong>-${discountAmount.toFixed(2)}</strong>
                </div>
              )}


              <div className="summary-row total">
                <span>Total</span>
                <strong>${total.toFixed(2)}</strong>
              </div>

              <button className="checkout-btn">
                Proceed to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
