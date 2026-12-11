import { Link } from "react-router-dom";
import PublicFooter from '../components/PublicFooter';
import PublicNavbar from '../components/PublicNavbar';


function AboutPage() {
  return (
    <div className="m2-public-site about-page">
      <PublicNavbar activePage="about" />
      <main>
        <section className="about-hero">
          <div className="about-hero-inner">
            <div className="about-hero-content">
              <span className="section-tag">ABOUT LOCALSERVICE</span>
              <h1>
                Good help, right around <span>the corner.</span>
              </h1>
              <p>
                We make it easier to find skilled local professionals,
                understand your options and get the help your home needs.
              </p>
              <div className="about-hero-actions">
                <a
                  href="/services"
                  className="about-button about-button-primary"
                >
                  Explore services
                </a>
                <a
                  href="#how-it-works"
                  className="about-button about-button-secondary"
                >
                  How it works
                </a>
              </div>
              <div className="about-hero-note">
                <span aria-hidden="true">✓</span> Local professionals.
                Straightforward booking.
              </div>
            </div>

            <div
              className="about-hero-visual"
              aria-label="ServiVerse connects people with trusted professionals"
            >
              <div className="hero-orbit hero-orbit-one" />
              <div className="hero-orbit hero-orbit-two" />
              <div className="hero-service-card">
                <div className="hero-card-top">
                  <span className="hero-status-dot" />
                  LOCAL HELP, MADE SIMPLE
                </div>
                <div className="hero-card-pin" aria-hidden="true">
                  📍
                </div>
                <h2>
                  Find the right person
                  <br />
                  for the job.
                </h2>
                <p>
                  From a quick repair to a home refresh, start with a
                  professional nearby.
                </p>
                <div className="hero-card-bottom">
                  <span>Trusted local providers</span>
                  <strong>★★★★★</strong>
                </div>
              </div>
              <div className="hero-float-card">
                <span className="hero-float-icon">✓</span>
                <span>
                  <strong>Peace of mind</strong>
                  <small>Profiles and reviews to explore</small>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="section-container about-story" id="our-story">
          <div className="story-visual" aria-hidden="true">
            <div className="story-visual-backdrop" />
            <div className="story-visual-card">
              <span className="story-visual-icon">🛠️</span>
              <div>
                <strong>Everyday jobs, handled.</strong>
                <span>Bringing customers and local talent together.</span>
              </div>
            </div>
            <div className="story-visual-stat">
              <strong>One simple place</strong>
              <span>to find local help</span>
            </div>
          </div>
          <div className="story-content">
            <span className="section-tag">OUR STORY</span>
            <h2>Making local expertise easier to find</h2>
            <p>
              Finding someone dependable for a repair or home project can take
              more time than the job itself. ServiVerse was created to make
              that first step simpler.
            </p>
            <p>
              We bring customers and skilled service providers together in one
              place, so people can explore services, compare provider profiles
              and reviews, and send a booking request with confidence.
            </p>
            <a className="text-link" href="/#providers">
              Meet local providers <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <section className="mission-section">
          <div className="section-container">
            <div className="section-intro">
              <span className="section-tag">WHAT GUIDES US</span>
              <h2>Built around better local connections</h2>
            </div>
            <div className="mission-grid">
              <article className="mission-card">
                <span className="mission-icon" aria-hidden="true">
                  🎯
                </span>
                <div>
                  <h3>Our Mission</h3>
                  <p>
                    Make trusted local services easier to discover and book,
                    while helping skilled professionals connect with the
                    people who need their work.
                  </p>
                </div>
              </article>
              <article className="mission-card">
                <span className="mission-icon" aria-hidden="true">
                  🌱
                </span>
                <div>
                  <h3>Our Vision</h3>
                  <p>
                    Build a community where every household can find reliable
                    help nearby and local service businesses have more room to
                    grow.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section-container why-section">
          <div className="section-heading-about">
            <span className="section-tag">WHY LOCALSERVICE</span>
            <h2>Confidence in every connection</h2>
            <p>
              Useful information and a simple process help you choose the
              right service for your needs.
            </p>
          </div>
          <div className="why-grid">
            <article className="why-card">
              <span className="why-icon" aria-hidden="true">✓</span>
              <h3>Local professionals</h3>
              <p>
                Explore service providers working in your area and find a good
                fit for the job.
              </p>
            </article>
            <article className="why-card">
              <span className="why-icon" aria-hidden="true">★</span>
              <h3>Profiles and reviews</h3>
              <p>
                Get to know providers through their profiles, experience and
                customer feedback.
              </p>
            </article>
            <article className="why-card">
              <span className="why-icon" aria-hidden="true">↗</span>
              <h3>Simple booking requests</h3>
              <p>
                Move from finding a service to contacting a provider in a few
                clear steps.
              </p>
            </article>
            <article className="why-card">
              <span className="why-icon" aria-hidden="true">₹</span>
              <h3>Clear service details</h3>
              <p>
                Review the available information before deciding who to contact
                for your work.
              </p>
            </article>
          </div>
        </section>

        <section className="services-section-about">
          <div className="section-container">
            <div className="section-heading-about">
              <span className="section-tag">SERVICES FOR YOUR HOME</span>
              <h2>One place for the jobs on your list</h2>
              <p>
                Explore a range of everyday home services and find
                professionals for the work you need done.
              </p>
            </div>
            <div className="about-services-grid">
              <a className="about-service-card" href="/services">
                <span className="about-service-icon">⚡</span>
                <h3>Electrician</h3>
                <p>Electrical work and repairs</p>
              </a>
              <a className="about-service-card" href="/services">
                <span className="about-service-icon">🔧</span>
                <h3>Plumber</h3>
                <p>Water and plumbing needs</p>
              </a>
              <a className="about-service-card" href="/services">
                <span className="about-service-icon">🪚</span>
                <h3>Carpenter</h3>
                <p>Woodwork and furniture</p>
              </a>
              <a className="about-service-card" href="/services">
                <span className="about-service-icon">🧹</span>
                <h3>Cleaning</h3>
                <p>A fresh, tidy home</p>
              </a>
              <a className="about-service-card" href="/services">
                <span className="about-service-icon">🖌️</span>
                <h3>Painting</h3>
                <p>Give your space a refresh</p>
              </a>
              <a className="about-service-card" href="/services">
                <span className="about-service-icon">🔌</span>
                <h3>Appliance Repair</h3>
                <p>Help with household appliances</p>
              </a>
            </div>
            <div className="services-browse">
              <a className="text-link" href="/services">
                Browse all services <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-container">
            <div className="section-heading-about">
              <span className="section-tag">HOW IT WORKS</span>
              <h2>Four steps to get things sorted</h2>
              <p>
                From finding a service to reaching out to a provider, the
                process is straightforward.
              </p>
            </div>
            <div className="steps-grid">
              <article className="step-card">
                <span className="step-number">01</span>
                <span className="step-icon" aria-hidden="true">⌕</span>
                <h3>Search for a service</h3>
                <p>Start with the type of work you need help with.</p>
              </article>
              <article className="step-card">
                <span className="step-number">02</span>
                <span className="step-icon" aria-hidden="true">♧</span>
                <h3>Explore providers</h3>
                <p>Browse local professionals who offer that service.</p>
              </article>
              <article className="step-card">
                <span className="step-number">03</span>
                <span className="step-icon" aria-hidden="true">★</span>
                <h3>Review their profiles</h3>
                <p>Learn about providers and read customer reviews.</p>
              </article>
              <article className="step-card">
                <span className="step-number">04</span>
                <span className="step-icon" aria-hidden="true">➤</span>
                <h3>Send a booking request</h3>
                <p>Contact the provider to get your service underway.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="benefits-section">
          <div className="section-container">
            <div className="section-heading-about">
              <span className="section-tag">A BETTER WAY TO CONNECT</span>
              <h2>Good for customers. Good for providers.</h2>
            </div>
            <div className="benefits-grid">
              <article className="benefit-card">
                <div className="benefit-heading">
                  <span className="benefit-icon" aria-hidden="true">🏠</span>
                  <div>
                    <span className="benefit-label">FOR CUSTOMERS</span>
                    <h3>Get help with less hassle</h3>
                  </div>
                </div>
                <ul>
                  <li>Find services for common home needs</li>
                  <li>Explore provider profiles and customer reviews</li>
                  <li>Send a booking request when you are ready</li>
                </ul>
                <a href="/services" className="text-link">
                  Find a service <span aria-hidden="true">→</span>
                </a>
              </article>
              <article className="benefit-card">
                <div className="benefit-heading">
                  <span className="benefit-icon" aria-hidden="true">🧰</span>
                  <div>
                    <span className="benefit-label">
                      FOR SERVICE PROVIDERS
                    </span>
                    <h3>Put your skills in view</h3>
                  </div>
                </div>
                <ul>
                  <li>Showcase your services and professional profile</li>
                  <li>Connect with customers looking for your skills</li>
                  <li>Build trust with clear information and reviews</li>
                </ul>
                <a href="/register" className="text-link">
                  Join ServiVerse <span aria-hidden="true">→</span>
                </a>
              </article>
            </div>
          </div>
        </section>

        <section className="about-cta">
          <div className="about-cta-inner">
            <span className="section-tag">READY WHEN YOU ARE</span>
            <h2>Your next home project starts with the right connection.</h2>
            <p>
              Explore local services and find a professional who can help.
            </p>
            <div className="about-cta-actions">
              <a
                href="/services"
                className="about-button about-button-light"
              >
                Explore services
              </a>
              <a href="/#providers" className="about-cta-link">
                Browse providers <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter className="about-footer">
        <span>© 2026 ServiVerse</span>
        <nav className="about-footer-links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <a href="/#providers">Providers</a>
          <Link to="/about" aria-current="page">
            About
          </Link>
          <a href="/login">Login</a>
          <a href="/register">Register</a>
        </nav>
        <span>Trusted help for your home and office.</span>
      </PublicFooter>
    </div>
  );
}

export default AboutPage;
