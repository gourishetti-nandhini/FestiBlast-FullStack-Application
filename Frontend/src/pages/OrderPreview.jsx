import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CheckCircle2, Sparkles, ShoppingBag, MapPin, CreditCard, ArrowLeft } from 'lucide-react';

const OrderPreview = () => {
  const { 
    cart, 
    addresses, 
    selectedAddressId, 
    selectedPayment, 
    calculateTotal, 
    clearCart 
  } = useCart();

  const navigate = useNavigate();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedDetails, setPlacedDetails] = useState(null);

  const selectedAddress = addresses.find((addr) => addr.id === selectedAddressId);
  const { subTotal } = calculateTotal();
  const marketplaceFee = 20;
  const totalPrice = subTotal + marketplaceFee;

  const handlePlaceOrder = () => {
    // Save details to state to show in success screen before clearing cart
    setPlacedDetails({
      address: selectedAddress,
      payment: selectedPayment,
      total: totalPrice,
      itemsCount: cart.reduce((count, item) => count + item.quantity, 0)
    });
    setOrderPlaced(true);
    clearCart();
  };

  // Redirect if cart is empty and order hasn't been placed yet
  if (cart.length === 0 && !orderPlaced) {
    return (
      <div className="glass-panel empty-cart-container" style={{ maxWidth: '650px', margin: '40px auto 0 auto' }}>
        <ShoppingBag size={64} className="empty-cart-illustration" />
        <h2 className="empty-cart-title">No Items to Preview</h2>
        <p className="empty-cart-subtitle">
          Your cart is empty. Please add some fireworks to review and place an order!
        </p>
        <Link to="/" className="btn-primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (orderPlaced && placedDetails) {
    return (
      <div className="glass-panel empty-cart-container" style={{ maxWidth: '600px', margin: '40px auto 0 auto' }}>
        <div style={styles.successIconWrapper}>
          <CheckCircle2 size={64} className="empty-cart-illustration" style={{ color: 'var(--accent-teal)' }} />
          <div style={styles.successSparkles}>
            <Sparkles size={24} style={styles.sparkle1} />
            <Sparkles size={18} style={styles.sparkle2} />
          </div>
        </div>
        <h2 className="empty-cart-title" style={{ color: 'var(--accent-teal)' }}>Order Placed Successfully!</h2>
        <p className="empty-cart-subtitle" style={{ marginBottom: '24px' }}>
          Thank you for shopping with FestiBlast. Your fireworks order is being processed and will arrive in time for the Diwali celebrations. Have a safe and sparkling Diwali!
        </p>

        <div className="glass-panel" style={styles.receiptPanel}>
          <h4 style={{ marginBottom: '12px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '6px' }}>
            Receipt Summary
          </h4>
          <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}>
            <strong>Ship to:</strong> {placedDetails.address?.name}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
            {placedDetails.address?.flat}, {placedDetails.address?.area}, {placedDetails.address?.city}
          </p>
          <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}>
            <strong>Payment Method:</strong> {placedDetails.payment}
          </p>
          <p style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--primary-gold-dark)', marginTop: '8px' }}>
            <strong>Total Paid:</strong> ₹{placedDetails.total}
          </p>
        </div>

        <Link to="/" className="btn-primary" style={{ marginTop: '20px' }}>
          Back to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="order-preview-page">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button 
          type="button" 
          onClick={() => navigate('/checkout')} 
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-gold-dark)', display: 'flex', alignItems: 'center' }}
        >
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ color: 'var(--text-light)' }}>Review Your Order</h1>
      </div>

      <div className="cart-layout">
        {/* Left Side: Summary of Address & Payment */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={styles.sectionTitle}>
              <MapPin size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: 'var(--primary-gold-dark)' }} />
              Shipping Address
            </h3>
            {selectedAddress ? (
              <div style={{ fontSize: '0.95rem', color: '#495057', lineHeight: '1.6' }}>
                <p style={{ fontWeight: '600', color: '#1d1e2c' }}>{selectedAddress.name}</p>
                <p>{selectedAddress.flat}, {selectedAddress.area}</p>
                {selectedAddress.landmark && <p>Landmark: {selectedAddress.landmark}</p>}
                <p>{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}</p>
                <p style={{ marginTop: '6px' }}><strong>Phone:</strong> {selectedAddress.phone}</p>
              </div>
            ) : (
              <p style={{ color: 'var(--accent-red)' }}>No shipping address selected.</p>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={styles.sectionTitle}>
              <CreditCard size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: 'var(--primary-gold-dark)' }} />
              Payment Choice
            </h3>
            <p style={{ fontSize: '0.95rem', fontWeight: '600', color: '#1d1e2c' }}>
              {selectedPayment || 'No payment method selected.'}
            </p>
          </div>

          {/* Cart Item Previews */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={styles.sectionTitle}>Items in Order</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {cart.map((item) => (
                <div key={item.product.id} style={styles.itemPreviewRow}>
                  <img src={item.product.image} alt={item.product.name} style={styles.itemImg} />
                  <div style={{ flex: 1 }}>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#1d1e2c' }}>{item.product.name}</h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Quantity: {item.quantity} x ₹{item.product.price}
                    </p>
                  </div>
                  <span style={{ fontWeight: '600', color: '#1d1e2c' }}>
                    ₹{item.product.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Total Summary */}
        <div className="cart-summary-panel glass-panel" style={{ position: 'sticky', top: '110px' }}>
          <h3 className="cart-summary-title">Payment Summary</h3>
          
          <div className="cart-summary-row">
            <span className="cart-summary-label">Items Subtotal</span>
            <span className="cart-summary-value">₹{subTotal}</span>
          </div>

          <div className="cart-summary-row">
            <span className="cart-summary-label">Marketplace Fee</span>
            <span className="cart-summary-value">₹{marketplaceFee}</span>
          </div>

          <div className="cart-summary-row">
            <span className="cart-summary-label">Festive Delivery</span>
            <span className="cart-summary-value" style={{ color: 'var(--accent-teal)', fontWeight: '700' }}>FREE</span>
          </div>
          
          <div className="cart-summary-row total">
            <span className="cart-summary-label">Total Price</span>
            <span className="cart-summary-value highlight">₹{totalPrice}</span>
          </div>

          <button 
            type="button"
            className="btn-primary"
            onClick={handlePlaceOrder}
            disabled={!selectedAddress || !selectedPayment}
            style={{ width: '100%', padding: '14px 20px', borderRadius: '30px' }}
          >
            Place your order: ₹{totalPrice}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  sectionTitle: {
    fontSize: '1.15rem',
    marginBottom: '16px',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
    paddingBottom: '8px',
    color: '#1d1e2c'
  },
  itemPreviewRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  itemImg: {
    width: '45px',
    height: '45px',
    objectFit: 'cover',
    borderRadius: '6px',
    border: '1px solid rgba(0,0,0,0.06)'
  },
  receiptPanel: {
    width: '100%',
    maxWidth: '400px',
    padding: '16px 20px',
    background: '#f8f9fa',
    borderRadius: '12px',
    border: '1px solid rgba(0,0,0,0.06)',
    textAlign: 'left',
    marginTop: '10px'
  },
  successIconWrapper: {
    position: 'relative',
    display: 'inline-block'
  },
  successSparkles: {
    position: 'absolute',
    top: '-10px',
    right: '-10px',
    width: '100%',
    height: '100%',
    pointerEvents: 'none'
  },
  sparkle1: {
    position: 'absolute',
    top: '-15px',
    right: '-10px',
    color: '#ff9f1c',
    animation: 'sparkle 1.5s infinite ease-in-out'
  },
  sparkle2: {
    position: 'absolute',
    bottom: '5px',
    left: '-20px',
    color: '#06d6a0',
    animation: 'sparkle 2s infinite ease-in-out'
  }
};

export default OrderPreview;
