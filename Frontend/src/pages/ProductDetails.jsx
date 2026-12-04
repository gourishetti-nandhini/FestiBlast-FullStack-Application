
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { products } from '../data/products';
import QuantitySelector from '../components/QuantitySelector';
import { ShoppingCart, Star, CheckCircle, ArrowLeft } from 'lucide-react';
import API from '../api';

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const localProduct = products.find((p) => p.id === parseInt(id));

    if (localProduct) {
      setProduct(localProduct);
      setLoading(false);
    } else {
      setLoading(true);

      API.get(`/api/products/${id}`)
        .then((response) => {
          const data = response.data;
          const p = Array.isArray(data) ? data[0] : data;

          if (p) {
            setProduct({
              id: p.product_id,
              name: p.product_name,
              image: `${import.meta.env.VITE_API_URL}${p.image_url}`,
              description: p.description,
              price: parseFloat(p.price),
              stock: p.stock,
              status: p.status,
              type: p.supplier === 'Premium' ? 'Standard' : p.supplier,
              brand: p.supplier,
              category: '',
              subCategory: '',
              rating: 4.5,
              reviews: 0,
              features: []
            });
          } else {
            setProduct(null);
          }
        })
        .catch((err) => {
          console.error('Failed to fetch product details:', err);
          setProduct(null);
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [showToast]);

  if (loading) {
    return (
      <div style={styles.errorContainer} className="glass-panel">
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          ⏳ Loading product details...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={styles.errorContainer} className="glass-panel">
        <h2 style={{ marginBottom: '15px' }}>Product Not Found</h2>

        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          The fireworks product you are looking for does not exist or has been sold out.
        </p>

        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  const handleIncrease = () => setQuantity((q) => q + 1);

  const handleDecrease = () => setQuantity((q) => Math.max(1, q - 1));

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setShowToast(true);
  };

  return (
    <div className="details-page" key={id}>
      <Link to="/" style={styles.backLink}>
        <ArrowLeft size={16} /> Back to Products
      </Link>

      <div className="details-container">

        {/* Left Side: Large Product Image */}
        <div className="details-image-panel glass-panel">
          <img
            src={product.image}
            alt={product.name}
            className="details-img"
          />
        </div>

        {/* Right Side: Product Details & Controls */}
        <div className="details-info-panel">
          <span className="details-category">{product.category}</span>

          <h1 className="details-title">{product.name}</h1>

          <div className="details-rating">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={16}
                fill={i < Math.floor(product.rating) ? "#ffc107" : "none"}
                stroke={i < Math.floor(product.rating) ? "#ffc107" : "currentColor"}
              />
            ))}

            <span style={{ marginLeft: '6px' }}>
              {product.rating} ({product.reviews} reviews)
            </span>
          </div>

          <div className="details-price">
            ₹{product.price}
            <span className="details-price-tax">
              Inclusive of all taxes
            </span>
          </div>

          <p className="details-description">
            {product.description}
          </p>

          <h3
            style={{
              fontSize: '1.1rem',
              marginBottom: '12px',
              color: '#ffd166',
              fontFamily: 'var(--font-body)'
            }}
          >
            Product Features & Highlights:
          </h3>

          <ul className="details-features-list">
            {product.features.map((feature, idx) => (
              <li key={idx}>{feature}</li>
            ))}
          </ul>

          <div className="details-action-section">
            <div style={styles.qtyWrapper}>
              <span
                style={{
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  fontWeight: '700',
                  letterSpacing: '0.5px'
                }}
              >
                Select Quantity
              </span>

              <QuantitySelector
                quantity={quantity}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
              />
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={handleAddToCart}
              style={{ flex: 1, minWidth: '200px' }}
            >
              <ShoppingCart size={20} /> Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Success Toast Notification */}
      {showToast && (
        <div className="toast-success">
          <CheckCircle size={20} />
          <span>{quantity}x {product.name} added to cart!</span>
        </div>
      )}
    </div>
  );
};

const styles = {
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    color: '#ffd166',
    fontWeight: '600',
    fontSize: '0.95rem',
    marginBottom: '20px',
    transition: 'transform 0.2s ease'
  },

  qtyWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },

  errorContainer: {
    textAlign: 'center',
    padding: '60px 40px',
    maxWidth: '500px',
    margin: '80px auto 0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  }
};

export default ProductDetails;
