
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../public-styles/serviverse-global-navbar.css';

export default function PublicNavbar({ activePage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

  const dashboardPath =
    user?.role === 'customer'
      ? '/customer/dashboard'
      : user?.role === 'provider'
        ? '/provider'
        : user?.role === 'admin'
          ? '/admin'
          : '/dashboard';

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate('/', { replace: true });
  };

  const navClass = (page) =>
    activePage === page ? 'active' : undefined;

  const navCurrent = (page) =>
    activePage === page ? 'page' : undefined;

  return (
    <header className="navbar">
      <Link
        to="/"
        className="brand"
        onClick={closeMenu}
        aria-label="ServiVerse home"
      >
        <img
          src={`${import.meta.env.BASE_URL}serviverse-logo.svg`}
          alt="ServiVerse"
          className="public-brand-logo"
        />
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

      <nav
        className={`nav-links${menuOpen ? ' open' : ''}`}
        id="publicNavLinks"
        aria-label="Main navigation"
      >
        <Link
          to="/"
          className={navClass('home')}
          aria-current={navCurrent('home')}
          onClick={closeMenu}
        >
          Home
        </Link>

        <Link
          to="/services"
          className={navClass('services')}
          aria-current={navCurrent('services')}
          onClick={closeMenu}
        >
          Services
        </Link>

        <Link
          to="/providers"
          className={navClass('providers')}
          aria-current={navCurrent('providers')}
          onClick={closeMenu}
        >
          Providers
        </Link>

        <Link
          to="/about"
          className={navClass('about')}
          aria-current={navCurrent('about')}
          onClick={closeMenu}
        >
          About
        </Link>

        <Link
          to="/contact"
          className={navClass('contact')}
          aria-current={navCurrent('contact')}
          onClick={closeMenu}
        >
          Contact
        </Link>
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <Link
              to={dashboardPath}
              className="btn"
              onClick={closeMenu}
            >
              Dashboard
            </Link>

            <button
              type="button"
              className="btn btn-register"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={`btn${activePage === 'login' ? ' active' : ''}`}
              onClick={closeMenu}
            >
              Login
            </Link>

            <Link
              to="/register"
              className={`btn btn-register${activePage === 'register' ? ' active' : ''}`}
              onClick={closeMenu}
            >
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
