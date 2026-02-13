import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.grid}>
          <div style={styles.col}>
            <h3 style={styles.brand}>
              <span>🏠</span> Nyumba
            </h3>
            <p style={styles.desc}>
              Kenya's trusted real estate marketplace. Find your perfect home across Nairobi County
              and the greater metropolitan area.
            </p>
          </div>

          <div style={styles.col}>
            <h4 style={styles.heading}>Quick Links</h4>
            <Link to="/" style={styles.link}>Home</Link>
            <Link to="/search" style={styles.link}>Search Properties</Link>
            <Link to="/register-landlord" style={styles.link}>List Your Property</Link>
            <Link to="/login" style={styles.link}>Login</Link>
          </div>

          <div style={styles.col}>
            <h4 style={styles.heading}>Popular Areas</h4>
            <span style={styles.text}>Westlands</span>
            <span style={styles.text}>Kilimani</span>
            <span style={styles.text}>Karen</span>
            <span style={styles.text}>Kileleshwa</span>
            <span style={styles.text}>Lavington</span>
          </div>

          <div style={styles.col}>
            <h4 style={styles.heading}>Contact</h4>
            <span style={styles.text}>info@nyumba.co.ke</span>
            <span style={styles.text}>+254 700 000 000</span>
            <span style={styles.text}>Nairobi, Kenya</span>
          </div>
        </div>

        <div style={styles.bottom}>
          <p style={styles.copy}>
            &copy; {new Date().getFullYear()} Nyumba. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    background: '#0f0f23',
    color: '#aaa',
    padding: '48px 20px 24px',
    marginTop: 'auto',
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 32,
    marginBottom: 32,
  },
  col: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  brand: {
    color: '#e94560',
    fontSize: 20,
    fontWeight: 700,
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  desc: {
    fontSize: 13,
    lineHeight: 1.6,
    margin: 0,
  },
  heading: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 600,
    margin: '0 0 4px',
  },
  link: {
    color: '#aaa',
    textDecoration: 'none',
    fontSize: 13,
    transition: 'color 0.2s',
  },
  text: {
    fontSize: 13,
  },
  bottom: {
    borderTop: '1px solid #222',
    paddingTop: 20,
    textAlign: 'center',
  },
  copy: {
    fontSize: 13,
    margin: 0,
  },
};
