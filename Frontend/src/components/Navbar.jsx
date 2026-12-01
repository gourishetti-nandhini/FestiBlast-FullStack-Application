import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';

const Navbar = ({ onLogout, user }) => {
  const { calculateTotal } = useCart();
  const { totalItems } = calculateTotal();

  return (
    <nav className="navbar-fixed">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo">
          <span>
            Festi<span className="navbar-logo-highlight">Blast</span>
          </span>
        </NavLink>
        
        <div className="navbar-links">
          <NavLink 
            to="/" 
            className={({ isActive }) => 
              isActive ? "navbar-link active" : "navbar-link"
            }
            end
          >
            Home
          </NavLink>

          <NavLink 
            to="/about" 
            className={({ isActive }) => 
              isActive ? "navbar-link active" : "navbar-link"
            }
          >
            About Us
          </NavLink>

          <NavLink 
            to="/contact" 
            className={({ isActive }) => 
              isActive ? "navbar-link active" : "navbar-link"
            }
          >
            Contact Us
          </NavLink>
          
          <NavLink 
            to="/cart" 
            className={({ isActive }) => 
              isActive ? "navbar-link active" : "navbar-link"
            }
          >
            <div className="cart-icon-wrapper">
              <ShoppingCart size={20} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="cart-count-badge">
                  {totalItems}
                </span>
              )}
            </div>
          </NavLink>

          {user && (
            <button 
              onClick={onLogout} 
              className="navbar-link"
              style={{
                background: 'none',
                border: 'none',
                fontFamily: 'var(--font-body)',
                fontSize: '1.05rem',
                fontWeight: '500',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 0'
              }}
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
