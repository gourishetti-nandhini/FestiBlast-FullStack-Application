import { Plus, Minus } from 'lucide-react';

const QuantitySelector = ({ quantity, onIncrease, onDecrease, min = 1 }) => {
  return (
    <div className="quantity-selector-container" style={styles.container}>
      <button 
        type="button"
        onClick={onDecrease} 
        disabled={quantity <= min}
        style={{
          ...styles.button,
          opacity: quantity <= min ? 0.3 : 1,
          cursor: quantity <= min ? 'not-allowed' : 'pointer'
        }}
        className="qty-btn"
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      
      <span style={styles.value}>{quantity}</span>
      
      <button 
        type="button"
        onClick={onIncrease} 
        style={styles.button}
        className="qty-btn"
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
};

const styles = {
  container: {
    display: 'inline-flex',
    alignItems: 'center',
    background: '#f8f9fa',
    border: '1px solid rgba(0, 0, 0, 0.08)',
    borderRadius: '6px', // minimal roundness
    padding: '4px',
    gap: '14px',
    boxShadow: 'none'
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '34px',
    height: '34px',
    borderRadius: '4px', // minimal roundness
    border: '1px solid rgba(0, 0, 0, 0.06)',
    background: '#ffffff',
    color: 'var(--primary-gold-dark)',
    outline: 'none'
  },
  value: {
    fontSize: '1.15rem',
    fontWeight: '600',
    minWidth: '28px',
    textAlign: 'center',
    userSelect: 'none',
    color: '#1d1e2c',
    textShadow: 'none'
  }
};

export default QuantitySelector;
