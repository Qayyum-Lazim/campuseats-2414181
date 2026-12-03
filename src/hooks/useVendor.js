
import { useEffect, useState } from 'react'
import {
  subscribeToVendor,
  subscribeToMenu,
} from '../services/vendors.js'

// Subscribe to one vendor and its complete menu.
export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined)
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!vendorId) return undefined

    setError(null)

    const stopVendor = subscribeToVendor(
      vendorId,
      setVendor,
      (err) => setError(err.message)
    )

    // Get all menu items without filtering by category.
    const stopMenu = subscribeToMenu(
      vendorId,
      'All',
      setMenu,
      (err) => setError(err.message)
    )

    // Clean up both Firestore listeners.
    return () => {
      stopVendor()
      stopMenu()
    }
  }, [vendorId])

  return {
    vendor,
    menu,
    loading: vendor === undefined && !error,
    error,
  }
}
