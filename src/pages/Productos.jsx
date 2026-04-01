import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import Loader, { SkeletonCard } from '../components/Loader';
import { useProducts } from '../hooks/useProducts';
import { getMarcas, getCategorias } from '../services/api';

const Productos = () => {
  const [selectedMarca, setSelectedMarca] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('');
  const [marcas, setMarcas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [showFilters, setShowFilters] = useState(true);

  const { products, loading, error, hasMore, lastElementRef, pagination, reset } = useProducts({
    marca: selectedMarca || undefined,
    categoria: selectedCategoria || undefined,
  });

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [marcasRes, categoriasRes] = await Promise.all([
          getMarcas(),
          getCategorias(),
        ]);
        setMarcas(marcasRes.data || []);
        setCategorias(categoriasRes.data || []);
      } catch (err) {
        console.error('Error fetching filters:', err);
      }
    };
    fetchFilters();
  }, []);

  useEffect(() => {
    reset();
  }, [selectedMarca, selectedCategoria]);

  const handleFilterChange = (type, value) => {
    if (type === 'marca') setSelectedMarca(value);
    if (type === 'categoria') setSelectedCategoria(value);
  };

  const clearFilters = () => {
    setSelectedMarca('');
    setSelectedCategoria('');
  };

  const hasActiveFilters = selectedMarca || selectedCategoria;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pt-20">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-b from-amber-50 to-transparent py-8 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Todos los Productos
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Explora nuestro catálogo completo de decants
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filtros
            {hasActiveFilters && (
              <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">
                {(selectedMarca ? 1 : 0) + (selectedCategoria ? 1 : 0)}
              </span>
            )}
          </button>

          {pagination && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {pagination.total} productos
            </p>
          )}
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-xl p-6 mb-6 border border-gray-200 dark:border-zinc-800"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Marca
                </label>
                <select
                  value={selectedMarca}
                  onChange={(e) => handleFilterChange('marca', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white"
                >
                  <option value="">Todas las marcas</option>
                  {marcas.map((marca) => (
                    <option key={marca} value={marca}>
                      {marca}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Categoría
                </label>
                <select
                  value={selectedCategoria}
                  onChange={(e) => handleFilterChange('categoria', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white"
                >
                  <option value="">Todas las categorías</option>
                  {categorias.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="w-full px-4 py-2 text-amber-600 hover:text-amber-700 text-sm font-medium"
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        )}

        {!error && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index % 12}
                />
              ))}
              {loading &&
                Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonCard key={`skeleton-${i}`} />
                ))}
            </div>

            {hasMore && (
              <div ref={lastElementRef} className="py-8">
                {loading && <Loader />}
              </div>
            )}

            {!hasMore && products.length > 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                No hay más productos
              </p>
            )}

            {!loading && products.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  No se encontraron productos
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Productos;