import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isLandlord, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>🏠</span>
          <span style={styles.logoText}>Nyumba</span>
        </Link>

        <button style={styles.menuBtn} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '✕' : '☰'}
        </button>

        <div style={{ ...styles.links, ...(menuOpen ? styles.linksOpen : {}) }}>
          <Link to="/" style={styles.link} onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link to="/search" style={styles.link} onClick={() => setMenuOpen(false)}>
            Search
          </Link>

          {isAuthenticated ? (
            <>
              {isLandlord && (
                <Link to="/dashboard" style={styles.link} onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" style={styles.link} onClick={() => setMenuOpen(false)}>
                  Admin
                </Link>
              )}
              <div style={styles.userSection}>
                <span style={styles.userName}>{user?.name}</span>
                <button onClick={handleLogout} style={styles.logoutBtn}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div style={styles.authLinks}>
              <Link to="/login" style={styles.loginBtn} onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" style={styles.registerBtn} onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: '#1a1a2e',
    padding: '0 20px',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    position: 'relative',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textDecoration: 'none',
    color: '#fff',
  },
  logoIcon: { fontSize: 28 },
  logoText: {
    fontSize: 22,
    fontWeight: 700,
    color: '#e94560',
    letterSpacing: 1,
  },
  menuBtn: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: 24,
    cursor: 'pointer',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: 24,
  },
  linksOpen: {},
  link: {
    color: '#ccc',
    textDecoration: 'none',
    fontSize: 15,
    fontWeight: 500,
    transition: 'color 0.2s',
  },
  authLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  loginBtn: {
    color: '#e94560',
    textDecoration: 'none',
    fontSize: 15,
    fontWeight: 600,
  },
  registerBtn: {
    background: '#e94560',
    color: '#fff',
    textDecoration: 'none',
    padding: '8px 20px',
    borderRadius: 6,
    fontSize: 14,
    fontWeight: 600,
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  userName: {
    color: '#aaa',
    fontSize: 14,
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #e94560',
    color: '#e94560',
    padding: '6px 16px',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
  },
};

// Responsive styles via media query workaround
if (typeof window !== 'undefined' && window.innerWidth < 768) {
  styles.menuBtn.display = 'block';
  styles.links.display = 'none';
  styles.links.flexDirection = 'column';
  styles.links.position = 'absolute';
  styles.links.top = 64;
  styles.links.left = -20;
  styles.links.right = -20;
  styles.links.background = '#1a1a2e';
  styles.links.padding = '20px';
  styles.links.gap = '16px';
  styles.linksOpen.display = 'flex';
}
