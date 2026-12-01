
import { useEffect, useState } from 'react'
import { subscribeToVendors } from '../services/vendors.js'
import {
  subscribeToVendor,
  subscribeToMenu,
} from '../services/vendors.js'

export function useVendors() {
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const unsubscribe = subscribeToVendors(
      (data) => {
        setVendors(data)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [])

  return { vendors, loading, error }
}
