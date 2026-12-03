
import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])

  // Add an item to the cart.
  const addToCart = useCallback((item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id)

      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id
            ? { ...line, qty: line.qty + 1 }
            : line
        )
      }

      return [...prev, { item, qty: 1 }]
    })
  }, [setCart])

  // Change the quantity of an item.
  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId
            ? { ...line, qty: line.qty + delta }
            : line
        )
        .filter((line) => line.qty > 0)
    )
  }, [setCart])

  // Remove an item from the cart.
  const removeFromCart = useCallback((itemId) => {
    setCart((prev) =>
      prev.filter((line) => line.item.id !== itemId)
    )
  }, [setCart])

  // TODO 1: Clear the cart.
  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  // Calculate cart values and memoize the context value.
  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0)

    const total = cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0
    )

    return {
      cart,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      clearCart,
    }
  }, [cart, addToCart, changeQty, removeFromCart, clearCart])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export default CartProvider
