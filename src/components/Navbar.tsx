import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const location = useLocation();
  const [] = useState(false);

  return (
    <nav style={styles.nav}>
      {/* Logo */}
      <Link to="/" style={styles.logo}>
        <div style={styles.logoIcon}>
          <span style={{ fontSize: 18, fontWeight: 900 }}>₿</span>
        </div>
        <span style={styles.logoText}>
          Crypto<span style={{ color: '#0090ff' }}>X</span>
        </span>
      </Link>

      {/* Desktop Links */}
      <div style={styles.links}>
        {[
          { label: 'Market', path: '/' },
          { label: 'Portfolio', path: '#' },
          { label: 'News', path: '#' },
        ].map(({ label, path }) => (
          <Link
            key={label}
            to={path}
            style={{
              ...styles.navLink,
              color:
                location.pathname === path
                  ? '#0090ff'
                  : '#8892a4',
              borderBottom:
                location.pathname === path
                  ? '2px solid #0090ff'
                  : '2px solid transparent',
            }}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Actions */}
      <div style={styles.actions}>
        <button style={styles.btnSecondary}>
          Connect Wallet
        </button>
        <button style={styles.btnPrimary}>
          Trade Now
        </button>
      </div>
    </nav>
  );
};

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 32px',
    height: 68,
    background: 'rgba(8, 11, 20, 0.92)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(20px)',
  },

  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
  },

  logoIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    background: 'linear-gradient(135deg, #0090ff, #0055cc)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    boxShadow: '0 0 20px rgba(0,144,255,0.3)',
  },

  logoText: {
    fontSize: 22,
    fontWeight: 800,
    color: '#f0f4ff',
    letterSpacing: '-0.5px',
  },

  links: {
    display: 'flex',
    gap: 4,
  },

  navLink: {
    padding: '6px 18px',
    paddingBottom: 4,
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    transition: 'all 0.2s',
  },

  actions: {
    display: 'flex',
    gap: 10,
  },

  btnSecondary: {
    padding: '8px 18px',
    background: 'rgba(0,144,255,0.08)',
    border: '1px solid rgba(0,144,255,0.25)',
    borderRadius: 8,
    color: '#0090ff',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  btnPrimary: {
    padding: '8px 20px',
    background: 'linear-gradient(135deg, #0090ff, #0055cc)',
    border: 'none',
    borderRadius: 8,
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 0 20px rgba(0,144,255,0.3)',
    transition: 'all 0.2s',
  },
};

export default Navbar;