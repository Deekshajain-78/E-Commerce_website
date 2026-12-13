import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CartContext } from './CartContextValue.js'
import { cartService } from '../services/cartService.js'
import { useAuth } from '../hooks/useAuth.js'

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const applyCart = (cart) => {
    setItems((cart?.items || []).map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.productName,
      sku: item.sku,
      price: Number(item.unitPrice),
      quantity: item.quantity,
      availableStock: item.availableStock,
      size: item.size || null,
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=300&q=80',
    })))
  }

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      queueMicrotask(() => {
        setItems([])
        setError('')
      })
      return
    }

    let active = true
    cartService.getCart()
      .then((cart) => {
        if (active) applyCart(cart)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load cart')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [authLoading, isAuthenticated])

  const addItem = async (product, quantity = 1, size = null) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } })
      throw new Error('Please sign in to add items to cart')
    }
    if (!product.active) throw new Error('This product is unavailable')
    setLoading(true)
    setError('')
    try {
      const cart = await cartService.addItem(product.id, quantity, size)
      applyCart(cart)
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to add product')
      throw reason
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (itemId) => {
    setLoading(true)
    setError('')
    try {
      applyCart(await cartService.removeItem(itemId))
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to remove item')
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return
    setLoading(true)
    setError('')
    try {
      applyCart(await cartService.updateItem(itemId, quantity))
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to update quantity')
    } finally {
      setLoading(false)
    }
  }

  const clearCart = async () => {
    setLoading(true)
    setError('')
    try {
      applyCart(await cartService.clearCart())
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to clear cart')
    } finally {
      setLoading(false)
    }
  }

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  )

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, loading, error }}>
      {children}
    </CartContext.Provider>
  )
}

