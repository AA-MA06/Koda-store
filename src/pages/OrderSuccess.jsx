import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, ShoppingBag } from 'lucide-react';

const money = (value) =>
  new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);

export default function OrderSuccess() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#FAFBFD] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#ECEEF2] bg-white p-8 text-center shadow-sm">
          <Package className="mx-auto mb-4 text-[#8175D3]" size={42} />
          <h1 className="text-xl font-bold text-[#252A35]">Order information unavailable</h1>
          <p className="mt-2 text-sm text-[#667085]">
            We couldn't find the order details on this page. You can check your orders from your account.
          </p>
          <Link
            to="/profile/orders"
            className="mt-6 inline-flex rounded-lg bg-[#5145E5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4338CA]"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  const address = order.shippingAddress || {};

  return (
    <main className="min-h-[70vh] bg-[#FAFBFD] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <section className="rounded-2xl border border-[#ECEEF2] bg-white p-6 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-green-50">
            <CheckCircle2 size={38} className="text-green-600" />
          </div>

          <p className="text-sm font-semibold text-green-600">Order confirmed</p>
          <h1 className="mt-2 text-2xl font-bold text-[#252A35]">
            Thank you for your order!
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Your order has been placed successfully.
          </p>

          <div className="mt-7 rounded-xl bg-[#F8F8FC] p-4">
            <p className="text-xs text-[#667085]">Order Number</p>
            <p className="mt-1 break-all text-base font-bold text-[#5145E5]">
              {order._id || order.id || 'Confirmed'}
            </p>
          </div>

          <div className="mt-6 space-y-4 text-left">
            <div className="flex items-center gap-2 border-b border-[#EAECF0] pb-3">
              <Package size={18} className="text-[#8175D3]" />
              <h2 className="text-sm font-semibold text-[#252A35]">Order Details</h2>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-[#667085]">Status</span>
              <span className="font-medium capitalize text-[#252A35]">
                {order.status || 'Confirmed'}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-[#667085]">Payment Method</span>
              <span className="font-medium text-[#252A35]">
                {order.paymentMethod === 'cash' ? 'Cash on Delivery' : order.paymentMethod}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-[#667085]">Payment Status</span>
              <span className="font-medium capitalize text-[#252A35]">
                {order.paymentStatus || 'Pending'}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-t border-[#EAECF0] pt-4">
              <span className="text-sm font-bold text-[#252A35]">Total</span>
              <span className="text-base font-bold text-[#5145E5]">
                {money(order.totalPrice)}
              </span>
            </div>

            <div className="flex items-center gap-2 border-b border-[#EAECF0] pb-3 pt-3">
              <MapPin size={18} className="text-[#8175D3]" />
              <h2 className="text-sm font-semibold text-[#252A35]">Shipping Address</h2>
            </div>

            <div className="text-sm leading-6 text-[#475467]">
              <p className="font-semibold text-[#252A35]">{address.fullName}</p>
              <p>{address.phone}</p>
              <p>{address.address}</p>
              <p>{[address.city, address.postalCode, address.country].filter(Boolean).join(', ')}</p>
            </div>
          </div>

          {Array.isArray(order.items) && order.items.length > 0 && (
            <div className="mt-6 border-t border-[#EAECF0] pt-5 text-left">
              <h2 className="mb-3 text-sm font-semibold text-[#252A35]">Items Ordered</h2>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={item._id || item.product || index} className="flex justify-between gap-3 text-sm">
                    <span className="text-[#475467]">
                      {item.name || 'Product'} × {item.quantity || 1}
                    </span>
                    <span className="shrink-0 font-medium text-[#252A35]">
                      {money((Number(item.price) || 0) * (Number(item.quantity) || 1))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/profile/orders"
              className="rounded-lg bg-[#5145E5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
            >
              View My Orders
            </Link>
            <Link
              to="/products"
              className="rounded-lg border border-[#D0D5DD] px-6 py-3 text-sm font-semibold text-[#344054] transition hover:bg-[#F9FAFB]"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
