import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { getAllProducts, getAllMarcas, uploadImage, createProduct, createMarca, deleteProduct, deleteMarca } from '../../services/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('productos');
  const [showForm, setShowForm] = useState(false);
  const [products, setProducts] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingMarcas, setLoadingMarcas] = useState(true);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    marcaId: '',
    categoria: '',
    imagen: null,
    imagenPreview: null,
    variantes: [{ cantidad: 5, precio: '', stock: '' }],
  });

  const [marcaFormData, setMarcaFormData] = useState({
    nombre: '',
    imagen: null,
    imagenPreview: null,
  });
  
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadProducts();
    loadMarcas();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await getAllProducts();
      setProducts(response.data || []);
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadMarcas = async () => {
    try {
      const response = await getAllMarcas();
      setMarcas(response.data || []);
    } catch (err) {
      console.error('Error loading marcas:', err);
    } finally {
      setLoadingMarcas(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        imagen: file,
        imagenPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleMarcaImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMarcaFormData(prev => ({
        ...prev,
        imagen: file,
        imagenPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleVarianteChange = (index, field, value) => {
    setFormData(prev => {
      const nuevasVariantes = [...prev.variantes];
      nuevasVariantes[index] = { ...nuevasVariantes[index], [field]: value };
      return { ...prev, variantes: nuevasVariantes };
    });
  };

  const agregarVariante = () => {
    setFormData(prev => ({
      ...prev,
      variantes: [...prev.variantes, { cantidad: '', precio: '', stock: '' }],
    }));
  };

  const eliminarVariante = (index) => {
    if (formData.variantes.length === 1) return;
    setFormData(prev => ({
      ...prev,
      variantes: prev.variantes.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSaving(true);

    try {
      let imagenUrl = '';
      
      if (formData.imagen) {
        setUploading(true);
        const uploadResponse = await uploadImage(formData.imagen);
        imagenUrl = uploadResponse.data.url;
        setUploading(false);
      }

      const variantesData = formData.variantes
        .filter(v => v.cantidad && v.precio)
        .map(v => ({
          cantidad: parseInt(v.cantidad),
          precio: parseFloat(v.precio),
          stock: parseInt(v.stock) || 0,
        }));

      if (variantesData.length === 0) {
        throw new Error('Debe agregar al menos una variante');
      }

      await createProduct({
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        marcaId: formData.marcaId || null,
        marca: marcas.find(m => m.id === parseInt(formData.marcaId))?.nombre || '',
        categoria: formData.categoria,
        imagenUrl,
        variantes: variantesData,
      });

      setMessage({ type: 'success', text: 'Producto creado correctamente' });
      setFormData({
        nombre: '',
        descripcion: '',
        marcaId: '',
        categoria: '',
        imagen: null,
        imagenPreview: null,
        variantes: [{ cantidad: 5, precio: '', stock: '' }],
      });
      setShowForm(false);
      loadProducts();
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Error al crear producto' });
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleMarcaSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSaving(true);

    try {
      let imagenUrl = '';
      
      if (marcaFormData.imagen) {
        setUploading(true);
        const uploadResponse = await uploadImage(marcaFormData.imagen);
        imagenUrl = uploadResponse.data.url;
        setUploading(false);
      }

      await createMarca({
        nombre: marcaFormData.nombre,
        imagenUrl,
      });

      setMessage({ type: 'success', text: 'Marca creada correctamente' });
      setMarcaFormData({
        nombre: '',
        imagen: null,
        imagenPreview: null,
      });
      setShowForm(false);
      loadMarcas();
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Error al crear marca' });
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
      await deleteProduct(id);
      loadProducts();
      setMessage({ type: 'success', text: 'Producto eliminado' });
    } catch {
      setMessage({ type: 'error', text: 'Error al eliminar producto' });
    }
  };

  const handleDeleteMarca = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta marca?')) return;
    
    try {
      await deleteMarca(id);
      loadMarcas();
      setMessage({ type: 'success', text: 'Marca eliminada' });
    } catch {
      setMessage({ type: 'error', text: 'Error al eliminar marca' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="bg-zinc-900 border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
              <span className="text-white font-bold text-lg">P</span>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Panel de Administración</h1>
              <p className="text-sm text-zinc-400">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-medium transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => { setActiveTab('productos'); setShowForm(false); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'productos' 
                  ? 'bg-amber-600 text-white' 
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              Productos
            </button>
            <button
              onClick={() => { setActiveTab('marcas'); setShowForm(false); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'marcas' 
                  ? 'bg-amber-600 text-white' 
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              Marcas
            </button>
          </div>
          {activeTab === 'productos' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
            >
              {showForm ? 'Cancelar' : 'Nuevo Producto'}
            </button>
          )}
          {activeTab === 'marcas' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
            >
              {showForm ? 'Cancelar' : 'Nueva Marca'}
            </button>
          )}
        </div>

        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}
          >
            {message.text}
          </motion.div>
        )}

        <AnimatePresence>
          {showForm && activeTab === 'productos' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 bg-zinc-900 rounded-xl p-6 border border-zinc-800"
            >
              <h2 className="text-xl font-bold text-white mb-6">Crear Nuevo Producto</h2>
              
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Marca
                  </label>
                  <select
                    name="marcaId"
                    value={formData.marcaId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">Seleccionar marca</option>
                    {marcas.map((marca) => (
                      <option key={marca.id} value={marca.id}>
                        {marca.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Categoría *
                  </label>
                  <input
                    type="text"
                    name="categoria"
                    value={formData.categoria}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Eau de Parfum, Eau de Toilette..."
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Descripción
                  </label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Imagen
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-600 file:text-white file:cursor-pointer"
                    />
                    {formData.imagenPreview && (
                      <img
                        src={formData.imagenPreview}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-zinc-300">
                      Variantes *
                    </label>
                    <button
                      type="button"
                      onClick={agregarVariante}
                      className="text-sm text-amber-500 hover:text-amber-400 font-medium"
                    >
                      + Agregar variante
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {formData.variantes.map((variante, index) => (
                      <div key={index} className="flex items-center gap-3 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                        <div className="flex-1">
                          <label className="block text-xs text-zinc-400 mb-1">Cantidad (ml)</label>
                          <input
                            type="number"
                            value={variante.cantidad}
                            onChange={(e) => handleVarianteChange(index, 'cantidad', e.target.value)}
                            placeholder="5"
                            min="1"
                            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs text-zinc-400 mb-1">Precio (S/)</label>
                          <input
                            type="number"
                            value={variante.precio}
                            onChange={(e) => handleVarianteChange(index, 'precio', e.target.value)}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs text-zinc-400 mb-1">Stock</label>
                          <input
                            type="number"
                            value={variante.stock}
                            onChange={(e) => handleVarianteChange(index, 'stock', e.target.value)}
                            placeholder="0"
                            min="0"
                            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => eliminarVariante(index)}
                          disabled={formData.variantes.length === 1}
                          className="mt-5 p-2 text-zinc-500 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="w-full py-3 px-6 bg-amber-600 hover:bg-amber-700 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                  >
                    {uploading ? 'Subiendo imagen...' : saving ? 'Guardando...' : 'Crear Producto'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {showForm && activeTab === 'marcas' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 bg-zinc-900 rounded-xl p-6 border border-zinc-800"
            >
              <h2 className="text-xl font-bold text-white mb-6">Crear Nueva Marca</h2>
              
              <form onSubmit={handleMarcaSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Nombre de la marca *
                  </label>
                  <input
                    type="text"
                    value={marcaFormData.nombre}
                    onChange={(e) => setMarcaFormData(prev => ({ ...prev, nombre: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Dior, YSL, etc."
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Imagen de la marca
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMarcaImageChange}
                      className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-600 file:text-white file:cursor-pointer"
                    />
                    {marcaFormData.imagenPreview && (
                      <img
                        src={marcaFormData.imagenPreview}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="w-full py-3 px-6 bg-amber-600 hover:bg-amber-700 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                  >
                    {uploading ? 'Subiendo imagen...' : saving ? 'Guardando...' : 'Crear Marca'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'productos' && (
          <div>
            <h2 className="text-xl font-bold text-white mb-6">Productos ({products.length})</h2>
            
            {loadingProducts ? (
              <div className="flex justify-center py-12">
                <div className="w-10 h-10 border-3 border-zinc-700 border-t-amber-500 rounded-full animate-spin" />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 text-zinc-400">
                No hay productos aún. Crea el primero.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800"
                  >
                    <div className="flex">
                      <div className="w-24 h-24 flex-shrink-0">
                        <img
                          src={product.imagenUrl || 'https://placehold.co/100x100?text=N/A'}
                          alt={product.nombre}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 flex-1">
                        <h3 className="font-semibold text-white truncate">{product.nombre}</h3>
                        <p className="text-sm text-zinc-400">{product.marca}</p>
                        {product.variantes && product.variantes.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {product.variantes.slice(0, 3).map((v, i) => (
                              <span key={i} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
                                {v.cantidad}ml - S/{v.precio}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <div className="px-4 pb-4 flex gap-2">
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm font-medium transition-colors"
                      >
                        Eliminar
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'marcas' && (
          <div>
            <h2 className="text-xl font-bold text-white mb-6">Marcas ({marcas.length})</h2>
            
            {loadingMarcas ? (
              <div className="flex justify-center py-12">
                <div className="w-10 h-10 border-3 border-zinc-700 border-t-amber-500 rounded-full animate-spin" />
              </div>
            ) : marcas.length === 0 ? (
              <div className="text-center py-12 text-zinc-400">
                No hay marcas aún. Crea la primera.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {marcas.map((marca) => (
                  <motion.div
                    key={marca.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800"
                  >
                    <div className="aspect-square">
                      {marca.imagenUrl ? (
                        <img
                          src={marca.imagenUrl}
                          alt={marca.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-500">
                          Sin imagen
                        </div>
                      )}
                    </div>
                    <div className="p-3 text-center">
                      <h3 className="font-semibold text-white truncate text-sm">{marca.nombre}</h3>
                      <p className="text-xs text-zinc-400">{marca._count?.productos || 0} productos</p>
                    </div>
                    <div className="px-3 pb-3">
                      <button
                        onClick={() => handleDeleteMarca(marca.id)}
                        className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-medium transition-colors"
                      >
                        Eliminar
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;