import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { formatPriceSimple } from '../utils/formatPrice';

const ProductCard = ({ product, index }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  const variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.4,
        delay: index * 0.05,
      }
    }
  };

  const hasVariantes = product.variantes && product.variantes.length > 0;
  const precioMinimo = hasVariantes 
    ? Math.min(...product.variantes.map(v => v.precio))
    : (product.precio || 0);

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      className="group relative bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300"
    >
      <Link to={`/producto/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-zinc-800">
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            </div>
          )}
          <img
            src={product.imagenUrl || 'https://placehold.co/400x400?text=Sin+Imagen'}
            alt={product.nombre}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {hasVariantes && (
            <div className="absolute bottom-3 left-3 flex gap-1">
              {product.variantes.slice(0, 3).map((v, i) => (
                <span key={i} className="text-xs bg-white/90 dark:bg-zinc-900/90 px-2 py-1 rounded-md font-medium text-gray-900 dark:text-white">
                  {v.cantidad}ml
                </span>
              ))}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        <div className="p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
            {product.marca}
          </p>
          <h3 className="font-semibold text-gray-900 dark:text-white truncate mb-2">
            {product.nombre}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {hasVariantes 
                ? `Desde ${formatPriceSimple(precioMinimo)}`
                : formatPriceSimple(product.precio || 0)
              }
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {product.categoria}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;