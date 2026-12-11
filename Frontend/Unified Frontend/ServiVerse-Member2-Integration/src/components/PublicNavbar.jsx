import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function PublicNavbar({ activePage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuToggle.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu} aria-label="ServiVerse home">
        <img src="/serviverse-logo.svg" alt="ServiVerse" className="public-brand-logo" />
      </Link>

      <button
        ref={menuToggle}
        className="menu-toggle"
        aria-label="Toggle menu"
        aria-controls="publicNavLinks"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((current) => !current)}
      >
        ☰
      </button>

      <nav className={`nav-links${menuOpen ? ' open' : ''}`} id="publicNavLinks" aria-label="Main navigation">
        <Link to="/" className={activePage === 'home' ? 'active' : undefined} onClick={closeMenu}>Home</Link>
        <Link to="/services" className={activePage === 'services' ? 'active' : undefined} onClick={closeMenu}>Services</Link>
        <Link to="/providers" onClick={closeMenu}>Providers</Link>
        <Link to="/about" className={activePage === 'about' ? 'active' : undefined} onClick={closeMenu}>About</Link>
        <Link to="/contact" className={activePage === 'contact' ? 'active' : undefined} onClick={closeMenu}>Contact</Link>
      </nav>

      <div className="nav-actions">
        <Link to="/login" className={`btn${activePage === 'login' ? ' active' : ''}`}>Login</Link>
        <Link to="/register" className={`btn btn-register${activePage === 'register' ? ' active' : ''}`}>Register</Link>
      </div>
    </header>
  );
}
