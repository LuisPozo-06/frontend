import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import ModalAddToCart from './components/ModalAddToCart';
import Home from './pages/Home';
import Productos from './pages/Productos';
import Marcas from './pages/Marcas';
import ProductDetail from './pages/ProductDetail';
import Carrito from './pages/Carrito';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/*"
              element={
                <>
                  <Navbar />
                  <ModalAddToCart />
                  <div className="min-h-screen bg-gray-50 dark:bg-zinc-950">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/productos" element={<Productos />} />
                      <Route path="/marcas" element={<Marcas />} />
                      <Route path="/marcas/:marca" element={<Marcas />} />
                      <Route path="/producto/:id" element={<ProductDetail />} />
                      <Route path="/carrito" element={<Carrito />} />
                    </Routes>
                  </div>
                </>
              }
            />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;