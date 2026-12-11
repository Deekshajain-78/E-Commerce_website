import { useState } from 'react'
import { WishlistContext } from './WishlistContextValue.js'

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([])

  const toggle = (productId) => {
    setIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    )
  }

  return (
    <WishlistContext.Provider value={{ ids, toggle, isSaved: (id) => ids.includes(id) }}>
      {children}
    </WishlistContext.Provider>
  )
}

