# Frontend - PerfumeStore

## 📋 Descripción

Aplicación web frontend para tienda online de perfumes tipo ecommerce. Construida con React, Vite, TailwindCSS y Framer Motion.

## 🛠️ Tecnologías

- **Framework**: React 19 + Vite
- **Estilos**: TailwindCSS 4
- **Animaciones**: Framer Motion
- **HTTP Client**: Axios
- **Routing**: React Router DOM
- **Estado**: Context API (Auth + Cart)

## 📁 Estructura

```
src/
├── components/
│   ├── ProductCard.jsx      # Card de producto con variantes
│   ├── Loader.jsx           # Spinner y skeleton loaders
│   ├── Navbar.jsx           # Navegación responsiva con carrito
│   ├── ModalAddToCart.jsx   # Modal de confirmación al agregar
│   └── ProtectedRoute.jsx   # Protección de rutas admin
├── pages/
│   ├── Home.jsx             # Catálogo con filtros e infinite scroll
│   ├── Productos.jsx        # Página de productos completa
│   ├── Marcas.jsx           # Vista de marcas y productos por marca
│   ├── ProductDetail.jsx    # Detalle con selector de variantes
│   ├── Carrito.jsx          # Carrito de compras
│   └── admin/
│       ├── AdminLogin.jsx   # Login de administrador
│       └── AdminDashboard.jsx  # Panel con variantes
├── services/
│   └── api.js              # Axios con interceptor de auth
├── hooks/
│   ├── useProducts.js       # Infinite scroll + paginación
│   └── useProduct.js        # Fetch producto por ID
├── context/
│   ├── AuthContext.jsx      # Estado global de autenticación
│   └── CartContext.jsx      # Estado global del carrito
├── utils/
│   └── formatPrice.js       # Formateo de precios (PEN)
├── App.jsx                  # Router principal
└── main.jsx                 # Entry point
```

## 🚀 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Build para producción
npm run build

# Preview producción
npm run preview
```

## ⚙️ Configuración

Crear archivo `.env`:

```env
VITE_API_URL=http://localhost:3000
VITE_WHATSAPP_NUMBER=51999999999
```

## 🌐 Rutas

### Rutas públicas

| Ruta | Descripción |
|------|-------------|
| `/` | Catálogo de productos (Home) |
| `/productos` | Todos los productos con filtros |
| `/marcas` | Vista de marcas disponibles |
| `/marcas/:marca` | Productos filtrados por marca |
| `/producto/:id` | Detalle de producto con variantes |
| `/carrito` | Carrito de compras |
| `/admin/login` | Login de administrador |

### Rutas protegidas (requieren auth)

| Ruta | Descripción |
|------|-------------|
| `/admin` | Panel de administración |

## 🛒 Carrito de Compras

### CartContext

```javascript
const { cart, addToCart, removeFromCart, updateQuantity, getTotal, getTotalItems } = useCart();
```

**Métodos:**
- `addToCart(producto, variante, cantidad)` - Agregar producto
- `removeFromCart(itemKey)` - Eliminar item
- `updateQuantity(itemKey, cantidad)` - Actualizar cantidad
- `getTotal()` - Obtener total
- `getTotalItems()` - Obtener cantidad de items

**Persistencia:** El carrito se guarda en localStorage con la clave `cart`.

### Modal de Confirmación

Al agregar un producto aparece un modal con opciones:
- "Seguir Comprando" - Cierra el modal
- "Ver Carrito" - Navega al carrito

## 🎨 Características

### Catálogo de Productos (Público)
- Grid responsive (2-4 columnas)
- Lazy loading de imágenes
- Skeleton loaders durante carga
- Animaciones suaves con Framer Motion
- Filtros por marca y categoría

### Infinite Scroll
- Carga progresiva de productos
- Intersection Observer para detección
- Paginación con el backend

### Página de Productos (`/productos`)
- Filtros por marca
- Filtros por categoría
- Grid completo de productos
- Contador de productos totales

### Página de Marcas (`/marcas`)
- Lista de todas las marcas disponibles
- Al hacer clic muestra productos de esa marca

### Detalle de Producto (`/producto/:id`)
- Selector de variantes (tamaños: 5ml, 10ml, etc.)
- Precio dinámico según variante seleccionada
- Selector de cantidad (1, 2, 3...)
- Stock por variante
- Botón "Agregar al Carrito" con modal de confirmación
- Botón "Comprar por WhatsApp" directo

### Carrito de Compras (`/carrito`)
- Lista de productos agregados
- Mostrar: imagen, nombre, tamaño, marca, cantidad, precio
- Ajustar cantidad (+/-)
- Eliminar productos
- Total dinámico
- Botón "Finalizar compra por WhatsApp"

### Mensaje de WhatsApp
```
Hola, quiero pedir:
- Dior Sauvage 10ml x2
- YSL Y 5ml x1

Total: S/140.00
```

### Panel de Administrador

#### Dashboard (`/admin`)
- **Ver productos**: Lista con miniaturas y variantes
- **Crear producto**: Formulario con variantes dinámicas
  - Nombre, descripción, marca, categoría
  - Imagen (upload a Cloudinary)
  - **Variantes** (agregar/eliminar dinámicamente):
    - Cantidad (ml)
    - Precio (S/)
    - Stock
- **Eliminar productos**
- **Logout**

## 🔐 Autenticación

### Flujo
1. Admin va a `/admin/login`
2. Ingresa credenciales → `POST /auth/login`
3. Token guardado en localStorage
4. Axios interceptor añade token automáticamente

### ProtectedRoute
- Verifica token en localStorage
- Si no hay token → redirige a `/admin/login`
- Si hay token → permite acceso

### Interceptor Axios
```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Manejo de errores
- Si respuesta 401 → elimina token, redirige a login

## 🔧 Uso de Hooks

### useProducts
```javascript
const { products, loading, error, hasMore, lastElementRef } = useProducts({
  initialPage: 1,
  initialLimit: 12,
  marca: 'Dior',
  categoria: 'Eau de Parfum'
});
```

### useProduct
```javascript
const { product, loading, error } = useProduct(id);
```

### useAuth
```javascript
const { user, login, logout, isAuthenticated } = useAuth();
```

### useCart
```javascript
const { cart, addToCart, removeFromCart, getTotal } = useCart();
```

## 🎯 Componentes

### ProductCard
Props:
- `product`: Object - Datos del producto (incluye variantes)
- `index`: Number - Índice para animación

Muestra:
- Imagen con badge de variantes (ej: "5ml 10ml")
- Precio "Desde S/..." si tiene variantes

### Loader
Variantes: `sm`, `md`, `lg`

### Navbar
- Logo y nombre
- Links: Inicio, Productos, Marcas
- Icono de carrito con contador
- Menú móvil

### ModalAddToCart
- Check de confirmación animado
- Nombre del producto agregado
- Botones: "Seguir Comprando" / "Ver Carrito"

### ProtectedRoute
- Componente wrapper para rutas protegidas
- Redirige a login si no hay auth

### AdminLogin
- Formulario de login
- Manejo de errores
- Loading state

### AdminDashboard
- Lista de productos con variantes
- Formulario de creación con variantes dinámicas
- Upload de imagen
- Eliminar productos

## 🎨 Estilos

El diseño usa variables CSS y soporte para dark mode automático según preferencia del sistema.

### Colores principales
- Primario: Amber (tonos dorados)
- Fondo: Gray / Zinc (cliente), Zinc 950 (admin)
- Acentos: Verde para WhatsApp

## 📱 Responsive Breakpoints

- Mobile: < 640px (2 columnas)
- Tablet: 640px - 1024px (3 columnas)
- Desktop: > 1024px (4 columnas)

## ⚠️ Notas Importantes

1. Las imágenes usan `loading="lazy"` nativo
2. Los skeleton loaders mejoran UX durante carga
3. Las animaciones son sutiles para mejor rendimiento
4. El infinite scroll está optimizado para 500+ productos
5. El panel admin tiene diseño oscuro (zinc-950)
6. El token se guarda en localStorage con clave `adminToken`
7. El interceptor de Axios automáticamente añade el token
8. El carrito se guarda en localStorage con clave `cart`
9. Las variantes tienen precio independiente por cantidad (ml)

## 🔗 Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| VITE_API_URL | URL del backend |
| VITE_WHATSAPP_NUMBER | Número para pedidos (sin +) |

## 🧪 Verificación

```bash
# Verificar build
npm run build

# Verificar sintaxis
npm run lint
```

## 🔄 Integración con Backend

### Endpoints utilizados (públicos)

- `GET /productos` - Listar productos (incluye variantes)
- `GET /productos/:id` - Ver producto (incluye variantes)
- `GET /productos/marcas` - Marcas disponibles
- `GET /productos/categorias` - Categorías disponibles
- `POST /pedido` - Generar mensaje WhatsApp

### Endpoints utilizados (protegidos)

- `POST /auth/login` - Iniciar sesión
- `POST /productos` - Crear producto (con variantes)
- `PUT /productos/:id` - Actualizar producto
- `DELETE /productos/:id` - Eliminar producto
- `POST /upload` - Subir imagen