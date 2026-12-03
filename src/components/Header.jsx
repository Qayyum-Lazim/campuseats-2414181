
import { NavLink, useNavigate } from 'react-router'
import useCart from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'

function Header() {
  const { count } = useCart()
  const navigate = useNavigate()
  const { user, role, logout } = useAuth()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <header className="header">
      <h1 className="logo">CampusEats</h1>

      <nav className="nav">
        {/* Vendor navigation */}
        {role === 'vendor' && (
          <NavLink to="/dashboard">Dashboard</NavLink>
        )}

        {/* Admin navigation */}
        {role === 'admin' && (
          <NavLink to="/admin">Admin</NavLink>
        )}

        {/* Student navigation */}
        {role === 'student' && (
          <NavLink to="/become-vendor">Sell food</NavLink>
        )}

        <NavLink to="/" end>Vendors</NavLink>

        {/* Students and vendors can view orders */}
        {user && (role === 'student' || role === 'vendor') && (
          <NavLink to="/orders">My Orders</NavLink>
        )}

        {/* Students and vendors can use cart */}
        {user && (role === 'student' || role === 'vendor') && (
          <NavLink to="/cart" className="cart">
            Cart <span className="badge">{count}</span>
          </NavLink>
        )}

        {user ? (
          <>
            <span className="user-name">
              Hi, {user.displayName || user.email} ({role || 'loading'})
            </span>

            <button
              type="button"
              className="link"
              onClick={handleLogout}
            >
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header
