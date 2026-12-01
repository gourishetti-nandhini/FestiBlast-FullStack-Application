import { Trash2 } from 'lucide-react';
import QuantitySelector from './QuantitySelector';

const CartItem = ({ item, onIncrease, onDecrease, onDelete }) => {
  const { product, quantity } = item;

  return (
    <div className="cart-item-card glass-panel">
      <img src={product.image} alt={product.name} className="cart-item-img" />
      
      <div className="cart-item-info">
        <h4 className="cart-item-name">{product.name}</h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>
          Category: {product.category}
        </p>
      </div>
      
      <div className="cart-item-price">
        ₹{product.price}
      </div>
      
      <QuantitySelector 
        quantity={quantity}
        onIncrease={onIncrease}
        onDecrease={onDecrease}
      />
      
      <button 
        type="button"
        className="btn-danger" 
        onClick={onDelete}
        title="Remove item"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};

export default CartItem;
