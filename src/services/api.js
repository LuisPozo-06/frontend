import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/admin/login';
    }
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const getProducts = async (page = 1, limit = 12, marca = null, categoria = null) => {
  const params = new URLSearchParams();
  params.append('page', page);
  params.append('limit', limit);
  if (marca) params.append('marca', marca);
  if (categoria) params.append('categoria', categoria);

  const response = await api.get(`/productos?${params.toString()}`);
  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/productos/${id}`);
  return response.data;
};

export const getMarcas = async () => {
  const response = await api.get('/productos/marcas');
  return response.data;
};

export const getAllMarcas = async () => {
  const response = await api.get('/marcas');
  return response.data;
};

export const getMarcaById = async (id) => {
  const response = await api.get(`/marcas/${id}`);
  return response.data;
};

export const createMarca = async (marcaData) => {
  const response = await api.post('/marcas', marcaData);
  return response.data;
};

export const updateMarca = async (id, marcaData) => {
  const response = await api.put(`/marcas/${id}`, marcaData);
  return response.data;
};

export const deleteMarca = async (id) => {
  const response = await api.delete(`/marcas/${id}`);
  return response.data;
};

export const getCategorias = async () => {
  const response = await api.get('/productos/categorias');
  return response.data;
};

export const getAllProducts = async () => {
  const response = await api.get('/productos?limit=1000');
  return response.data;
};

export const createPedido = async (items) => {
  const response = await api.post('/pedido', items);
  return response.data;
};

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('imagen', file);
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post('/productos', productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(`/productos/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/productos/${id}`);
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export default api;