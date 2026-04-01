export const formatPrice = (price) => {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
  }).format(price);
};

export const formatPriceSimple = (price) => {
  return `S/${price.toFixed(2)}`;
};