import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../api/axios';
import { searchProducts } from '../services/productService';


// ( filtering / sorting / pagination ) through => GET /products/search
// query: { search, category, subcategory, brand, tags, minPrice, maxPrice, sort, page, limit }
// keeps the previous results on screen while a new request is loading, and cancels outdated requests

export default function useProductSearch(query) {
  const [state, setState] = useState({ products: [], total: 0, totalPages: 1, currentPage: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nonce, setNonce] = useState(0);
  const loadedOnce = useRef(false);

  const key = JSON.stringify(query);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    searchProducts(JSON.parse(key), { signal: controller.signal })
      .then((res) => { setState(res); loadedOnce.current = true; })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED') return;
        setError(getErrorMessage(err));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [key, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return {
    ...state,
    loading,
    initialLoading: loading && !loadedOnce.current,
    error,
    reload,
  };
}
