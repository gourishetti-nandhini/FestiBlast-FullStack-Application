
import { useState, useRef, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import heroBannerBg from '../assets/images/hero_banner_bg.png';
import heroIllustration from '../assets/images/hero_illustration.png';
import API from '../api';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [activeTab, setActiveTab] = useState('Standard');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const productsSectionRef = useRef(null);

  // Accordion Expand/Collapse States
  const [isBrandExpanded, setIsBrandExpanded] = useState(true);
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(true);
  const [isSubCategoryExpanded, setIsSubCategoryExpanded] = useState(true);

  // Selected Filter Arrays
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);

  // Data constraints matching the mockup structure
  const brandsList = ["Sony", "Vikram", "Vanitha", "Standard", "Cock Brand", "NCLE"];

  const categoriesList = [
    "Sparklers", "Rockets", "Flower Pots", "Gift Boxes",
    "Anar", "Pencils", "Chakkars", "Sound Crackers"
  ];

  const subCategoriesMap = {
    "Sparklers": ["Handheld Lights", "Electric Sparklers", "Color Sparklers", "Golden Sparklers"],
    "Rockets": ["Sky Shots", "Sound Rockets", "Atom Bombs"],
    "Flower Pots": ["Small", "Medium", "Large"],
    "Gift Boxes": ["Kids", "Family", "Premium"],
    "Anar": ["Standard Anar", "Deluxe Anar"],
    "Pencils": ["Color Pencils", "Whistling Pencils"],
    "Chakkars": ["Ground Spinners"],
    "Sound Crackers": ["Sound Crackers", "Garlands"]
  };

  // Checkbox handlers
  const handleBrandChange = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand)
        ? prev.filter((b) => b !== brand)
        : [...prev, brand]
    );
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategories((prev) => {
      const next = prev.includes(cat)
        ? prev.filter((c) => c !== cat)
        : [...prev, cat];

      // Clean up selected subcategories
      const allowedSubcats = next.reduce(
        (acc, c) => [...acc, ...(subCategoriesMap[c] || [])],
        []
      );

      setSelectedSubCategories((subPrev) =>
        subPrev.filter((sub) => allowedSubcats.includes(sub))
      );

      return next;
    });
  };

  const handleSubCategoryChange = (subcat) => {
    setSelectedSubCategories((prev) =>
      prev.includes(subcat)
        ? prev.filter((s) => s !== subcat)
        : [...prev, subcat]
    );
  };

  const handleClearAll = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedSubCategories([]);
  };

  // Fetch products from deployed backend
  useEffect(() => {
    setLoading(true);

    API.get('/api/products')
      .then((response) => {
        const data = response.data;

        // Map backend fields to frontend expected fields
        const mapped = data.map((p) => ({
          id: p.product_id,
          name: p.product_name,

          // Full URL for backend-served images
          image: `${import.meta.env.VITE_API_URL}${p.image_url}`,

          description: p.description,
          price: parseFloat(p.price),
          stock: p.stock,
          status: p.status,

          // supplier maps to type for tab filtering
          type: p.supplier === 'Premium' ? 'Standard' : p.supplier,
          brand: p.supplier,

          category: '',
          subCategory: '',
          rating: 4.5,
          reviews: 0,
          features: []
        }));

        setProducts(mapped);
        setFetchError(null);
      })
      .catch((err) => {
        console.error('Failed to fetch products:', err);
        setFetchError('Failed to load products. Please check if the server is running.');
      })
      .finally(() => setLoading(false));

  }, []);

  // Smooth scroll handler
  const handleScrollToProducts = () => {
    productsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Available subcategories
  const availableSubCategories = selectedCategories.reduce((acc, cat) => {
    return [...acc, ...(subCategoriesMap[cat] || [])];
  }, []);

  // Filter products
  const filteredProducts = products.filter((product) => {
    if (activeTab && product.type !== activeTab) return false;

    if (
      selectedBrands.length > 0 &&
      !selectedBrands.includes(product.brand)
    ) return false;

    if (
      selectedCategories.length > 0 &&
      !selectedCategories.includes(product.category)
    ) return false;

    if (
      selectedSubCategories.length > 0 &&
      !selectedSubCategories.includes(product.subCategory)
    ) return false;

    return true;
  });

  return (
    <div className="home-page">

      {/* Hero Banner Section */}
      <header
        className="hero-banner-container"
        style={{ backgroundImage: `url(${heroBannerBg})` }}
      >
        <div className="hero-banner-overlay"></div>

        <div className="hero-content-split">

          <div className="hero-text-block">
            <h1 className="hero-title" style={styles.title}>
              Happy Diwali
            </h1>

            <h2 style={styles.subtitle}>
              Light Up Your Celebrations with FestiBlast
            </h2>

            <p style={styles.tagline}>
              Handcrafted, premium-quality crackers delivered safely to your doorstep.
              Experience the sparkle of joy with our eco-friendly formulations!
            </p>

            <button
              type="button"
              className="btn-primary hero-scroll-btn"
              onClick={handleScrollToProducts}
            >
              Shop Now
            </button>
          </div>

          <div className="hero-illustration-wrapper">
            <img
              src={heroIllustration}
              alt="Diwali Festive Diya and Sparklers Illustration"
              className="hero-illustration-img"
            />
          </div>

        </div>
      </header>

      {/* Products Section */}
      <section ref={productsSectionRef} style={styles.productsSection}>

        <div className="home-header-container">
          <h2 className="home-header-title">
            Our Exclusive Fireworks
          </h2>

          <button
            type="button"
            className="filter-toggle-btn home-header-filter-btn"
            onClick={() => setIsDrawerOpen(true)}
          >
            <Filter size={16} /> Filters
          </button>
        </div>

        <div style={styles.divider}></div>

        {/* Product Tabs */}
        <div className="tabs-container">
          {['Standard', 'Local', 'Others'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab} Products
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div style={styles.noResults}>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
              ⏳ Loading products...
            </p>
          </div>

        ) : fetchError ? (
          <div style={styles.noResults} className="glass-panel">
            <h3>Error Loading Products</h3>

            <p style={{ color: 'var(--text-muted)', margin: '8px 0 20px 0' }}>
              {fetchError}
            </p>
          </div>

        ) : filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

        ) : (
          <div style={styles.noResults} className="glass-panel">
            <h3>No Products Found</h3>

            <p style={{ color: 'var(--text-muted)', margin: '8px 0 20px 0' }}>
              No crackers match your selected filters. Try clearing some filters.
            </p>

            <button
              type="button"
              className="btn-primary"
              onClick={handleClearAll}
            >
              Reset Filters
            </button>
          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>
          FestiBlast Fireworks Ltd., Main Bazaar, Sivakasi, Tamil Nadu - 626123, India
        </p>
      </footer>

      {/* Filter Drawer Overlay */}
      {isDrawerOpen && (
        <div
          className="filter-overlay"
          onClick={() => setIsDrawerOpen(false)}
        ></div>
      )}

      {/* Filter Drawer */}
      <div className={`filter-drawer ${isDrawerOpen ? 'open' : 'closed'}`}>

        <div className="drawer-header">
          <h3 className="drawer-title">Filters</h3>

          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close filters"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">

          {/* Brand Accordion */}
          <div className="accordion-section">
            <div
              className="accordion-header"
              onClick={() => setIsBrandExpanded(!isBrandExpanded)}
            >
              <span>Brand</span>
              {isBrandExpanded
                ? <ChevronUp size={16} />
                : <ChevronDown size={16} />}
            </div>

            {isBrandExpanded && (
              <div className="accordion-content">
                {brandsList.map((brand) => (
                  <label key={brand} className="filter-checkbox-label">
                    <input
                      type="checkbox"
                      className="filter-checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => handleBrandChange(brand)}
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Category Accordion */}
          <div className="accordion-section">
            <div
              className="accordion-header"
              onClick={() => setIsCategoryExpanded(!isCategoryExpanded)}
            >
              <span>Category</span>
              {isCategoryExpanded
                ? <ChevronUp size={16} />
                : <ChevronDown size={16} />}
            </div>

            {isCategoryExpanded && (
              <div className="accordion-content">
                {categoriesList.map((cat) => (
                  <label key={cat} className="filter-checkbox-label">
                    <input
                      type="checkbox"
                      className="filter-checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => handleCategoryChange(cat)}
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Sub-Category Accordion */}
          <div
            className="accordion-section"
            style={{ borderBottom: 'none' }}
          >
            <div
              className="accordion-header"
              onClick={() => setIsSubCategoryExpanded(!isSubCategoryExpanded)}
            >
              <span>Sub Category</span>
              {isSubCategoryExpanded
                ? <ChevronUp size={16} />
                : <ChevronDown size={16} />}
            </div>

            {isSubCategoryExpanded && (
              <div className="accordion-content">
                {selectedCategories.length === 0 ? (
                  <div className="subcat-disabled-text">
                    Select Category First
                  </div>
                ) : (
                  availableSubCategories.map((subcat) => (
                    <label key={subcat} className="filter-checkbox-label">
                      <input
                        type="checkbox"
                        className="filter-checkbox"
                        checked={selectedSubCategories.includes(subcat)}
                        onChange={() => handleSubCategoryChange(subcat)}
                      />
                      <span>{subcat}</span>
                    </label>
                  ))
                )}
              </div>
            )}
          </div>

        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleClearAll}
            style={{
              width: '100%',
              borderRadius: '6px',
              padding: '12px',
              borderColor: 'var(--primary-gold-dark)',
              color: 'var(--primary-gold-dark)'
            }}
          >
            Clear All
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setIsDrawerOpen(false)}
            style={{
              width: '100%',
              borderRadius: '6px',
              padding: '12px',
              background: 'var(--primary-gold-dark)'
            }}
          >
            Apply Filters
          </button>
        </div>

      </div>
    </div>
  );
};

const styles = {
  title: {
    fontSize: '3.5rem',
    fontWeight: '900',
    marginBottom: '10px',
    letterSpacing: '2px',
    lineHeight: '1.2',
    color: '#d00000',
    textShadow: 'none'
  },

  subtitle: {
    fontSize: '1.8rem',
    color: 'var(--primary-gold-dark)',
    fontWeight: '600',
    marginBottom: '16px'
  },

  tagline: {
    fontSize: '1.1rem',
    color: 'var(--text-light)',
    maxWidth: '650px',
    lineHeight: '1.6'
  },

  productsSection: {
    padding: '10px 0'
  },

  divider: {
    width: '80px',
    height: '3px',
    background: 'linear-gradient(to right, var(--primary-gold), var(--primary-gold-dark))',
    margin: '0 auto 30px auto',
    borderRadius: '2px'
  },

  noResults: {
    textAlign: 'center',
    padding: '50px 30px',
    maxWidth: '500px',
    margin: '30px auto 0 auto'
  }
};

export default Home;
