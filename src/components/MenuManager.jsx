
import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
} from '../services/vendors.js'

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: '',
  photoUrl: '',
}

function MenuManager({ vendorId }) {
  const { data: menu = [] } = useSubscription(
    subscribeToMenu,
    [vendorId],
    [],
  )

  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  async function handleAdd(e) {
    e.preventDefault()

    const price = Number(values.price)

    if (!values.name.trim() || !(price > 0)) {
      return setError('Name and a price above 0 are required.')
    }

    setError('')

    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        price,
      })

      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="dash-grid">

      {/* Existing menu items */}
      <ul className="card cart-list">
        {menu.map((item) => (
          <li key={item.id} className="cart-line">

            <p className="cart-name">
              {item.name} · RM {Number(item.price).toFixed(2)}
            </p>

            <label>
              <input
                type="checkbox"
                checked={item.available !== false}
                onChange={(e) =>
                  setItemAvailable(
                    vendorId,
                    item.id,
                    e.target.checked,
                  )
                }
              />
              Available
            </label>

            <button
              type="button"
              className="link danger"
              onClick={() => deleteMenuItem(vendorId, item.id)}
            >
              Delete
            </button>

          </li>
        ))}
      </ul>

      {/* Add new menu item */}
      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>

        {[
          'name',
          'description',
          'price',
          'category',
          'photoUrl',
        ].map((field) => (
          <input
            key={field}
            name={field}
            placeholder={
              field === 'photoUrl'
                ? 'Photo link (optional)'
                : field
            }
            type={field === 'price' ? 'number' : 'text'}
            value={values[field]}
            onChange={handleChange}
          />
        ))}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn">
          Add item
        </button>
      </form>

    </div>
  )
}

export default MenuManager
