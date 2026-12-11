import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicFooter from '../components/PublicFooter';

import '../public-styles/member2-public.css';
import '../public-styles/serviverse-home.css';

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

  function handleSearch(event) {
    event.preventDefault();

    const requestedService = service.trim();

    if (!requestedService) {
      setFeedback('Please enter the service you need.');
      serviceInput.current?.focus();
      return;
    }

    const params = new URLSearchParams({
      search: requestedService,
    });

    if (location.trim()) {
      params.set('location', location.trim());
    }

    navigate(`/search?${params.toString()}`);
  }

  function selectService(name, event) {
    event.preventDefault();
    setService(name);
    setFeedback('');

    document.querySelector('.hero')?.scrollIntoView({
      behavior: 'smooth',
    });

    serviceInput.current?.focus({
      preventScroll: true,
    });
  }

  return (
    <div className="m2-public-site serviverse-home">

      <main id="home">
        {/* HERO SECTION */}
        <section className="hero">
          <div className="hero-overlay" />

          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" />
              YOUR LOCAL SERVICES, MADE SIMPLE
            </div>

            <h1>
              Your Home Deserves
              <br className="desktop-break" />
              <span className="hero-highlight">
                the Right Professionals.
              </span>
            </h1>

            <p>
              Discover trusted local service providers for your everyday
              needs. Find the right help and make booking simpler.
            </p>

            <form
              className="search-bar"
              id="serviceSearch"
              onSubmit={handleSearch}
            >
              <label className="service-search-field">
                <span className="search-field-icon">⌕</span>
                <span className="sr-only">Service</span>

                <input
                  ref={serviceInput}
                  id="serviceInput"
                  type="text"
                  placeholder="What service do you need?"
                  value={service}
                  onChange={(event) => {
                    setService(event.target.value);
                    setFeedback('');
                  }}
                />
              </label>

              <label className="location-field">
                <span className="location-icon" />
                <span className="sr-only">Location</span>

                <input
                  id="locationInput"
                  type="text"
                  placeholder="Enter your location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </label>

              <button type="submit">
                Search Services
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <p
              className="search-feedback"
              id="searchFeedback"
              aria-live="polite"
            >
              {feedback}
            </p>

            <div className="hero-benefits">
              <span><i>✓</i> Easy service discovery</span>
              <span><i>✓</i> Convenient booking</span>
              <span><i>✓</i> Local professionals</span>
            </div>
          </div>

          <div className="hero-bottom-glow" />
        </section>

        {/* POPULAR SERVICES */}
        <section className="section-wrap" id="services">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">WHAT DO YOU NEED?</span>
              <h2>Explore Popular Services</h2>
              <p className="section-description">
                Find the right help for your home and everyday needs.
              </p>
            </div>

            <Link to="/services" className="view-all">
              Explore all services <span>→</span>
            </Link>
          </div>

          <div className="service-grid" id="all-services">
            {services.map(({ name, icon, color }) => (
              <a
                href="#home"
                className="service-card"
                key={name}
                onClick={(event) => selectService(name, event)}
              >
                <span className={`service-icon ${color}`}>
                  {icon}
                </span>

                <h3>{name}</h3>

                <p>Explore available providers</p>

                <span className="service-card-arrow">
                  Explore service <span>→</span>
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* PROVIDER SECTION */}
        <section className="provider-discovery" id="providers">
          <div className="provider-discovery-content">
            <span className="section-eyebrow">
              FOR EVERY SERVICE NEED
            </span>

            <h2>
              Find the right professional
              <span> for the job.</span>
            </h2>

            <p>
              Explore service provider profiles, discover the services
              they offer, and find professionals for your requirements.
            </p>

            <Link to="/providers" className="home-primary-button">
              Browse Providers <span>→</span>
            </Link>
          </div>

          <div className="provider-discovery-art" aria-hidden="true">
            <div className="provider-art-orbit orbit-one" />
            <div className="provider-art-orbit orbit-two" />

            <div className="provider-art-main">
              <span>✦</span>
              <strong>ServiVerse</strong>
              <small>Services. Simplified.</small>
            </div>

            <div className="provider-art-bubble bubble-one">🔧</div>
            <div className="provider-art-bubble bubble-two">⚡</div>
            <div className="provider-art-bubble bubble-three">🧹</div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="home-about" id="about">
          <span className="section-eyebrow">WELCOME TO SERVIVERSE</span>

          <h2>Everyday services, made simpler.</h2>

          <p>
            ServiVerse brings service discovery and booking together in
            one convenient platform, helping customers connect with
            local service professionals.
          </p>

          <Link to="/about" className="home-text-link">
            Learn more about ServiVerse <span>→</span>
          </Link>
        </section>
      </main>

      <PublicFooter className="serviverse-footer" />
    </div>
  );
}