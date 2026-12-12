import api from '../api/axios';

const normalizeCartItem = (item) => {
    const prodData =
        item?.product && typeof item.product === 'object' ? item.product : null;
    const prodID =
        prodData?._id || prodData?.id || item?.product || item?._id || item?.id;
    const fallbackPrice =
        prodData?.discountPrice > 0 ? prodData.discountPrice : prodData?.price;

    return {
        ...item,
        id: prodID,
        prodID,
        name: item?.name || prodData?.name || 'Product',
        category:
            item?.category?.name ||
            item?.category ||
            prodData?.category?.name ||
            prodData?.category ||
            '',
        price: Number(item?.price ?? fallbackPrice ?? 0) || 0,
        quantity: Number(item?.quantity ?? 1) || 1,
        image:
            item?.image ||
            item?.images?.[0]?.url ||
            prodData?.image ||
            prodData?.images?.[0]?.url ||
            (typeof prodData?.images?.[0] === 'string' ? prodData.images[0] : '') ||
            '',
    };
};

export const normalizeCart = (data) => {
    const source = data?.cart || data?.data || data || {};
    const rawItems = Array.isArray(source)
        ? source
        : Array.isArray(source.items)
            ? source.items
            : Array.isArray(data?.items)
                ? data.items
                : [];

    const items = rawItems.map(normalizeCartItem);
    const computedSubtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );
    const subtotal =
        source.subtotal != null ? Number(source.subtotal) || 0 : computedSubtotal;
    const discountAmount =
        Number(source.discountAmount ?? source.discount ?? 0) || 0;
    const total =
        source.total != null
            ? Number(source.total) || 0
            : Math.max(0, subtotal - discountAmount);
    const itemCount =
        source.itemCount != null
            ? Number(source.itemCount) || 0
            : items.reduce((sum, item) => sum + item.quantity, 0);

    return {
        items,
        itemCount,
        subtotal,
        discountAmount,
        total,
        coupon: source.coupon ?? null,
        message: data?.message ?? source?.message ?? '',
    };
};

export const getCart = async () => {
    const { data } = await api.get('/carts');
    return normalizeCart(data);
};

export const getCartItems = async () => {
    const cart = await getCart();
    return cart.items;
};

export const addToCart = (prodID, quantity = 1) =>
    api.post('/carts/items', { prodID, quantity });

export const updateCartItemQuantity = async (prodID, quantity) => {
    const { data } = await api.patch('/carts/items', { prodID, quantity });
    return normalizeCart(data);
};

export const removeCartItem = async (prodID) => {
    const { data } = await api.delete(`/carts/items/${prodID}`);
    return normalizeCart(data);
};

export const clearCart = async () => {
    const { data } = await api.delete('/carts/clear');
    return data;
};

export const applyCartCoupon = async (code) => {
    const { data } = await api.post('/carts/coupon', { code });
    return data;
};

export const removeCartCoupon = async () => {
    const { data } = await api.delete('/carts/coupon');
    return data;
};

const cartService = {
    getCart,
    getCartItems,
    addToCart,
    updateCartItemQuantity,
    removeCartItem,
    clearCart,
    applyCartCoupon,
    removeCartCoupon,
};

export default cartService;
