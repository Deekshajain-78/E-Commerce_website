export const adminProducts = [
  { id: 1, name: 'Classic Runner', sku: 'FT-CLASSIC-001', category: 'Footwear', price: 89, stock: 18, status: 'Active', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80' },
  { id: 2, name: 'Studio Headphones', sku: 'EL-STUDIO-002', category: 'Electronics', price: 129, stock: 9, status: 'Active', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80' },
  { id: 3, name: 'Canvas Daypack', sku: 'AC-CANVAS-003', category: 'Accessories', price: 64, stock: 24, status: 'Active', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=300&q=80' },
  { id: 4, name: 'Minimal Watch', sku: 'AC-WATCH-004', category: 'Accessories', price: 149, stock: 6, status: 'Low stock', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80' },
  { id: 5, name: 'Ceramic Bottle', sku: 'HM-BOTTLE-005', category: 'Home', price: 38, stock: 32, status: 'Active', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=300&q=80' },
  { id: 6, name: 'Sculptural Desk Lamp', sku: 'HM-LAMP-006', category: 'Home', price: 72, stock: 0, status: 'Out of stock', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=300&q=80' },
]

export const adminOrders = [
  { id: 'NC-1048', customer: 'Maya Chen', email: 'maya@example.com', date: '10 Dec 2026', items: 3, total: 218, status: 'Shipped', payment: 'Paid' },
  { id: 'NC-1047', customer: 'Jordan Lee', email: 'jordan@example.com', date: '10 Dec 2026', items: 1, total: 89, status: 'Processing', payment: 'Paid' },
  { id: 'NC-1046', customer: 'Sam Wilson', email: 'sam@example.com', date: '9 Dec 2026', items: 4, total: 336, status: 'Delivered', payment: 'Paid' },
  { id: 'NC-1045', customer: 'Nina Patel', email: 'nina@example.com', date: '9 Dec 2026', items: 2, total: 193, status: 'Cancelled', payment: 'Refunded' },
  { id: 'NC-1044', customer: 'Oliver Smith', email: 'oliver@example.com', date: '8 Dec 2026', items: 2, total: 177, status: 'Delivered', payment: 'Paid' },
]

export const adminCustomers = [
  { id: 1, name: 'Maya Chen', email: 'maya@example.com', orders: 8, spent: 1246, joined: '12 Jan 2026', status: 'Active' },
  { id: 2, name: 'Jordan Lee', email: 'jordan@example.com', orders: 5, spent: 784, joined: '8 Feb 2026', status: 'Active' },
  { id: 3, name: 'Sam Wilson', email: 'sam@example.com', orders: 12, spent: 2184, joined: '17 Sep 2025', status: 'VIP' },
  { id: 4, name: 'Nina Patel', email: 'nina@example.com', orders: 3, spent: 412, joined: '21 Apr 2026', status: 'Active' },
  { id: 5, name: 'Oliver Smith', email: 'oliver@example.com', orders: 1, spent: 177, joined: '2 Dec 2026', status: 'New' },
]
