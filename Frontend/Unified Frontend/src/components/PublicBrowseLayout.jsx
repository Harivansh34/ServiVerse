
import { Outlet, useLocation } from 'react-router-dom';
import PublicNavbar from './PublicNavbar';
import PublicFooter from './PublicFooter';
import '../public-styles/serviverse-public-navbar.css';

export default function PublicBrowseLayout() {
  const location = useLocation();

  const activePage = location.pathname.startsWith('/services') ||
    location.pathname.startsWith('/search')
    ? 'services'
    : 'providers';

  return (
    <div className="m2-public-site public-browse-site">
      <PublicNavbar activePage={activePage} />

      <main className="public-browse-content">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}
