import aboutUsImg from '../assets/images/about_us.png';

const About = () => {
  return (
    <div className="about-page container-limited" style={{ marginTop: '30px', marginBottom: '80px' }}>
      <h1 className="details-title" style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--primary-gold-dark)' }}>
        About Us
      </h1>
      
      <div className="about-layout">
        {/* Left Layered Details Card */}
        <div className="about-details-card glass-panel">
          <h3 style={{ fontSize: '1.4rem', color: '#1d1e2c', marginBottom: '12px' }}>FestiBlast Fireworks</h3>
          <p style={{ color: '#495057', lineHeight: '1.6', fontSize: '0.95rem' }}>
            Founded with a passion to illuminate your festive celebrations, <strong>FestiBlast</strong> is India's leading online firecracker store. 
            We deliver premium, safety-tested, and eco-friendly crackers sourced directly from the finest manufacturers in Sivakasi.
          </p>
          <p style={{ color: '#495057', lineHeight: '1.6', fontSize: '0.95rem', marginTop: '10px' }}>
            Our mission is to combine the age-old magic of light and sound with modern convenience, bringing joy, laughter, and dazzling memories to your family gatherings. 
            We commit to absolute transparency, fast delivery, and supporting eco-friendly green fireworks solutions.
          </p>
        </div>

        {/* Right Image Section */}
        <div className="about-image-wrapper glass-panel">
          <img 
            src={aboutUsImg} 
            alt="Traditional Diwali decorated doorway" 
            className="about-img" 
          />
        </div>
      </div>
    </div>
  );
};

export default About;
