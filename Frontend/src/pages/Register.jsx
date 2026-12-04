
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

const Register = () => {
  const navigate = useNavigate();

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormState((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }

    setApiError('');
  };

  const validateForm = () => {
    const tempErrors = {};

    // 1. All fields required
    if (!formState.fullName.trim()) {
      tempErrors.fullName = 'Full Name is required';
    }

    if (!formState.email.trim()) {
      tempErrors.email = 'Email is required';
    }

    if (!formState.phone.trim()) {
      tempErrors.phone = 'Phone Number is required';
    }

    if (!formState.address.trim()) {
      tempErrors.address = 'Address is required';
    }

    if (!formState.password) {
      tempErrors.password = 'Password is required';
    }

    if (!formState.confirmPassword) {
      tempErrors.confirmPassword = 'Confirm Password is required';
    }

    // 2. Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      formState.email.trim() &&
      !emailRegex.test(formState.email.trim())
    ) {
      tempErrors.email = 'Enter a valid email address';
    }

    // 3. Phone validation
    const phoneRegex = /^\d+$/;

    if (
      formState.phone.trim() &&
      !phoneRegex.test(formState.phone.trim())
    ) {
      tempErrors.phone = 'Phone number must contain only digits';
    }

    // 4. Password minimum 6 characters
    if (formState.password && formState.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }

    // 5. Password matching
    if (
      formState.password &&
      formState.confirmPassword &&
      formState.password !== formState.confirmPassword
    ) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(tempErrors);

    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setApiError('');
    setApiSuccess('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await API.post('/api/customers/register', {
        fullName: formState.fullName,
        email: formState.email,
        phone: formState.phone,
        address: formState.address,
        password: formState.password
      });

      if (response.status === 201) {
        setApiSuccess('Registration Successful');

        // Automatically redirect after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }

    } catch (err) {
      console.error('Registration failed:', err);

      if (err.response && err.response.status === 409) {
        setApiError('Email already exists');
      } else {
        setApiError(
          err.response?.data?.message ||
          'An error occurred during registration. Please try again.'
        );
      }

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="container-limited"
      style={{ marginTop: '40px', marginBottom: '60px' }}
    >
      <h1
        className="details-title"
        style={{
          textAlign: 'center',
          marginBottom: '30px',
          color: 'var(--primary-gold-dark)'
        }}
      >
        Register Account
      </h1>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="glass-panel" style={{ padding: '30px' }}>

          <h2
            style={{
              fontSize: '1.4rem',
              marginBottom: '24px',
              color: '#1d1e2c',
              fontWeight: 700
            }}
          >
            Create Customer Profile
          </h2>

          {apiSuccess && (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: 'rgba(6, 214, 160, 0.1)',
                border: '1px solid var(--accent-teal)',
                color: 'var(--accent-teal)',
                borderRadius: '6px',
                marginBottom: '20px',
                fontWeight: 600,
                fontSize: '0.95rem'
              }}
            >
              {apiSuccess} - Redirecting to Home page...
            </div>
          )}

          {apiError && (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: 'rgba(239, 71, 111, 0.1)',
                border: '1px solid var(--accent-red)',
                color: 'var(--accent-red)',
                borderRadius: '6px',
                marginBottom: '20px',
                fontWeight: 600,
                fontSize: '0.95rem'
              }}
            >
              {apiError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >

            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>
                Full Name *
              </label>

              <input
                type="text"
                name="fullName"
                value={formState.fullName}
                onChange={handleInputChange}
                className="form-input"
                placeholder="John Doe"
                disabled={isSubmitting || !!apiSuccess}
              />

              {errors.fullName && (
                <span style={styles.errorText}>
                  {errors.fullName}
                </span>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>
                Email Address *
              </label>

              <input
                type="email"
                name="email"
                value={formState.email}
                onChange={handleInputChange}
                className="form-input"
                placeholder="john@example.com"
                disabled={isSubmitting || !!apiSuccess}
              />

              {errors.email && (
                <span style={styles.errorText}>
                  {errors.email}
                </span>
              )}
            </div>

            {/* Phone Number */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>
                Phone Number *
              </label>

              <input
                type="text"
                name="phone"
                value={formState.phone}
                onChange={handleInputChange}
                className="form-input"
                placeholder="9876543210"
                disabled={isSubmitting || !!apiSuccess}
              />

              {errors.phone && (
                <span style={styles.errorText}>
                  {errors.phone}
                </span>
              )}
            </div>

            {/* Address */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>
                Address *
              </label>

              <input
                type="text"
                name="address"
                value={formState.address}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter your complete address"
                disabled={isSubmitting || !!apiSuccess}
              />

              {errors.address && (
                <span style={styles.errorText}>
                  {errors.address}
                </span>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>
                Password *
              </label>

              <input
                type="password"
                name="password"
                value={formState.password}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Minimum 6 characters"
                disabled={isSubmitting || !!apiSuccess}
              />

              {errors.password && (
                <span style={styles.errorText}>
                  {errors.password}
                </span>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>
                Confirm Password *
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={formState.confirmPassword}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Re-enter password"
                disabled={isSubmitting || !!apiSuccess}
              />

              {errors.confirmPassword && (
                <span style={styles.errorText}>
                  {errors.confirmPassword}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{
                borderRadius: '6px',
                marginTop: '15px',
                padding: '12px',
                fontSize: '1rem',
                justifyContent: 'center',
                textTransform: 'none'
              }}
              disabled={isSubmitting || !!apiSuccess}
            >
              {isSubmitting ? 'Registering...' : 'Register'}
            </button>

          </form>

          <div
            style={{
              marginTop: '24px',
              textAlign: 'center',
              fontSize: '0.9rem'
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>
              Already have an account?{' '}
            </span>

            <Link
              to="/login"
              style={{
                color: 'var(--primary-gold-dark)',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              Login
            </Link>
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
    marginTop: '4px',
    fontWeight: 500
  }
};

export default Register;
