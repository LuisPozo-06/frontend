import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import Loader, { SkeletonCard } from '../components/Loader';
import { useProducts } from '../hooks/useProducts';
import { getAllMarcas } from '../services/api';

const Marcas = () => {
  const { marca: marcaParam } = useParams();
  const [marcas, setMarcas] = useState([]);
  const [loadingMarcas, setLoadingMarcas] = useState(true);

  const { products, loading, error, hasMore, lastElementRef } = useProducts({
    marca: marcaParam || undefined,
  });

  useEffect(() => {
    const fetchMarcas = async () => {
      try {
        const res = await getAllMarcas();
        setMarcas(res.data || []);
      } catch (err) {
        console.error('Error fetching marcas:', err);
      } finally {
        setLoadingMarcas(false);
      }
    };
    fetchMarcas();
  }, []);

  if (marcaParam) {
    const marcaActual = marcas.find(m => m.nombre.toLowerCase() === marcaParam.toLowerCase());
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Link
              to="/marcas"
              className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700 font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Volver a Marcas
            </Link>
            <div className="flex items-center gap-4 mt-4">
              {marcaActual?.imagenUrl && (
                <img
                  src={marcaActual.imagenUrl}
                  alt={marcaParam}
                  className="w-16 h-16 object-contain rounded-lg"
                />
              )}
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                  {marcaParam}
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  {products.length} productos disponibles
                </p>
              </div>
            </div>
          </motion.div>

          {error && (
            <div className="text-center py-12">
              <p className="text-red-500 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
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

              {!hasMore && products.length === 0 && !loading && (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    No hay productos de esta marca
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pt-20">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-b from-amber-50 to-transparent py-8 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Nuestras Marcas
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Explora perfumes por marca
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {loadingMarcas ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 dark:bg-zinc-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {marcas.map((marca, index) => (
              <motion.div
                key={marca.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={`/marcas/${marca.nombre.toLowerCase()}`}
                  className="block p-4 bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 hover:border-amber-500 dark:hover:border-amber-500 hover:shadow-lg transition-all text-center"
                >
                  {marca.imagenUrl ? (
                    <img
                      src={marca.imagenUrl}
                      alt={marca.nombre}
                      className="w-20 h-20 mx-auto object-contain mb-2"
                    />
                  ) : (
                    <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-2">
                      <span className="text-2xl font-bold text-gray-400">
                        {marca.nombre.charAt(0)}
                      </span>
                    </div>
                  )}
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {marca.nombre}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {marca._count?.productos || 0} productos
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {!loadingMarcas && marcas.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              No hay marcas disponibles
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marcas;