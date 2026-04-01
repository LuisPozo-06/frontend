import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const getInitialCart = () => {
  try {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(getInitialCart);
  const [showModal, setShowModal] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (producto, variante, cantidad = 1) => {
    const itemKey = `${producto.id}-${variante.id}`;
    
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.key === itemKey);
      
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex].cantidad += cantidad;
        return updated;
      }
      
      return [...prev, {
        key: itemKey,
        productoId: producto.id,
        nombre: producto.nombre,
        marca: producto.marca,
        imagenUrl: producto.imagenUrl,
        varianteId: variante.id,
        cantidadMl: variante.cantidad,
        precio: variante.precio,
        cantidad,
      }];
    });
    
    setLastAdded({ nombre: producto.nombre, cantidadMl: variante.cantidad });
    setShowModal(true);
  };

  const removeFromCart = (itemKey) => {
    setCart(prev => prev.filter(item => item.key !== itemKey));
  };

  const updateQuantity = (itemKey, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      removeFromCart(itemKey);
      return;
    }
    
    setCart(prev => prev.map(item => 
      item.key === itemKey ? { ...item, cantidad: nuevaCantidad } : item
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotal = () => {
    return cart.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.cantidad, 0);
  };

  const closeModal = () => {
    setShowModal(false);
    setLastAdded(null);
  };

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotal,
      getTotalItems,
      showModal,
      lastAdded,
      closeModal,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;