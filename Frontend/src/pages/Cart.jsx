import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';
import { ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';

const Cart = () => {
  const { cart, increaseQuantity, decreaseQuantity, removeFromCart, calculateTotal } = useCart();
  const { totalItems, subTotal } = calculateTotal();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="glass-panel empty-cart-container" style={{ maxWidth: '650px', margin: '40px auto 0 auto' }}>
        <ShoppingBag size={64} className="empty-cart-illustration" />
        <h2 className="empty-cart-title">Your Cart is Empty</h2>
        <p className="empty-cart-subtitle">
          Looks like you haven't added any crackers to your cart yet. Let's make this festive season light up!
        </p>
        <Link to="/" className="btn-primary">
          Continue Shopping <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 style={styles.pageTitle}>Your Cart</h1>
      
      <div className="cart-layout">
        {/* Left Side: Cart Items List */}
        <div className="cart-items-section">
          {cart.map((item) => (
            <CartItem 
              key={item.product.id}
              item={item}
              onIncrease={() => increaseQuantity(item.product.id)}
              onDecrease={() => decreaseQuantity(item.product.id)}
              onDelete={() => removeFromCart(item.product.id)}
            />
          ))}
        </div>

        {/* Right Side: Cart Summary */}
        <div className="cart-summary-panel glass-panel">
          <h3 className="cart-summary-title">Order Summary</h3>
          
          <div className="cart-summary-row">
            <span className="cart-summary-label">Total Items</span>
            <span className="cart-summary-value">{totalItems}</span>
          </div>

          <div className="cart-summary-row">
            <span className="cart-summary-label">Delivery Fee</span>
            <span className="cart-summary-value" style={{ color: 'var(--accent-teal)' }}>FREE</span>
          </div>
          
          <div className="cart-summary-row total">
            <span className="cart-summary-label">Subtotal</span>
            <span className="cart-summary-value highlight">₹{subTotal}</span>
          </div>

          <button 
            type="button"
            className="btn-primary"
            onClick={() => navigate('/checkout')}
            disabled={cart.length === 0}
            style={{ width: '100%', padding: '14px 20px', borderRadius: '30px' }}
          >
            Proceed to Buy <ArrowRight size={18} />
          </button>

          <Link to="/" style={styles.continueShoppingLink}>
            <ArrowLeft size={16} /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageTitle: {
    fontSize: '2rem',
    marginBottom: '24px',
    color: 'var(--text-light)'
  },
  continueShoppingLink: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '20px',
    color: 'var(--primary-gold-dark)',
    fontWeight: '600',
    fontSize: '0.95rem'
  }
};

export default Cart;
