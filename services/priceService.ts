
import { Store, Product } from '../types';

const MOCK_IMAGES = [
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format', // Watch
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format', // Headphones
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format', // Sneakers
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format', // Camera
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&auto=format', // Shoes black
  'https://images.unsplash.com/photo-1585333127302-c2821fa32967?w=800&auto=format', // Sunglasses
  'https://images.unsplash.com/photo-1546868889-4e0c68197577?w=800&auto=format', // Smartwatch orange
  'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format', // Retro Headphones
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&auto=format', // Green sneakers
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format', // Glasses
];

export const fetchProductData = async (url: string, store: Store): Promise<Partial<Product>> => {
  // Simulate API delay
  await new Promise(r => setTimeout(r, 1200));

  // Extract a "name" from the URL if possible
  const urlParts = url.split('/');
  const lastPart = urlParts[urlParts.length - 1] || urlParts[urlParts.length - 2] || '';
  const nameHint = lastPart.replace(/[_-]/g, ' ').substring(0, 40);
  
  const basePrice = Math.floor(Math.random() * 800) + 20;
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: nameHint ? (nameHint.charAt(0).toUpperCase() + nameHint.slice(1)) : 'Premium Tracked Item',
    url,
    store,
    currentPrice: basePrice,
    previousPrice: basePrice + (Math.random() > 0.4 ? (Math.floor(Math.random() * 50) + 10) : 0),
    image: MOCK_IMAGES[Math.floor(Math.random() * MOCK_IMAGES.length)],
    trackedAt: Date.now(),
  };
};

export const simulatePriceDrop = (product: Product): Product => {
  const drop = Math.floor(Math.random() * 40) + 5;
  return {
    ...product,
    previousPrice: product.currentPrice,
    currentPrice: Math.max(5, product.currentPrice - drop),
  };
};
