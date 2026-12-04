
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();

  const [formState, setFormState] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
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

    if (!formState.email.trim()) {
      tempErrors.email = 'Email Address is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(formState.email.trim())) {
        tempErrors.email = 'Enter a valid email address';
      }
    }

    if (!formState.password) {
      tempErrors.password = 'Password is required';
    }

    setErrors(tempErrors);

    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await API.post('/api/customers/login', {
        email: formState.email.trim(),
        password: formState.password
      });

      if (response.status === 200) {
        const customerData = response.data.customer;

        // Update customer session state
        onLogin(customerData);

        // Redirect to Home
        navigate('/');
      }

    } catch (err) {
      console.error('Login error:', err);

      if (err.response && err.response.status === 401) {
        setApiError('Invalid Email or Password');
      } else {
        setApiError(
          err.response?.data?.message ||
          'An error occurred during login. Please try again.'
        );
      }

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="container-limited"
      style={{ marginTop: '60px', marginBottom: '80px' }}
    >
      <h1
        className="details-title"
        style={{
          textAlign: 'center',
          marginBottom: '30px',
          color: 'var(--primary-gold-dark)'
        }}
      >
        FestiBlast Login
      </h1>

      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        <div className="glass-panel" style={{ padding: '35px' }}>

          <h2
            style={{
              fontSize: '1.4rem',
              marginBottom: '24px',
              color: '#1d1e2c',
              fontWeight: 700
            }}
          >
            Customer Sign In
          </h2>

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
                fontSize: '0.95rem',
                textAlign: 'center'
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
              gap: '18px'
            }}
          >

            {/* Email Address */}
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
                disabled={isSubmitting}
                required
              />

              {errors.email && (
                <span style={styles.errorText}>
                  {errors.email}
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
                placeholder="Enter password"
                disabled={isSubmitting}
                required
              />

              {errors.password && (
                <span style={styles.errorText}>
                  {errors.password}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{
                borderRadius: '6px',
                marginTop: '10px',
                padding: '12px',
                fontSize: '1rem',
                justifyContent: 'center',
                textTransform: 'none',
                width: '100%'
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Logging In...' : 'Login'}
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
              Don't have an account?{' '}
            </span>

            <Link
              to="/register"
              style={{
                color: 'var(--primary-gold-dark)',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              Register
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

export default Login;
