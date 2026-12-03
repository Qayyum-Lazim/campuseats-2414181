import { memo } from 'react'

function MenuItemCard({ item, onAdd }) {
  return (
    <article className="card menu-card">

      {/* ADDED: Display the photo if a URL is available. */}
      {item.photoUrl ? (
        <img
          className="photo"
          src={item.photoUrl}
          alt={item.name}
        />
      ) : (
        // Existing fallback when there is no photo.
        <div className="thumb" aria-hidden="true">
          {item.name.charAt(0)}
        </div>
      )}

      <p className="tag">{item.category}</p>

      <h3>{item.name}</h3>

      <p className="muted">{item.description}</p>

      <p className="price">
        RM {Number(item.price).toFixed(2)}
      </p>

      <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default memo(MenuItemCard)