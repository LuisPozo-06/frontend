import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProduct } from '../hooks/useProduct';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import { formatPriceSimple } from '../utils/formatPrice';
import { ModalAddToCart } from '../components/ModalAddToCart';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '51999999999';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { product, loading, error } = useProduct(id);
  const { addToCart, showModal, closeModal, lastAdded } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [selectedVariante, setSelectedVariante] = useState(null);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (product && product.variantes && product.variantes.length > 0) {
      const firstVariante = product.variantes.find(v => v.stock > 0) || product.variantes[0];
      setSelectedVariante(firstVariante);
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!selectedVariante) return;
    addToCart(product, selectedVariante, cantidad);
  };

  const handleWhatsApp = () => {
    if (selectedVariante) {
      const mensaje = `Hola, quiero comprar:\n- ${product.nombre} ${selectedVariante.cantidad}ml x${cantidad}\n- Total: ${formatPriceSimple(selectedVariante.precio * cantidad)}`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
      window.open(url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pt-24 px-4">
        <div className="max-w-6xl mx-auto">
          <Loader size="lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pt-24 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const hasVariantes = product.variantes && product.variantes.length > 0;
  const currentPrice = selectedVariante ? selectedVariante.precio : (hasVariantes ? product.variantes[0]?.precio : 0);
  const currentStock = selectedVariante ? selectedVariante.stock : (hasVariantes ? product.variantes[0]?.stock : 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8">
          <Link to="/" className="hover:text-amber-600 transition-colors">Inicio</Link>
          <span>/</span>
          <Link to="/productos" className="hover:text-amber-600 transition-colors">Productos</Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-white">{product.nombre}</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16"
        >
          <div className="relative aspect-square bg-gray-100 dark:bg-zinc-900 rounded-2xl overflow-hidden">
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader size="md" />
              </div>
            )}
            <img
              src={product.imagenUrl || 'https://placehold.co/600x600?text=Sin+Imagen'}
              alt={product.nombre}
              onLoad={() => setImageLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>

          <div className="flex flex-col justify-center">
            <div className="mb-3">
              <span className="inline-block px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-sm font-medium rounded-full">
                {product.marca}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {product.nombre}
            </h1>

            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {product.categoria}
            </p>

            {product.descripcion && (
              <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                {product.descripcion}
              </p>
            )}

            {hasVariantes && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Selecciona el tamaño
                </label>
                <div className="flex flex-wrap gap-3">
                  {product.variantes.map((variante) => (
                    <button
                      key={variante.id}
                      onClick={() => {
                        setSelectedVariante(variante);
                        setCantidad(1);
                      }}
                      disabled={variante.stock === 0}
                      className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                        selectedVariante?.id === variante.id
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                          : variante.stock === 0
                          ? 'border-gray-200 dark:border-zinc-700 text-gray-400 cursor-not-allowed opacity-50'
                          : 'border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:border-amber-400'
                      }`}
                    >
                      {variante.cantidad}ml
                      <span className="block text-xs font-normal text-gray-500">
                        {formatPriceSimple(variante.precio)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-6 mb-6">
              <div>
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {formatPriceSimple(currentPrice)}
                </span>
                {hasVariantes && selectedVariante && (
                  <span className="text-gray-500 dark:text-gray-400 ml-2">
                    / {selectedVariante.cantidad}ml
                  </span>
                )}
              </div>
            </div>

            {hasVariantes && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Cantidad
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 dark:border-zinc-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                  >
                    -
                  </button>
                  <span className="text-xl font-semibold text-gray-900 dark:text-white w-12 text-center">
                    {cantidad}
                  </span>
                  <button
                    onClick={() => setCantidad(Math.min(currentStock || 10, cantidad + 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 dark:border-zinc-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="mb-6">
              {currentStock > 0 ? (
                <span className="text-green-600 dark:text-green-400 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Stock disponible ({currentStock} unidades)
                </span>
              ) : (
                <span className="text-red-500 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  Sin stock
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                disabled={currentStock === 0}
                className="flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Agregar al Carrito
              </button>
              <button
                onClick={handleWhatsApp}
                disabled={currentStock === 0}
                className="flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Comprar por WhatsApp
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      <ModalAddToCart isOpen={showModal} onClose={closeModal} lastAdded={lastAdded} />
    </div>
  );
};

export default ProductDetail;