import { useCallback, useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '../api/axios';
import { buildBrands, buildCategories, buildTags, getAllProducts } from '../services/productService';

// Small cache shared by Home and Products. It refreshes after 30 seconds,
// so new products and categories from the admin show up quickly.
let cache = { products: null, at: 0 };
const TTL = 30000;

export default function useProducts() {
  const [products, setProducts] = useState(cache.products || []);
  const [loading, setLoading] = useState(!cache.products);
  const [error, setError] = useState('');

  const load = useCallback(async (force = false) => {
    if (!force && cache.products && Date.now() - cache.at < TTL) {
      setProducts(cache.products);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const list = await getAllProducts();
      cache = { products: list, at: Date.now() };
      setProducts(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const categories = useMemo(() => buildCategories(products), [products]);
  const brands = useMemo(() => buildBrands(products), [products]);
  const tags = useMemo(() => buildTags(products), [products]);

  return { products, categories, brands, tags, loading, error, reload: () => load(true) };
}
