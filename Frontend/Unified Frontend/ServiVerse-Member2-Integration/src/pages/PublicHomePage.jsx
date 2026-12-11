import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicFooter from '../components/PublicFooter';
import PublicNavbar from '../components/PublicNavbar';

const services = [
  { name: 'Plumbing', icon: '🔧', color: 'icon-blue' },
  { name: 'Electrician', icon: '⚡', color: 'icon-yellow' },
  { name: 'Cleaning', icon: '🧹', color: 'icon-cyan' },
  { name: 'Painting', icon: '🖌️', color: 'icon-pink' },
  { name: 'AC Repair', icon: '❄️', color: 'icon-blue' },
];

export default function PublicHomePage() {
  const navigate = useNavigate();
  const [service, setService] = useState('');
  const [location, setLocation] = useState('');
  const [feedback, setFeedback] = useState('');
  const serviceInput = useRef(null);
  const locationInput = useRef(null);

  function handleSearch(event) {
    event.preventDefault();
    const requestedService = service.trim();
    if (!requestedService) {
      setFeedback('Please enter the service you need.');
      serviceInput.current?.focus();
      return;
    }
    const params = new URLSearchParams({ search: requestedService });
    if (location.trim()) params.set('location', location.trim());
    navigate(`/search?${params.toString()}`);
  }

  function selectService(name, event) {
    event.preventDefault();
    setService(name);
    document.querySelector('.hero')?.scrollIntoView({ behavior: 'smooth' });
    serviceInput.current?.focus({ preventScroll: true });
  }

  return (
    <div className="m2-public-site">
      <PublicNavbar activePage="home" />
      <main id="home">
        <section className="hero">
          <div className="hero-overlay" />
          <div className="hero-content">
            <h1>Find Trusted Local<br className="desktop-break" /> Service Providers</h1>
            <p>Book reliable professionals for your home and office needs.<br />Fast, easy and secure.</p>
            <form className="search-bar" id="serviceSearch" onSubmit={handleSearch}>
              <label>
                <span className="sr-only">Service</span>
                <input ref={serviceInput} id="serviceInput" type="text" placeholder="What service do you need?" value={service} onChange={(event) => setService(event.target.value)} />
              </label>
              <label className="location-field">
                <span className="location-icon" />
                <span className="sr-only">Location</span>
                <input ref={locationInput} id="locationInput" type="text" placeholder="Location (optional)" value={location} onChange={(event) => setLocation(event.target.value)} />
              </label>
              <button type="submit">Search</button>
            </form>
            <p className="search-feedback" id="searchFeedback" aria-live="polite">{feedback}</p>
          </div>
        </section>

        <section className="section-wrap" id="services">
          <div className="section-heading">
            <h2>Popular Services</h2>
            <Link to="/services" className="view-all">View All →</Link>
          </div>
          <div className="service-grid" id="all-services">
            {services.map(({ name, icon, color }) => (
              <a href="#home" className="service-card" key={name} onClick={(event) => selectService(name, event)}>
                <span className={`service-icon ${color}`}>{icon}</span>
                <h3>{name}</h3>
                <p>Explore available providers</p>
              </a>
            ))}
          </div>
        </section>

        <section className="placeholder-section" id="providers">
          <h2>Service Providers</h2>
          <p>Explore provider profiles, services and customer reviews.</p>
          <Link to="/providers" className="provider-profile-card">
            <span className="provider-card-profession">SERVIVERSE PROVIDER DIRECTORY</span>
            <strong>Find a professional for your needs</strong>
            <span className="provider-card-location">Browse available service providers</span>
            <span className="provider-card-link">Browse Providers →</span>
          </Link>
        </section>

        <section className="placeholder-section" id="about">
          <h2>About ServiVerse</h2>
          <p>Find and book reliable local service providers with ease.</p>
          <Link to="/about" className="provider-card-link">Learn more about us →</Link>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
