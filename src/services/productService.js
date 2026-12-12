
import api from '../api/axios';
import { fetchAllPages } from '../api/fetchAll';

export const SEARCH_SORTS = ['price_asc', 'price_desc', 'rating', 'popular', 'oldest'];

export async function searchProducts(query = {}, { signal } = {}) {
  const params = {};

  Object.entries(query).forEach(([key, value]) => {
    if (value !== '' && value != null) {
      params[key] = value;
    }
  });

  if (params.sort && !SEARCH_SORTS.includes(params.sort)) {
    delete params.sort;
  }

  const { data } = await api.get('/products', {
    params,
    signal,
  });

  const products = Array.isArray(data?.products)
    ? data.products
    : [];

  return {
    products,
    total: Number(data?.totalProducts ?? products.length) || 0,
    totalPages: Math.max(1, Number(data?.totalPages) || 1),
    currentPage: Math.max(
      1,
      Number(data?.currentPage) || Number(params.page) || 1
    ),
  };
}

export const getAllProducts = () => fetchAllPages('/products', 'products');

// GET /products/{id}
export async function getProductById(id, { signal } = {}) {
  const { data } = await api.get(`/products/${id}`, { signal });
  return data?.product ?? data;
}

// GET /products/{id}/reviews
export async function getProductReviews(id, { signal } = {}) {
  const { data } = await api.get(`/products/${id}/reviews`, { signal });

  return {
    reviews: data?.reviews ?? [],
    averageRating: Number(data?.averageRating ?? 0) || 0,
    numReviews: Number(
      data?.numReviews ?? data?.reviews?.length ?? 0
    ) || 0,
  };
}

// POST /products/{id}/reviews
export async function addProductReview(id, { rating, comment }) {
  const { data } = await api.post(`/products/${id}/reviews`, {
    rating: Number(rating),
    comment: comment.trim(),
  });

  return {
    review: data?.review,
    message: data?.message,
    averageRating: Number(data?.averageRating ?? 0) || 0,
    numReviews: Number(data?.numReviews ?? 0) || 0,
  };
}

// DELETE /products/{id}/reviews/{reviewId}
export async function deleteProductReview(id, reviewId) {
  const { data } = await api.delete(
    `/products/${id}/reviews/${reviewId}`
  );

  return {
    message: data?.message,
    averageRating: Number(data?.averageRating ?? 0) || 0,
    numReviews: Number(data?.numReviews ?? 0) || 0,
  };
}

export const idOf = (p) => p?._id || p?.id;

export const imagesOf = (p) => {
  const raw =
    Array.isArray(p?.images) && p.images.length > 0
      ? p.images
      : p?.image
        ? [p.image]
        : [];

  return raw
    .map((i) => (typeof i === 'string' ? i : i?.url || ''))
    .filter(Boolean);
};

export const imageOf = (p) => imagesOf(p)[0] || '';

export const effectivePrice = (p) =>
  Number(p.discountPrice > 0 ? p.discountPrice : p.price) || 0;

export const inStock = (p) =>
  p.inStock !== false && Number(p.stock ?? p.quantity ?? 1) > 0;

export const isFeatured = (p) =>
  Boolean(p.featured || p.isFeatured);

export const ratingOf = (p) =>
  Number(p.averageRating ?? p.rating ?? p.ratings?.average ?? 0) || 0;

export const reviewCountOf = (p) =>
  Number(
    p.numReviews ??
    p.reviewsCount ??
    p.ratingsCount ??
    p.reviews?.length ??
    0
  ) || 0;

export const brandOf = (p) =>
  String(p.brand?.name ?? p.brand ?? '').trim();

export const subcategoryOf = (p) =>
  String(p.subcategory?.name ?? p.subcategory ?? '').trim();

// Categories come from the products the admin adds, nothing is hard-coded
export const categoryKey = (p) =>
  String(p.category?.name ?? p.category ?? '').trim().toLowerCase();

export const categoryLabel = (key) =>
  key ? key.charAt(0).toUpperCase() + key.slice(1) : '';

export const buildCategories = (products) => {
  const map = new Map();

  products.forEach((p) => {
    const raw = String(p.category?.name ?? p.category ?? '').trim();
    const key = raw.toLowerCase();

    if (!key) return;

    const prev = map.get(key);

    map.set(key, {
      key,
      value: prev?.value || raw,
      label: categoryLabel(raw),
      count: (prev?.count || 0) + 1,
    });
  });

  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
};

export const buildSubcategories = (products, selectedCategory = '') => {
  const cat = selectedCategory.trim().toLowerCase();
  const map = new Map();

  products.forEach((p) => {
    if (cat && categoryKey(p) !== cat) return;

    const raw = subcategoryOf(p);
    const key = raw.toLowerCase();

    if (!key) return;

    const prev = map.get(key);

    map.set(key, {
      key,
      value: prev?.value || raw,
      label: categoryLabel(raw),
      count: (prev?.count || 0) + 1,
    });
  });

  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
};

export const buildBrands = (products) => {
  const map = new Map();

  products.forEach((p) => {
    const raw = brandOf(p);
    const key = raw.toLowerCase();

    if (!key) return;

    const prev = map.get(key);

    map.set(key, {
      key,
      value: prev?.value || raw,
      label: prev?.label || raw,
      count: (prev?.count || 0) + 1,
    });
  });

  return [...map.values()].sort(
    (a, b) => a.label.localeCompare(b.label)
  );
};

export const buildTags = (products) => {
  const map = new Map();

  products.forEach((p) => {
    const list = Array.isArray(p.tags) ? p.tags : [];

    list.forEach((t) => {
      const raw = String(t ?? '').trim();
      const key = raw.toLowerCase();

      if (!key) return;

      const prev = map.get(key);

      map.set(key, {
        key,
        value: prev?.value || raw,
        label: prev?.label || raw,
        count: (prev?.count || 0) + 1,
      });
    });
  });

  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
};
