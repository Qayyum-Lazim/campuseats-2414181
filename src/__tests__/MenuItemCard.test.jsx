
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MenuItemCard from '../components/MenuItemCard.jsx'

const item = {
  id: 'x1',
  name: 'Nasi Lemak Ayam',
  description: 'Coconut rice',
  price: 7.5,
  category: 'Rice',
  available: true
}

describe('MenuItemCard', () => {
  it('shows the name and price', () => {
    render(<MenuItemCard item={item} onAdd={() => {}} />)

    expect(screen.getByText('Nasi Lemak Ayam')).toBeInTheDocument()
    expect(screen.getByText(/7\.5/)).toBeInTheDocument()
  })

  it('calls onAdd when clicked', async () => {
    const onAdd = vi.fn()

    render(<MenuItemCard item={item} onAdd={onAdd} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Add to cart' })
    )

    expect(onAdd).toHaveBeenCalledWith(item)
  })

  it('disables the button when sold out', () => {
    render(
      <MenuItemCard
        item={{ ...item, available: false }}
        onAdd={() => {}}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Sold out' })
    ).toBeDisabled()
  })
})
