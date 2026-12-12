import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Loader2, PackageOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { orderServices } from '../../services/orderService';
import { Button } from '../../components/button';
import {
    formatEGP,
    formatOrderCode,
    formatOrderDate,
    formatStatusLabel,
} from './orderHelpers';

const PAGE_LIMIT = 6;

function Skeleton({ classNames, ...props }) {
    return (
        <div
            data-slot="skeleton"
            className={`animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-800 ${classNames}`}
            {...props}
        />
    );
}

const checkDarkTheme = () => {
    if (typeof window === 'undefined') return false;
    const theme = localStorage.getItem('theme');
    return theme === 'dark';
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

export default function MyOrders() {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [isDark, setIsDark] = useState(checkDarkTheme);
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState('');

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

    const fetchOrders = async (pageToLoad = 1, append = false) => {
        if (append) {
            setIsLoadingMore(true);
        } else {
            setIsLoading(true);
            setError('');
        }

        const res = await orderServices.getUserOrders({ token });

        if (res.success) {
            console.log('Fetched orders:', res.message, res.data);
            const incoming = res.data.orders || [];
            setOrders((prev) => (append ? [...prev, ...incoming] : incoming));
            setPage(res.data.currentPage || pageToLoad);
            setTotalPages(res.data.totalPages || 1);
            setTotalOrders(res.data.total ?? incoming.length);
        } else {
            setError(res.message);
            toast.error(res.message);
        }

        setIsLoading(false);
        setIsLoadingMore(false);
    };

    useEffect(() => {
        fetchOrders(1, false);
    }, []);

    const handleLoadMore = () => {
        if (isLoadingMore || page >= totalPages) return;
        fetchOrders(page + 1, true);
    };

    const hasMoreOrders =
        page < totalPages && (totalOrders === 0 || orders.length < totalOrders);

    return (
        <div
            className={`min-h-[calc(100vh-9.5rem)] mx-auto mt-6 max-w-7xl px-4 py-8 transition-colors sm:px-6 lg:px-8 rounded-2xl ${isDark ? 'bg-[#162036] border-slate-700/80 text-slate-100' : 'bg-slate-50/70'
                }`}
        >
            <div className="mx-auto max-w-4xl">
                {/* Page Header */}
                <div className="mb-6 flex items-center justify-between">
                    <h1
                        className={`text-2xl font-bold tracking-tight sm:text-3xl ${isDark ? 'text-neutral-100' : 'text-slate-900'
                            }`}
                    >
                        My Orders
                    </h1>
                    {!isLoading && totalOrders > 0 && (
                        <span
                            className={`text-xs font-medium ${isDark ? 'text-neutral-400' : 'text-slate-500'
                                }`}
                        >
                            Showing {orders.length} of {totalOrders}
                        </span>
                    )}
                </div>

                {/* Skeleton loading state */}
                {isLoading ? (
                    <div className="space-y-4">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center justify-between rounded-2xl border p-5 shadow-xs ${isDark
                                    ? 'border-neutral-800 bg-neutral-900'
                                    : 'border-slate-200/80 bg-white'
                                    }`}
                            >
                                <div className="space-y-2.5">
                                    <div className="flex items-center gap-2.5">
                                        <Skeleton className="h-5 w-24" />
                                        <Skeleton className="h-5 w-20 rounded-full" />
                                    </div>
                                    <Skeleton className="h-4 w-28" />
                                    <Skeleton className="h-3.5 w-16" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-6 w-28" />
                                    <Skeleton className="h-5 w-5 rounded-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error && orders.length === 0 ? (
                    /* Error State */
                    <div
                        className={`rounded-2xl border p-8 text-center shadow-xs transition-all duration-200 ${isDark
                            ? 'border-red-900/50 bg-neutral-900 hover:shadow-lg hover:shadow-black/40'
                            : 'border-red-200 bg-white hover:shadow-md'
                            }`}
                    >
                        <p
                            className={`text-sm font-medium ${isDark ? 'text-red-400' : 'text-red-600'
                                }`}
                        >
                            {error}
                        </p>
                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => fetchOrders(1, false)}
                        >
                            Try Again
                        </Button>
                    </div>
                ) : orders.length === 0 ? (
                    /* Empty state */
                    <div
                        className={`flex flex-col items-center justify-center rounded-2xl border px-6 py-14 text-center shadow-xs transition-all duration-200 ${isDark
                            ? 'border-neutral-800 bg-neutral-900 hover:border-neutral-700 hover:shadow-lg hover:shadow-black/40'
                            : 'border-slate-200/80 bg-white hover:border-slate-300/90 hover:shadow-md'
                            }`}
                    >
                        {/* icon */}
                        <div
                            className={`mb-3 flex size-12 items-center justify-center rounded-full ${isDark
                                ? 'bg-indigo-950/60 text-indigo-400'
                                : 'bg-indigo-50 text-indigo-600'
                                }`}
                        >
                            <PackageOpen className="size-6" />
                        </div>
                        <h2
                            className={`text-base font-semibold ${isDark ? 'text-neutral-100' : 'text-slate-900'
                                }`}
                        >
                            No orders yet
                        </h2>
                        <p
                            className={`mt-1 max-w-sm text-sm ${isDark ? 'text-neutral-400' : 'text-slate-500'
                                }`}
                        >
                            When you place an order, it will appear here so you can track its
                            delivery status.
                        </p>
                        <Button
                            className="mt-5 bg-indigo-600 text-white shadow-xs transition-all hover:bg-indigo-700 hover:shadow-md dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-500"
                            onClick={() => navigate('/products')}
                        >
                            Start Shopping
                        </Button>
                    </div>
                ) : (
                    /* Orders list */
                    <>
                        <div className="space-y-4">
                            {orders.map((order) => {
                                const orderId = order._id || order.id;
                                const itemsCount = Array.isArray(order.items)
                                    ? order.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
                                    : order.itemsCount ?? 0;
                                const totalAmount =
                                    order.totalPrice ?? order.totalAmount ?? order.total ?? 0;

                                return (
                                    <button
                                        key={orderId}
                                        type="button"
                                        onClick={() => navigate(`/profile/orders/${orderId}`)}
                                        className={`group flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left shadow-xs transition-all duration-200 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none sm:px-6 sm:py-5 ${isDark
                                            ? 'border-neutral-800 bg-neutral-900 hover:border-indigo-700 hover:shadow-lg hover:shadow-black/40'
                                            : 'border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-md'
                                            }`}
                                    >
                                        {/* Left : Order code + Status pill, Date, Item count */}
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span
                                                    className={`text-sm font-bold tracking-wide sm:text-base ${isDark
                                                        ? 'text-neutral-100'
                                                        : 'text-slate-900'
                                                        }`}
                                                >
                                                    {order.orderNumber
                                                        ? `#${order.orderNumber}`
                                                        : formatOrderCode(orderId)}
                                                </span>
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statuseBadgesthemes(
                                                        order.status,
                                                        isDark
                                                    )}`}
                                                >
                                                    {formatStatusLabel(order.status)}
                                                </span>
                                            </div>

                                            <p
                                                className={`text-xs sm:text-sm ${isDark ? 'text-neutral-400' : 'text-slate-500'
                                                    }`}
                                            >
                                                {formatOrderDate(order.createdAt)}
                                            </p>

                                            <p
                                                className={`text-xs ${isDark ? 'text-neutral-500' : 'text-slate-400'
                                                    }`}
                                            >
                                                {itemsCount} item(s)
                                            </p>
                                        </div>

                                        {/* Right : Price + Chevron */}
                                        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                                            <span
                                                className={`text-sm font-bold tabular-nums sm:text-base ${isDark ? 'text-indigo-400' : 'text-indigo-600'
                                                    }`}
                                            >
                                                {formatEGP(totalAmount)}
                                            </span>
                                            <ChevronRight
                                                className={`size-4 transition-transform group-hover:translate-x-0.5 ${isDark
                                                    ? 'text-neutral-500 group-hover:text-indigo-400'
                                                    : 'text-slate-400 group-hover:text-indigo-600'
                                                    }`}
                                            />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* "Load More" btn */}
                        {hasMoreOrders && (
                            <div className="mt-8 flex justify-center">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleLoadMore}
                                    disabled={isLoadingMore}
                                    className={`min-w-[160px] rounded-full px-6 shadow-xs transition-all duration-200 ${isDark
                                        ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800 hover:shadow-lg hover:shadow-black/40'
                                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:shadow-md'
                                        }`}
                                >
                                    {isLoadingMore ? (
                                        <>
                                            <Loader2 className="size-4 animate-spin" />
                                            Loading...
                                        </>
                                    ) : (
                                        'Load More'
                                    )}
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}