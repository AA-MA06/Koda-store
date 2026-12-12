
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  FileText,
  ShoppingBag,
  LoaderCircle,
  Package,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

const inputClass =
  'mt-1.5 w-full rounded-md border border-[#E3E5EB] bg-white px-3 py-2.5 text-sm text-[#252A35] outline-none transition placeholder:text-[#A5AAB5] focus:border-[#5145E5] focus:ring-2 focus:ring-[#5145E5]/10';

function Field({ label, name, value, onChange, error, required = false, ...props }) {
  return (
    <div className="min-w-0">
      <label htmlFor={name} className="block text-xs font-medium text-[#475467]">
        {label}{required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        className={`${inputClass} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

const money = (value) =>
  new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);

function getProductImage(item) {
  const product = item.product && typeof item.product === 'object'
    ? item.product
    : {};

  return (
    item.image ||
    item.images?.[0]?.url ||
    product.image ||
    product.images?.[0]?.url ||
    ''
  );
}

function getProductName(item) {
  const product = item.product && typeof item.product === 'object'
    ? item.product
    : {};

  return item.name || product.name || 'Product';
}

export default function Checkout() {
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const submissionLock = useRef(false);

  const [cart, setCart] = useState(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [cartError, setCartError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    country: 'Egypt',
    city: '',
    address: '',
    postalCode: '',
    customerNote: '',
    paymentMethod: 'cash',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;

    async function loadCart() {
      setLoadingCart(true);
      setCartError('');

      try {
        const response = await api.get('/carts');
        const data = response.data?.data || response.data?.cart || response.data;

        if (!active) return;
        setCart(data || { items: [] });
      } catch (error) {
        if (!active) return;
        setCartError(
          error.response?.data?.message ||
          'Unable to load your cart. Please try again.'
        );
      } finally {
        if (active) setLoadingCart(false);
      }
    }

    loadCart();

    return () => {
      active = false;
    };
  }, []);

  const items = Array.isArray(cart?.items) ? cart.items : [];

  const subtotal = useMemo(() => {
    if (cart?.subtotal != null) return Number(cart.subtotal) || 0;

    return items.reduce(
      (sum, item) =>
        sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0
    );
  }, [cart, items]);

  const discount = Number(cart?.discountAmount ?? cart?.discount ?? 0) || 0;

  const shippingFee =
    cart?.shippingFee != null
      ? Number(cart.shippingFee)
      : cart?.shipping != null
        ? Number(cart.shipping)
        : subtotal >= 1000
          ? 0
          : null;

  const tax =
    cart?.tax != null
      ? Number(cart.tax)
      : null;

  const displayedTotal =
    cart?.totalPrice != null
      ? Number(cart.totalPrice)
      : cart?.total != null && shippingFee === 0 && tax === 0
        ? Number(cart.total)
        : null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setSubmitError('');
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }

    const phone = form.phone.trim();
    if (!phone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!/^\+?[0-9\s()-]{8,20}$/.test(phone)) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

    if (!form.country.trim()) {
      nextErrors.country = 'Country is required.';
    }

    if (!form.city.trim()) {
      nextErrors.city = 'City is required.';
    }

    if (!form.address.trim()) {
      nextErrors.address = 'Address is required.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstField = Object.keys(nextErrors)[0];
      document.getElementById(firstField)?.focus();
      return false;
    }

    return true;
  };

  const handleSubmit = async (event) => {
    if (submissionLock.current) return;
    event.preventDefault();
    setSubmitError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    if (items.length === 0) {
      setSubmitError('Your cart is empty. Add products before placing an order.');
      return;
    }

    submissionLock.current = true;

    const orderDetails = {
      shippingAddress: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        country: form.country.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
      },
      paymentMethod: 'cash',
      customerNote: form.customerNote.trim(),
    };

    setSubmitting(true);

    try {
      const response = await api.post('/orders', orderDetails);
      const data = response.data?.data || response.data;
      const order = data?.order;

      if (data?.success === false || !order) {
        throw new Error(data?.message || 'The order could not be confirmed.');
      }

      setSuccessMessage('Your order has been placed successfully.');

      try {
        await refreshCart();
      } catch {
        // The order was already accepted by the server.
      }

      navigate('/order-success', {
        replace: true,
        state: { order },
      });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
      submissionLock.current = false;
    }
  };

  const cardClass =
    'rounded-xl border border-[#ECEEF2] bg-white p-5 shadow-[0_2px_12px_rgba(16,24,40,0.03)] sm:p-6';

  const sectionTitle =
    'mb-5 flex items-center gap-2.5 text-sm font-semibold text-[#252A35]';

  if (loadingCart) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center bg-[#FAFBFD]">
        <div className="flex items-center gap-3 text-sm text-[#667085]">
          <LoaderCircle className="animate-spin text-[#5145E5]" size={22} />
          Loading your checkout...
        </div>
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto mb-3 text-red-500" size={36} />
        <h1 className="text-xl font-bold text-[#252A35]">Unable to load checkout</h1>
        <p className="mt-2 text-sm text-[#667085]">{cartError}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 rounded-lg bg-[#5145E5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4338CA]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#FAFBFD] px-4">
        <div className="w-full max-w-md rounded-xl border border-[#ECEEF2] bg-white p-8 text-center shadow-sm">
          <ShoppingBag className="mx-auto mb-4 text-[#8175D3]" size={42} />
          <h1 className="text-xl font-bold text-[#252A35]">Your cart is empty</h1>
          <p className="mt-2 text-sm text-[#667085]">
            Add some products to your cart before checking out.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-lg bg-[#5145E5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
          >
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-[1015px]">
        <div className="mb-6 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#252A35]">
            Checkout
          </h1>
          <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-medium text-[#5145E5]">
            Secure checkout
          </span>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3.5 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2.08fr)_minmax(290px,1fr)] lg:gap-6">
            <div className="space-y-5">
              <section className={cardClass}>
                <h2 className={sectionTitle}>
                  <MapPin size={17} className="text-[#8175D3]" />
                  Shipping Address
                </h2>

                <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                  <Field
                    label="Full Name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    error={errors.fullName}
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                  />

                  <Field
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    required
                    autoComplete="tel"
                    placeholder="+20 1xxxxxxxxx"
                  />

                  <Field
                    label="Country"
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    error={errors.country}
                    required
                    autoComplete="country-name"
                  />

                  <Field
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    error={errors.city}
                    required
                    autoComplete="address-level2"
                    placeholder="Enter your city"
                  />

                  <div className="sm:col-span-2">
                    <Field
                      label="Address"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      error={errors.address}
                      required
                      autoComplete="street-address"
                      placeholder="Street, building, apartment..."
                    />
                  </div>

                  <Field
                    label="Postal Code"
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleChange}
                    autoComplete="postal-code"
                    placeholder="Optional"
                  />
                </div>
              </section>

              <section className={cardClass}>
                <h2 className={sectionTitle}>
                  <CreditCard size={17} className="text-[#8175D3]" />
                  Payment Method
                </h2>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-[#8278D9] bg-[#EDF1FE] p-4 transition hover:bg-[#E8EBFC]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={form.paymentMethod === 'cash'}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#5145E5]"
                  />
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E1E4FF] text-[#5145E5]">
                    <Package size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[#252A35]">
                      Cash on Delivery
                    </span>
                    <span className="mt-0.5 block text-xs text-[#667085]">
                      Pay when you receive your order
                    </span>
                  </span>
                  <CheckCircle2 className="ml-auto text-[#5145E5]" size={18} />
                </label>
              </section>

              <section className={cardClass}>
                <h2 className={sectionTitle}>
                  <FileText size={17} className="text-[#8175D3]" />
                  Order Notes <span className="font-normal text-[#98A0AE]">(Optional)</span>
                </h2>

                <textarea
                  id="customerNote"
                  name="customerNote"
                  rows={3}
                  value={form.customerNote}
                  onChange={handleChange}
                  placeholder="Any special instructions for your order..."
                  className={`${inputClass} min-h-[85px] resize-y`}
                />
              </section>
            </div>

            <aside className={`${cardClass} lg:sticky lg:top-24`}>
              <h2 className="mb-5 text-sm font-semibold text-[#252A35]">
                Order Summary
              </h2>

              <div className="space-y-4">
                {items.map((item, index) => {
                  const image = getProductImage(item);
                  const name = getProductName(item);
                  const quantity = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;

                  return (
                    <div
                      key={item._id || item.product?._id || item.product || index}
                      className="flex items-center gap-3"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={name}
                          className="h-11 w-11 shrink-0 rounded-md border border-[#ECEEF2] object-cover"
                        />
                      ) : (
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#F1F2F8] text-[#8175D3]">
                          <Package size={19} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#252A35]">
                          {name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#98A0AE]">
                          Qty: {quantity}
                        </p>
                      </div>

                      <p className="shrink-0 text-xs font-semibold text-[#252A35]">
                        {money(price * quantity)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="my-5 border-t border-[#EAECF0]" />

              <div className="space-y-3 text-xs">
                <div className="flex justify-between gap-3 text-[#667085]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#344054]">{money(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between gap-3 text-[#667085]">
                    <span>Discount</span>
                    <span className="font-medium text-green-600">-{money(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between gap-3 text-[#667085]">
                  <span>Shipping</span>
                  <span className="font-medium text-[#344054]">
                    {shippingFee === 0 ? 'Free' : shippingFee != null ? money(shippingFee) : 'Calculated by store'}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-[#667085]">
                  <span>Tax</span>
                  <span className="font-medium text-[#344054]">
                    {tax != null ? money(tax) : 'Calculated by store'}
                  </span>
                </div>
              </div>

              <div className="my-4 border-t border-[#EAECF0]" />

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-[#252A35]">Total</span>
                <span className="text-sm font-bold text-[#5145E5]">
                  {displayedTotal != null ? money(displayedTotal) : 'Confirmed by store'}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#5145E5] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] focus:outline-none focus:ring-4 focus:ring-[#5145E5]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>

              <p className="mt-3 text-center text-[11px] leading-5 text-[#98A0AE]">
                Your final shipping, tax and order total are confirmed by the store.
              </p>

              <Link
                to="/cart"
                className="mt-3 block text-center text-xs font-medium text-[#667085] transition hover:text-[#5145E5]"
              >
                Return to cart
              </Link>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}

