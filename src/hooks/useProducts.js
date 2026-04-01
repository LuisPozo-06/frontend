import { useState, useEffect, useCallback, useRef } from 'react';
import { getProducts } from '../services/api';

export const useProducts = (options = {}) => {
  const { initialPage = 1, initialLimit = 12, marca, categoria } = options;
  
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [pagination, setPagination] = useState(null);
  
  const observerRef = useRef();

  const fetchProducts = useCallback(async (pageNum) => {
    if (loading) return;
    
    setLoading(true);
    setError(null);

    try {
      const response = await getProducts(pageNum, initialLimit, marca, categoria);
      
      setProducts(prev => pageNum === 1 ? response.data : [...prev, ...response.data]);
      setPagination(response.pagination);
      setHasMore(pageNum < response.pagination.totalPages);
    } catch (err) {
      setError(err.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [initialLimit, marca, categoria, loading]);

  useEffect(() => {
    fetchProducts(1);
  }, [marca, categoria]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProducts(nextPage);
    }
  }, [loading, hasMore, page, fetchProducts]);

  const reset = useCallback(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
    fetchProducts(1);
  }, [fetchProducts]);

  const setRef = useCallback((node) => {
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        loadMore();
      }
    });

    if (node) observerRef.current.observe(node);
  }, [hasMore, loading, loadMore]);

  return {
    products,
    loading,
    error,
    hasMore,
    pagination,
    loadMore,
    reset,
    lastElementRef: setRef,
  };
};

export default useProducts;