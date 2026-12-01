import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart, CheckCircle } from 'lucide-react';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [showToast, setShowToast] = useState(false);

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation(); // Prevent card navigation click
    addToCart(product, 1);
    setShowToast(true);
  };

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  return (
    <div className="product-card glass-panel" onClick={handleCardClick}>
      <div className="product-image-container">
        <span className="product-category-badge">{product.category}</span>
        <img 
          src={product.image} 
          alt={product.name} 
          className="product-card-img"
          loading="lazy"
        />
      </div>
      
      <div className="product-card-content">
        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-desc">{product.description}</p>
        
        <div className="product-card-footer">
          <span className="product-card-price">₹{product.price}</span>
          <button 
            type="button" 
            className="btn-primary" 
            onClick={handleAddToCart}
            style={{ padding: '8px 16px', fontSize: '0.85rem', textTransform: 'none', borderRadius: '20px', gap: '4px' }}
          >
            <ShoppingCart size={14} /> Add
          </button>
        </div>
      </div>

      {/* Success Toast */}
      {showToast && (
        <div className="toast-success">
          <CheckCircle size={18} />
          <span>{product.name} added to cart!</span>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
