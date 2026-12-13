export function adaptProduct(product, index = 0) {
  const fallbackImages = [
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85',
  ]

  const cat = (product.categoryName || '').toLowerCase()
  const sizeType = cat.includes('footwear') || cat.includes('shoe')
    ? 'shoe'
    : cat.includes('fashion') || cat.includes('cloth') || cat.includes('apparel')
    ? 'clothing'
    : 'none'

  return {
    ...product,
    category: product.categoryName || 'Uncategorized',
    categoryId: product.categoryId,
    image: product.imageUrl || fallbackImages[index % fallbackImages.length],
    emoji: '🛍️',
    rating: 4.6,
    reviews: 0,
    stock: product.active ? 20 : 0,
    oldPrice: null,
    badge: product.active ? 'Available' : 'Unavailable',
    colors: ['#172033', '#ffffff'],
    sizeType,
  }
}
