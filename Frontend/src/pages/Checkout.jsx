import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { MapPin, Plus, Edit2, Check, CreditCard, ChevronRight } from 'lucide-react';

const Checkout = () => {
  const { 
    addresses, 
    selectedAddressId, 
    selectedPayment, 
    addAddress, 
    updateAddress, 
    selectAddress, 
    selectPayment,
    cart
  } = useCart();

  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(addresses.length === 0);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const initialFormState = {
    name: '',
    phone: '',
    email: '',
    country: 'India',
    pincode: '',
    flat: '',
    area: '',
    landmark: '',
    city: '',
    state: ''
  };

  const [formState, setFormState] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    const requiredFields = ['name', 'phone', 'email', 'country', 'pincode', 'flat', 'area', 'city', 'state'];
    
    requiredFields.forEach((field) => {
      if (!formState[field] || formState[field].trim() === '') {
        errors[field] = 'This field is required';
      }
    });

    if (formState.phone && !/^\d{10}$/.test(formState.phone)) {
      errors.phone = 'Enter a valid 10-digit phone number';
    }

    if (formState.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)) {
      errors.email = 'Enter a valid email address';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isEditing) {
      updateAddress({ ...formState, id: editId });
      setIsEditing(false);
      setEditId(null);
    } else {
      addAddress(formState);
    }

    setFormState(initialFormState);
    setShowForm(false);
  };

  const handleEditClick = (address, e) => {
    e.stopPropagation(); // Prevent address selection when clicking edit
    setFormState(address);
    setIsEditing(true);
    setEditId(address.id);
    setShowForm(true);
  };

  const handleAddNewClick = () => {
    setFormState(initialFormState);
    setIsEditing(false);
    setEditId(null);
    setShowForm(true);
  };

  const handleCancelClick = () => {
    setFormState(initialFormState);
    setIsEditing(false);
    setEditId(null);
    setShowForm(addresses.length === 0);
  };

  const paymentMethods = [
    { id: 'PhonePe', name: 'PhonePe', code: 'PP' },
    { id: 'Google Pay', name: 'Google Pay', code: 'GP' },
    { id: 'Paytm', name: 'Paytm', code: 'PT' },
    { id: 'BHIM', name: 'BHIM', code: 'BH' },
    { id: 'Cash on Delivery', name: 'Cash on Delivery', code: 'COD' }
  ];

  const selectedAddress = addresses.find(addr => addr.id === selectedAddressId);
  const isContinueEnabled = selectedAddressId && selectedPayment && cart.length > 0;

  return (
    <div className="checkout-page">
      <h1 style={{ marginBottom: '24px', color: 'var(--text-light)' }}>Checkout</h1>

      <div className="checkout-layout">
        {/* LEFT COLUMN: Address Selection / Management */}
        <div className="checkout-left-section">
          <h2 className="checkout-section-title">
            <MapPin size={20} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary-gold-dark)' }} />
            Shipping Address
          </h2>

          {!showForm ? (
            <div className="address-select-mode">
              <div className="addresses-list">
                {addresses.map((addr) => (
                  <div 
                    key={addr.id}
                    className={`address-card glass-panel ${selectedAddressId === addr.id ? 'address-card-selected' : ''}`}
                    onClick={() => selectAddress(addr.id)}
                  >
                    <div className="address-card-header">
                      <span className="address-name">{addr.name}</span>
                      {selectedAddressId === addr.id && (
                        <span className="address-badge">
                          <Check size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          Selected
                        </span>
                      )}
                    </div>
                    <div className="address-details">
                      <p>{addr.flat}, {addr.area}</p>
                      {addr.landmark && <p>Landmark: {addr.landmark}</p>}
                      <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                      <p style={{ marginTop: '8px' }}><strong>Phone:</strong> {addr.phone} | <strong>Email:</strong> {addr.email}</p>
                    </div>
                    <div className="address-card-actions">
                      <button 
                        type="button"
                        className="address-action-btn"
                        onClick={(e) => handleEditClick(addr, e)}
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                type="button" 
                className="btn-secondary" 
                onClick={handleAddNewClick}
                style={{ width: '100%', padding: '10px' }}
              >
                <Plus size={16} /> Add New Address
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '20px', color: 'var(--text-light)' }}>
                {isEditing ? 'Edit Address' : 'Add New Address'}
              </h3>
              
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input 
                    type="text" 
                    name="name" 
                    value={formState.name} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="John Doe"
                  />
                  {formErrors.name && <span style={styles.errorText}>{formErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input 
                    type="text" 
                    name="phone" 
                    value={formState.phone} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="10-digit number"
                  />
                  {formErrors.phone && <span style={styles.errorText}>{formErrors.phone}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Email Address *</label>
                  <input 
                    type="email" 
                    name="email" 
                    value={formState.email} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="john@example.com"
                  />
                  {formErrors.email && <span style={styles.errorText}>{formErrors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Country *</label>
                  <input 
                    type="text" 
                    name="country" 
                    value={formState.country} 
                    onChange={handleInputChange} 
                    className="form-input"
                  />
                  {formErrors.country && <span style={styles.errorText}>{formErrors.country}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Pincode *</label>
                  <input 
                    type="text" 
                    name="pincode" 
                    value={formState.pincode} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="6-digit ZIP code"
                  />
                  {formErrors.pincode && <span style={styles.errorText}>{formErrors.pincode}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Flat, House no., Building, Company, Apartment *</label>
                  <input 
                    type="text" 
                    name="flat" 
                    value={formState.flat} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="Flat 101, building name"
                  />
                  {formErrors.flat && <span style={styles.errorText}>{formErrors.flat}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Area, Street, Sector, Village *</label>
                  <input 
                    type="text" 
                    name="area" 
                    value={formState.area} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="Street name, locality"
                  />
                  {formErrors.area && <span style={styles.errorText}>{formErrors.area}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Landmark</label>
                  <input 
                    type="text" 
                    name="landmark" 
                    value={formState.landmark} 
                    onChange={handleInputChange} 
                    className="form-input"
                    placeholder="Optional landmark"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Town / City *</label>
                  <input 
                    type="text" 
                    name="city" 
                    value={formState.city} 
                    onChange={handleInputChange} 
                    className="form-input"
                  />
                  {formErrors.city && <span style={styles.errorText}>{formErrors.city}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input 
                    type="text" 
                    name="state" 
                    value={formState.state} 
                    onChange={handleInputChange} 
                    className="form-input"
                  />
                  {formErrors.state && <span style={styles.errorText}>{formErrors.state}</span>}
                </div>
              </div>

              <div style={styles.formActions}>
                <button type="submit" className="btn-primary">
                  Use this address
                </button>
                {addresses.length > 0 && (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={handleCancelClick}
                    style={{ border: 'none', background: 'none' }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: Payment Method Selection */}
        <div className="checkout-right-section">
          <h2 className="checkout-section-title">
            <CreditCard size={20} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary-gold-dark)' }} />
            Payment Method
          </h2>

          <div className="payment-methods-list" style={{ marginBottom: '30px' }}>
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className={`payment-card ${selectedPayment === method.id ? 'payment-card-selected' : ''}`}
                onClick={() => selectPayment(method.id)}
              >
                <div className="payment-radio"></div>
                <div className="payment-logo">{method.code}</div>
                <span className="payment-name">{method.name}</span>
              </div>
            ))}
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '16px', color: 'var(--text-light)' }}>Review Progress</h3>
            
            <div style={styles.summaryBullet}>
              <Check size={16} color={selectedAddressId ? 'var(--accent-teal)' : '#a0aec0'} />
              <span style={{ color: selectedAddressId ? 'var(--text-light)' : 'var(--text-muted)' }}>
                {selectedAddressId ? `Address: ${selectedAddress?.name || 'Selected'}` : 'Select a shipping address'}
              </span>
            </div>

            <div style={styles.summaryBullet}>
              <Check size={16} color={selectedPayment ? 'var(--accent-teal)' : '#a0aec0'} />
              <span style={{ color: selectedPayment ? 'var(--text-light)' : 'var(--text-muted)' }}>
                {selectedPayment ? `Payment Method: ${selectedPayment}` : 'Select a payment method'}
              </span>
            </div>

            <button
              type="button"
              className="btn-primary"
              disabled={!isContinueEnabled}
              onClick={() => navigate('/order-preview')}
              style={{ width: '100%', marginTop: '24px', padding: '14px', borderRadius: '30px' }}
            >
              Continue to Review <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  errorText: {
    fontSize: '0.75rem',
    color: 'var(--accent-red)',
    marginTop: '4px'
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '24px'
  },
  summaryBullet: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.9rem',
    marginBottom: '10px'
  }
};

export default Checkout;
