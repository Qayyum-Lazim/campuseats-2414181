
import { describe, it, expect } from 'vitest'
import { filterByCategory } from '../features.js'

const menuItems = [
  { id: '1', name: 'Nasi Lemak', category: 'Food' },
  { id: '2', name: 'Burger', category: 'Food' },
  { id: '3', name: 'Iced Milo', category: 'Drinks' },
]

describe('filterByCategory', () => {
  it('filters items by one category', () => {
    const result = filterByCategory(menuItems, 'Food')

    expect(result).toHaveLength(2)
    expect(result.every(item => item.category === 'Food')).toBe(true)
  })

  it('returns all items when category is All', () => {
    const result = filterByCategory(menuItems, 'All')

    expect(result).toEqual(menuItems)
  })

  it('returns an empty array for an unknown category', () => {
    const result = filterByCategory(menuItems, 'Unknown')

    expect(result).toEqual([])
  })
})
