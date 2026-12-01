import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

const Contact = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    feedback: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(null);

  const faqs = [
    {
      question: "How do I store my crackers safely?",
      answer: "Store crackers in a cool, dry place away from children, open flames, and direct sunlight. Keep them inside moisture-resistant boxes."
    },
    {
      question: "Do you deliver to all locations in India?",
      answer: "Yes, we ship premium Sivakasi crackers across all major towns and cities in India through certified safe logistics partners."
    },
    {
      question: "Are these crackers eco-friendly?",
      answer: "Absolutely! All our crackers follow low-emission, eco-friendly green formulas certified by CSIR-NEERI."
    },
    {
      question: "What is your refund/replacement policy?",
      answer: "Due to the explosive nature of fireworks, we do not accept returns. If you receive damaged items, please contact support with photos within 24 hours of delivery."
    }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setFormState({
      name: '',
      email: '',
      phone: '',
      address: '',
      feedback: ''
    });
  };

  const toggleFaq = (idx) => {
    setOpenFaqIdx(openFaqIdx === idx ? null : idx);
  };

  // Dedicated success screen view
  if (isSubmitted) {
    return (
      <div className="contact-page container-limited" style={{ marginTop: '60px', marginBottom: '80px', display: 'flex', justifyContent: 'center' }}>
        <div className="glass-panel contact-success-card">
          <CheckCircle size={64} color="var(--accent-teal)" style={{ marginBottom: '20px' }} />
          <h1 style={{ fontSize: '2.2rem', marginBottom: '15px', color: '#1d1e2c', fontFamily: 'var(--font-header)', fontWeight: 800 }}>
            Feedback Submitted!
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '30px', maxWidth: '540px', lineHeight: '1.6', fontSize: '1.05rem' }}>
            Thank you for reaching out to FestiBlast. We have successfully received your feedback. Our team will review your message and connect with you shortly if needed. Have a wonderful and safe festive day!
          </p>
          <Link to="/" className="btn-primary" style={{ padding: '12px 30px', fontSize: '1rem', textTransform: 'none', borderRadius: '6px' }}>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-page container-limited" style={{ marginTop: '30px' }}>
      <h1 className="details-title" style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--primary-gold-dark)' }}>
        Contact Us
      </h1>

      <div className="contact-layout">
        {/* Left Column: Form Card */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', color: '#1d1e2c' }}>Send us your Feedback</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label htmlFor="name" style={styles.label}>Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-control"
                value={formState.name}
                onChange={handleInputChange}
                required
                style={{ borderRadius: '6px' }}
              />
            </div>

            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label htmlFor="email" style={styles.label}>Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  value={formState.email}
                  onChange={handleInputChange}
                  required
                  style={{ borderRadius: '6px' }}
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone" style={styles.label}>Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="form-control"
                  value={formState.phone}
                  onChange={handleInputChange}
                  required
                  style={{ borderRadius: '6px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address" style={styles.label}>Address</label>
              <input
                type="text"
                id="address"
                name="address"
                className="form-control"
                value={formState.address}
                onChange={handleInputChange}
                required
                style={{ borderRadius: '6px' }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="feedback" style={styles.label}>Your Feedback / Query</label>
              <textarea
                id="feedback"
                name="feedback"
                className="form-control"
                rows="4"
                value={formState.feedback}
                onChange={handleInputChange}
                required
                style={{ borderRadius: '6px', resize: 'vertical' }}
              ></textarea>
            </div>

            <button type="submit" className="btn-primary" style={{ borderRadius: '6px', marginTop: '10px' }}>
              Submit Feedback
            </button>
          </form>
        </div>

        {/* Right Column: Information & FAQs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Quick Contact Info */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#1d1e2c' }}>Store Information</h3>
            <div style={styles.infoRow}>
              <MapPin size={18} color="var(--primary-gold-dark)" />
              <div>
                <strong>FestiBlast Headquarters</strong>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '2px 0 0 0' }}>
                  Main Bazaar, Sivakasi, Tamil Nadu - 626123, India
                </p>
              </div>
            </div>
            <div style={styles.infoRow}>
              <Phone size={18} color="var(--primary-gold-dark)" />
              <div>
                <strong>Call Us</strong>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '2px 0 0 0' }}>
                  +91 98765 43210
                </p>
              </div>
            </div>
            <div style={styles.infoRow}>
              <Mail size={18} color="var(--primary-gold-dark)" />
              <div>
                <strong>Email Support</strong>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '2px 0 0 0' }}>
                  support@festiblast.com
                </p>
              </div>
            </div>
          </div>

          {/* FAQs Accordion */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: '#1d1e2c' }}>Frequently Asked Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {faqs.map((faq, idx) => (
                <div key={idx} className="accordion-section" style={{ borderBottom: idx === faqs.length - 1 ? 'none' : '1px solid rgba(0,0,0,0.06)', paddingBottom: '12px' }}>
                  <div
                    onClick={() => toggleFaq(idx)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      color: openFaqIdx === idx ? 'var(--primary-gold-dark)' : '#1d1e2c',
                      padding: '4px 0'
                    }}
                  >
                    <span>{faq.question}</span>
                    {openFaqIdx === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                  {openFaqIdx === idx && (
                    <div style={{ marginTop: '8px', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  label: {
    fontSize: '0.85rem',
    fontWeight: '200',
    color: '#495057',
    marginBottom: '5px',
    display: 'block',
    height:'10px',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    lineHeight: '1.4'
  }
};

export default Contact;
