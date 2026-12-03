
import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import {
  Loading,
  ErrorMessage,
} from '../components/Status.jsx'
import { useVendor } from '../hooks/useVendor.js'
import { filterByCategory } from '../features.js'
import { useState, useMemo } from 'react'
import { filterByCategory } from '../features.js'

function VendorPage() {
  const { id } = useParams()
  const [category, setCategory] = useState('All')

  // Get the vendor and its complete menu.
  const {
    vendor,
    menu,
    loading,
    error,
  } = useVendor(id)

  if (loading) return <Loading />

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  if (!vendor || vendor.approved === false) {
    return (
      <p>
        Vendor not found.{' '}
        <Link to="/">Back to vendors</Link>
      </p>
    )
  }

  // Attach vendor information to each menu item.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))

  const categories = vendor.categories?.length
    ? vendor.categories
    : [
        ...new Set(
          menu.map((item) => item.category).filter(Boolean),
        ),
      ]

  // B4: Filter menu items using useMemo.
  const filteredItems = useMemo(() => {
    return filterByCategory(items, category)
  }, [items, category])

  return (
    <section>
      <Link to="/">← All vendors</Link>

      <h2 className="section-title">
        Menu: {vendor.name}
      </h2>

      <p>
        {vendor.location} · {vendor.openHours}
      </p>

      <MenuList
        items={filteredItems}
        categories={categories}
        selectedCategory={category}
        onSelectCategory={setCategory}
      />
    </section>
  )
}

export default VendorPage
