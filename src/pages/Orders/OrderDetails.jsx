import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Check,
    CreditCard,
    Loader2,
    MapPin,
    Package,
    XCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { orderServices } from '../../services/orderService';
import { Button } from '../../components/button';
import {
    Modal,
    ModalBody,
    ModalDescription,
    ModalFooter,
    ModalHeader,
    ModalTitle,
} from '../../components/modal';
import {
    formatEGP,
    formatOrderCode,
    formatOrderDate,
    formatStatusLabel,
} from './orderHelpers';

const checkDarkTheme = () => {
    if (typeof window === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
};

const statuseBadgesthemes = (status = '', isDark = false) => {
    const normalized = status.toLowerCase();
    switch (normalized) {
        case 'confirmed':
            return isDark
                ? 'bg-blue-950/50 text-blue-400 border-blue-800/60'
                : 'bg-blue-50 text-blue-600 border-blue-200/70';
        case 'shipped':
            return isDark
                ? 'bg-cyan-950/50 text-cyan-400 border-cyan-800/60'
                : 'bg-cyan-50 text-cyan-600 border-cyan-200/70';
        case 'delivered':
            return isDark
                ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/60'
                : 'bg-emerald-50 text-emerald-600 border-emerald-200/70';
        case 'processing':
            return isDark
                ? 'bg-indigo-950/50 text-indigo-400 border-indigo-800/60'
                : 'bg-indigo-50 text-indigo-600 border-indigo-200/70';
        case 'cancelled':
            return isDark
                ? 'bg-red-950/50 text-red-400 border-red-800/60'
                : 'bg-red-50 text-red-500 border-red-200/70';
        case 'pending':
        default:
            return isDark
                ? 'bg-amber-950/50 text-amber-400 border-amber-800/60'
                : 'bg-amber-50 text-amber-600 border-amber-200/70';
    }
};

function Skeleton({ classNames = '', isDark = false, ...props }) {
    return (
        <div
            data-slot="skeleton"
            className={`animate-pulse rounded-md ${isDark ? 'bg-slate-700' : 'bg-neutral-200'
                } ${classNames}`}
            {...props}
        />
    );
}

const PROGRESS_STEPS = [
    { key: 'pending', label: 'Pending' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
];

export default function OrderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { token } = useAuth();

    const [isDark, setIsDark] = useState(checkDarkTheme);
    const [order, setOrder] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    useEffect(() => {
        const syncTheme = () => setIsDark(checkDarkTheme());
        window.addEventListener('storage', syncTheme);
        window.addEventListener('themeChange', syncTheme);

        const observer = new MutationObserver(syncTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class', 'data-theme'],
        });

        return () => {
            window.removeEventListener('storage', syncTheme);
            window.removeEventListener('themeChange', syncTheme);
            observer.disconnect();
        };
    }, []);

    const fetchOrderDetails = async () => {
        setIsLoading(true);
        setError('');
        const res = await orderServices.getUserOrderById({ id, token });

        if (res.success && res.data) {
            setOrder(res.data);
        } else {
            setError(res.message);
            toast.error(res.message);
        }

        setIsLoading(false);
    };

    useEffect(() => {
        if (id) {
            fetchOrderDetails();
        }
    }, [id]);

    const handleConfirmCancel = async () => {
        const targetId = order?._id || order?.id || id;
        setIsCancelling(true);

        const res = await orderServices.cancelOrder(targetId);

        if (res.success) {
            toast.success(res.message);
            setOrder((prev) =>
                res.data ? res.data : prev ? { ...prev, status: 'cancelled' } : prev
            );
            setCancelModalOpen(false);
        } else {
            toast.error(res.message);
        }

        setIsCancelling(false);
    };

    const cardSurfaceClasses = isDark
        ? 'rounded-2xl border border-slate-700 bg-slate-800 shadow-xs transition-all duration-200 hover:border-slate-600 hover:shadow-lg hover:shadow-black/40'
        : 'rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-200 hover:border-slate-300/90 hover:shadow-md';

    if (isLoading) {
        return (
            <div
                className={`min-h-[calc(100vh-4rem)] px-4 py-8 transition-colors sm:px-6 lg:px-8 ${isDark ? 'bg-surface' : 'bg-slate-50/70'
                    }`}
            >
                <div className="mx-auto max-w-4xl space-y-6">
                    <div className="flex items-start justify-between">
                        <div className="space-y-2">
                            <Skeleton isDark={isDark} classNames="h-8 w-44" />
                            <Skeleton isDark={isDark} classNames="h-4 w-32" />
                        </div>
                        <Skeleton isDark={isDark} classNames="h-6 w-24 rounded-full" />
                    </div>
                    <Skeleton isDark={isDark} classNames="h-36 w-full rounded-2xl" />
                    <Skeleton isDark={isDark} classNames="h-40 w-full rounded-2xl" />
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <Skeleton isDark={isDark} classNames="h-44 w-full rounded-2xl" />
                        <Skeleton isDark={isDark} classNames="h-44 w-full rounded-2xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div
                className={`min-h-[calc(100vh-4rem)] px-4 py-12 transition-colors sm:px-6 lg:px-8 ${isDark ? 'bg-surface' : 'bg-slate-50/70'
                    }`}
            >
                <div
                    className={`mx-auto max-w-xl rounded-2xl border p-8 text-center shadow-xs transition-all duration-200 ${isDark
                            ? 'border-slate-700 bg-slate-800 hover:shadow-lg hover:shadow-black/40'
                            : 'border-slate-200 bg-white hover:shadow-md'
                        }`}
                >
                    <p
                        className={`text-sm font-medium ${isDark ? 'text-red-400' : 'text-red-600'
                            }`}
                    >
                        {error || 'Order not found'}
                    </p>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => navigate('/profile/orders')}
                    >
                        <ArrowLeft className="size-4" />
                        Back to My Orders
                    </Button>
                </div>
            </div>
        );
    }

    const orderId = order._id || order.id;
    const normalizedStatus = (order.status || '').toLowerCase();
    const isCancelled = normalizedStatus === 'cancelled';
    const canCancel = ['pending', 'confirmed'].includes(normalizedStatus);
    const currentStepIndex = PROGRESS_STEPS.findIndex(
        (step) => step.key === normalizedStatus
    );

    const items = Array.isArray(order.items) ? order.items : [];
    const shipping = order.shippingAddress || order.address || {};
    const recipientName =
        shipping.fullName ||
        shipping.name ||
        order.user?.name ||
        'Customer';
    const streetLine = [shipping.street, shipping.addressLine1, shipping.address]
        .filter(Boolean)
        .join(', ');
    const cityCountryLine = [shipping.city, shipping.country]
        .filter(Boolean)
        .join(', ');
    const phone = shipping.phone || shipping.phoneNumber || order.phone || '';
    const paymentMethod =
        order.paymentMethod || order.payment?.method || 'Cash';
    const totalAmount =
        order.totalPrice ?? order.totalAmount ?? order.total ?? 0;

    return (
        <div
            className={`min-h-[calc(100vh-4rem)] px-4 py-8 transition-colors sm:px-6 lg:px-8 ${isDark ? 'bg-surface' : 'bg-slate-50/70'
                }`}
        >
            <div className="mx-auto max-w-4xl space-y-6">
                {/* Back Link */}
                <div>
                    <button
                        type="button"
                        onClick={() => navigate('/profile/orders')}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${isDark
                                ? 'text-neutral-400 hover:text-indigo-400'
                                : 'text-slate-500 hover:text-indigo-600'
                            }`}
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to My Orders
                    </button>
                </div>

                {/* Title & Status Pill Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1
                            className={`text-2xl font-bold tracking-tight sm:text-3xl ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                }`}
                        >
                            Order Details
                        </h1>
                        <p
                            className={`mt-1 text-xs font-medium sm:text-sm ${isDark ? 'text-neutral-400' : 'text-slate-500'
                                }`}
                        >
                            Order{' '}
                            {order.orderNumber
                                ? `#${order.orderNumber}`
                                : formatOrderCode(orderId)}
                        </p>
                    </div>

                    <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${statuseBadgesthemes(
                            order.status,
                            isDark
                        )}`}
                    >
                        {formatStatusLabel(order.status)}
                    </span>
                </div>

                {/* Order Progress Card (Hidden when Cancelled) */}
                {!isCancelled && (
                    <section className={`${cardSurfaceClasses} p-5 sm:p-6`}>
                        <h2
                            className={`mb-6 text-sm font-bold sm:text-base ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                }`}
                        >
                            Order Progress
                        </h2>

                        <div className="overflow-x-auto pb-1">
                            <div className="relative flex min-w-[460px] items-start justify-between">
                                {PROGRESS_STEPS.map((step, index) => {
                                    const isCompleted =
                                        currentStepIndex >= 0 && index <= currentStepIndex;
                                    const isLineActive =
                                        currentStepIndex >= 0 && index < currentStepIndex;

                                    return (
                                        <div
                                            key={step.key}
                                            className="relative flex flex-1 flex-col items-center text-center"
                                        >
                                            {/* Connector Line to Next Step */}
                                            {index < PROGRESS_STEPS.length - 1 && (
                                                <div
                                                    className={`absolute top-4 left-1/2 h-[2px] w-full -translate-y-1/2 transition-colors ${isLineActive
                                                            ? isDark
                                                                ? 'bg-indigo-500'
                                                                : 'bg-indigo-600'
                                                            : isDark
                                                                ? 'bg-slate-700'
                                                                : 'bg-slate-200'
                                                        }`}
                                                />
                                            )}

                                            {/* Step Circle */}
                                            <div
                                                className={`relative z-10 flex size-8 items-center justify-center rounded-full border-2 transition-colors ${isCompleted
                                                        ? isDark
                                                            ? 'border-indigo-500 bg-indigo-500 text-white'
                                                            : 'border-indigo-600 bg-indigo-600 text-white'
                                                        : isDark
                                                            ? 'border-slate-600 bg-slate-700 text-neutral-500'
                                                            : 'border-slate-200 bg-slate-100 text-slate-400'
                                                    }`}
                                            >
                                                {isCompleted ? (
                                                    <Check className="size-4 stroke-[2.5]" />
                                                ) : (
                                                    <span
                                                        className={`size-2.5 rounded-full border-2 ${isDark
                                                                ? 'border-neutral-600'
                                                                : 'border-slate-300'
                                                            }`}
                                                    />
                                                )}
                                            </div>

                                            {/* Step Label */}
                                            <span
                                                className={`mt-2.5 text-xs font-medium ${isCompleted
                                                        ? isDark
                                                            ? 'text-indigo-400'
                                                            : 'text-indigo-600'
                                                        : isDark
                                                            ? 'text-neutral-500'
                                                            : 'text-slate-400'
                                                    }`}
                                            >
                                                {step.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                )}

                {/* Items Card */}
                <section className={`${cardSurfaceClasses} p-5 sm:p-6`}>
                    <div className="mb-4 flex items-center gap-2">
                        <Package
                            className={`size-4 sm:size-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'
                                }`}
                        />
                        <h2
                            className={`text-sm font-bold sm:text-base ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                }`}
                        >
                            Items
                        </h2>
                    </div>

                    {items.length === 0 ? (
                        <p
                            className={`text-xs ${isDark ? 'text-neutral-400' : 'text-slate-500'
                                }`}
                        >
                            No item details available for this order.
                        </p>
                    ) : (
                        <div
                            className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-slate-100'
                                }`}
                        >
                            {items.map((item, idx) => {
                                const qty = item.quantity ?? 1;
                                const unitPrice = item.price ?? item.unitPrice ?? 0;
                                const lineTotal = item.subtotal ?? qty * unitPrice;
                                const productName =
                                    item.name || item.title || item.product?.name || '';

                                return (
                                    <div
                                        key={item._id || item.id || idx}
                                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            {productName && (
                                                <p
                                                    className={`truncate text-sm font-medium ${isDark
                                                            ? 'text-neutral-200'
                                                            : 'text-slate-800'
                                                        }`}
                                                >
                                                    {productName}
                                                </p>
                                            )}
                                            <p
                                                className={`text-xs sm:text-sm ${isDark
                                                        ? 'text-neutral-400'
                                                        : 'text-slate-400'
                                                    }`}
                                            >
                                                Qty: {qty} × {formatEGP(unitPrice)}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 text-sm font-bold tabular-nums ${isDark
                                                    ? 'text-neutral-100'
                                                    : 'text-slate-900'
                                                }`}
                                        >
                                            {formatEGP(lineTotal)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Shipping Address & Payment Two-Column Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Shipping Address Card */}
                    <section className={`${cardSurfaceClasses} p-5 sm:p-6`}>
                        <div className="mb-4 flex items-center gap-2">
                            <MapPin
                                className={`size-4 sm:size-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'
                                    }`}
                            />
                            <h2
                                className={`text-sm font-bold sm:text-base ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                    }`}
                            >
                                Shipping Address
                            </h2>
                        </div>

                        <div
                            className={`space-y-1 text-xs leading-relaxed sm:text-sm ${isDark ? 'text-neutral-300' : 'text-slate-600'
                                }`}
                        >
                            <p
                                className={`font-semibold ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                    }`}
                            >
                                {recipientName}
                            </p>
                            {streetLine && <p>{streetLine}</p>}
                            {cityCountryLine && <p>{cityCountryLine}</p>}
                            {phone && (
                                <p
                                    className={`pt-0.5 font-medium ${isDark ? 'text-neutral-300' : 'text-slate-700'
                                        }`}
                                >
                                    {phone}
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Payment Card */}
                    <section
                        className={`${cardSurfaceClasses} flex flex-col justify-between p-5 sm:p-6`}
                    >
                        <div>
                            <div className="mb-4 flex items-center gap-2">
                                <CreditCard
                                    className={`size-4 sm:size-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'
                                        }`}
                                />
                                <h2
                                    className={`text-sm font-bold sm:text-base ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                        }`}
                                >
                                    Payment
                                </h2>
                            </div>

                            <p
                                className={`text-xs capitalize sm:text-sm ${isDark ? 'text-neutral-300' : 'text-slate-600'
                                    }`}
                            >
                                {paymentMethod}
                            </p>
                        </div>

                        <div
                            className={`mt-5 border-t pt-4 ${isDark ? 'border-slate-700' : 'border-slate-100'
                                }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className={`text-sm font-bold ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                        }`}
                                >
                                    Total
                                </span>
                                <span
                                    className={`text-base font-bold tabular-nums ${isDark ? 'text-indigo-400' : 'text-indigo-600'
                                        }`}
                                >
                                    {formatEGP(totalAmount)}
                                </span>
                            </div>
                            <p
                                className={`mt-1 text-xs ${isDark ? 'text-neutral-500' : 'text-slate-400'
                                    }`}
                            >
                                Placed on {formatOrderDate(order.createdAt)}
                            </p>
                        </div>
                    </section>
                </div>

                {/* Cancel Order Action (Only when Pending or Confirmed) */}
                {canCancel && (
                    <div className="flex justify-center pt-2">
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setCancelModalOpen(true)}
                            className={`rounded-lg px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-shadow hover:shadow-md ${isDark
                                    ? 'bg-red-600 hover:bg-red-500'
                                    : 'bg-red-600 hover:bg-red-700'
                                }`}
                        >
                            <XCircle className="size-4" />
                            Cancel Order
                        </Button>
                    </div>
                )}
            </div>

            {/* Cancel Order Confirmation Modal */}
            <Modal open={cancelModalOpen} onOpenChange={setCancelModalOpen} size="sm">
                <ModalHeader>
                    <ModalTitle>Cancel Order</ModalTitle>
                    <ModalDescription>
                        Are you sure you want to cancel order{' '}
                        {order.orderNumber
                            ? `#${order.orderNumber}`
                            : formatOrderCode(orderId)}
                        ? This action cannot be undone.
                    </ModalDescription>
                </ModalHeader>
                <ModalBody>
                    <p
                        className={`text-sm ${isDark ? 'text-neutral-300' : 'text-neutral-600'
                            }`}
                    >
                        Once cancelled, your order progress will stop immediately and the
                        items will be released back to inventory.
                    </p>
                </ModalBody>
                <ModalFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCancelModalOpen(false)}
                        disabled={isCancelling}
                    >
                        Keep Order
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleConfirmCancel}
                        disabled={isCancelling}
                    >
                        {isCancelling ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Cancelling...
                            </>
                        ) : (
                            'Confirm Cancellation'
                        )}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}