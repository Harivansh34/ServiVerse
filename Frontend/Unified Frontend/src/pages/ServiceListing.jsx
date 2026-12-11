
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getServices } from "../services/api";

function ServiceListing() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchServices() {
      try {
        setLoading(true);
        setError("");

        const result = await getServices();

        if (active) {
          setServices(
            Array.isArray(result?.services) ? result.services : []
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load services.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchServices();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        services.map((service) => service.category).filter(Boolean)
      ),
    ],
    [services]
  );

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesCategory =
        category === "All" || service.category === category;

      const matchesSearch =
        service.name?.toLowerCase().includes(term) ||
        service.description?.toLowerCase().includes(term) ||
        service.category?.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [services, search, category]);

  return (
    <div className="professional-services-page">
      <style>{`
        .professional-services-page {
          width: 100%;
          min-height: 100vh;
          background: #f8fafc;
          color: #172033;
          font-family: inherit;
          padding-bottom: 70px;
        }

        .professional-services-page * {
          box-sizing: border-box;
        }

        /* Hero section */
        .professional-services-hero {
          width: 100%;
          background: #ffffff;
          padding: 76px 7% 68px;
          border-bottom: 1px solid #edf0f4;
        }

        .professional-services-hero-inner {
          max-width: 1320px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
        }

        .professional-services-intro {
          max-width: 720px;
        }

        .professional-services-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #2563eb;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.7px;
          text-transform: uppercase;
          margin-bottom: 18px;
        }

        .professional-services-eyebrow::before {
          content: "";
          width: 25px;
          height: 2px;
          background: #2563eb;
          border-radius: 5px;
        }

        .professional-services-hero h1 {
          margin: 0;
          color: #111827;
          font-size: clamp(36px, 5vw, 58px);
          line-height: 1.12;
          font-weight: 800;
          letter-spacing: -1.9px;
        }

        .professional-services-hero p {
          margin: 19px 0 0;
          color: #64748b;
          font-size: 16px;
          line-height: 1.8;
          max-width: 590px;
        }

        .professional-services-trust {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 14px;
          background: #f8fafc;
          border: 1px solid #e8edf5;
          padding: 19px 23px;
          border-radius: 14px;
        }

        .professional-trust-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #eaf1ff;
          color: #2563eb;
          font-size: 22px;
        }

        .professional-trust-text strong {
          display: block;
          color: #1e293b;
          font-size: 14px;
          font-weight: 800;
        }

        .professional-trust-text span {
          display: block;
          margin-top: 4px;
          color: #64748b;
          font-size: 12px;
        }

        /* Main services section */
        .professional-services-main {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
          padding: 55px 5% 0;
        }

        .professional-services-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 28px;
        }

        .professional-services-section-heading h2 {
          margin: 0;
          color: #172033;
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .professional-services-section-heading p {
          margin: 8px 0 0;
          color: #718096;
          font-size: 14px;
          line-height: 1.6;
        }

        .professional-services-total {
          flex-shrink: 0;
          padding: 9px 15px;
          border-radius: 30px;
          background: #eaf1ff;
          color: #2457c5;
          font-size: 13px;
          font-weight: 700;
        }

        /* Search and filters */
        .professional-services-toolbar {
          display: flex;
          align-items: center;
          gap: 14px;
          width: 100%;
          padding: 17px;
          margin-bottom: 30px;
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 15px;
          box-shadow: 0 3px 12px rgba(15, 23, 42, 0.025);
        }

        .professional-services-search {
          flex: 1;
          position: relative;
          min-width: 0;
        }

        .professional-services-search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 19px;
          pointer-events: none;
        }

        .professional-services-search input,
        .professional-services-toolbar select {
          width: 100%;
          height: 49px;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          background: #ffffff;
          color: #334155;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .professional-services-search input {
          padding: 0 16px 0 46px;
        }

        .professional-services-toolbar select {
          max-width: 225px;
          padding: 0 35px 0 14px;
          cursor: pointer;
        }

        .professional-services-search input:focus,
        .professional-services-toolbar select:focus {
          border-color: #6b93ed;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.09);
        }

        .professional-services-search input::placeholder {
          color: #a0aaba;
        }

        /* Service cards */
        .professional-services-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }

        .professional-service-card {
          min-width: 0;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 15px;
          box-shadow: 0 4px 15px rgba(15, 23, 42, 0.035);
          transition: transform 0.25s ease, box-shadow 0.25s ease,
            border-color 0.25s ease;
        }

        .professional-service-card:hover {
          transform: translateY(-5px);
          border-color: #d5e1f7;
          box-shadow: 0 14px 30px rgba(15, 23, 42, 0.085);
        }

        .professional-service-image {
          width: 100%;
          height: 190px;
          display: block;
          object-fit: cover;
          background: #edf2f8;
        }

        .professional-service-placeholder {
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #eaf1ff, #f3f6fc);
          color: #2563eb;
        }

        .professional-service-placeholder span {
          width: 66px;
          height: 66px;
          display: grid;
          place-items: center;
          border-radius: 18px;
          background: #ffffff;
          box-shadow: 0 5px 18px rgba(37, 99, 235, 0.09);
          font-size: 29px;
          font-weight: 800;
        }

        .professional-service-content {
          padding: 22px;
        }

        .professional-service-category {
          display: inline-flex;
          align-items: center;
          padding: 6px 11px;
          background: #eff5ff;
          color: #285ac0;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .professional-service-content h3 {
          margin: 15px 0 9px;
          color: #172033;
          font-size: 20px;
          line-height: 1.35;
          font-weight: 800;
        }

        .professional-service-content p {
          min-height: 48px;
          margin: 0;
          color: #718096;
          font-size: 13px;
          line-height: 1.75;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .professional-service-divider {
          height: 1px;
          background: #edf0f4;
          margin: 20px 0 17px;
        }

        .professional-service-button {
          width: 100%;
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 11px 16px;
          border: 0;
          border-radius: 9px;
          background: #2563eb;
          color: #ffffff;
          font-family: inherit;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .professional-service-button:hover {
          background: #1d4ed8;
          transform: translateY(-1px);
        }

        .professional-service-button span {
          font-size: 17px;
          transition: transform 0.2s ease;
        }

        .professional-service-button:hover span {
          transform: translateX(3px);
        }

        /* Loading, error and empty states */
        .professional-services-message {
          width: 100%;
          padding: 55px 20px;
          text-align: center;
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 15px;
        }

        .professional-services-message h3 {
          margin: 0 0 9px;
          color: #1e293b;
          font-size: 19px;
        }

        .professional-services-message p {
          margin: 0;
          color: #718096;
          font-size: 14px;
          line-height: 1.7;
        }

        .professional-services-retry {
          margin-top: 17px;
          padding: 11px 22px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }

        .professional-services-skeleton {
          height: 370px;
          border-radius: 15px;
          background: linear-gradient(
            90deg,
            #edf1f6 25%,
            #f7f9fc 50%,
            #edf1f6 75%
          );
          background-size: 200% 100%;
          animation: professional-services-shimmer 1.5s infinite;
        }

        @keyframes professional-services-shimmer {
          to {
            background-position: -200% 0;
          }
        }

        @media (max-width: 1050px) {
          .professional-services-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .professional-services-hero {
            padding-left: 5%;
            padding-right: 5%;
          }
        }

        @media (max-width: 700px) {
          .professional-services-hero {
            padding: 48px 22px;
          }

          .professional-services-hero-inner {
            align-items: flex-start;
            flex-direction: column;
            gap: 25px;
          }

          .professional-services-hero h1 {
            font-size: 39px;
            letter-spacing: -1.2px;
          }

          .professional-services-hero p {
            font-size: 14px;
          }

          .professional-services-main {
            padding: 38px 18px 0;
          }

          .professional-services-section-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 13px;
          }

          .professional-services-section-heading h2 {
            font-size: 25px;
          }

          .professional-services-toolbar {
            align-items: stretch;
            flex-direction: column;
            padding: 13px;
          }

          .professional-services-toolbar select {
            max-width: none;
          }
        }

        @media (max-width: 520px) {
          .professional-services-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .professional-service-image {
            height: 180px;
          }

          .professional-services-hero h1 {
            font-size: 34px;
          }

          .professional-services-trust {
            width: 100%;
          }
        }
      `}</style>

      <section className="professional-services-hero">
        <div className="professional-services-hero-inner">
          <div className="professional-services-intro">
            <span className="professional-services-eyebrow">
              EXPLORE LOCAL SERVICES
            </span>

            <h1>Find the Right Service for Every Need</h1>

            <p>
              From everyday home maintenance to professional assistance,
              discover reliable local services and connect with the right
              professionals through ServiVerse.
            </p>
          </div>

          <div className="professional-services-trust">
            <div className="professional-trust-icon">✓</div>
            <div className="professional-trust-text">
              <strong>Find the Right Professional</strong>
              <span>Explore services in one place</span>
            </div>
          </div>
        </div>
      </section>

      <main className="professional-services-main">
        <div className="professional-services-section-heading">
          <div>
            <h2>Available Services</h2>
            <p>
              Browse our services and choose the one that suits your needs.
            </p>
          </div>

          <span className="professional-services-total">
            {services.length} Services Available
          </span>
        </div>

        <div className="professional-services-toolbar">
          <div className="professional-services-search">
            <span className="professional-services-search-icon">⌕</span>
            <input
              type="search"
              placeholder="Search for a service..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search services"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="professional-services-grid">
            {[1, 2, 3].map((item) => (
              <div
                className="professional-services-skeleton"
                key={item}
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="professional-services-message">
            <h3>Unable to load services</h3>
            <p>{error}</p>
            <button
              className="professional-services-retry"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredServices.length === 0 && (
          <div className="professional-services-message">
            <h3>
              {services.length === 0
                ? "No services available"
                : "No matching services found"}
            </h3>
            <p>
              {services.length === 0
                ? "Services will appear here when they become available."
                : "Try another search term or select a different category."}
            </p>
          </div>
        )}

        {!loading && !error && filteredServices.length > 0 && (
          <div className="professional-services-grid">
            {filteredServices.map((service) => (
              <article
                className="professional-service-card"
                key={service._id}
              >
                {service.image ? (
                  <img
                    className="professional-service-image"
                    src={service.image}
                    alt={service.name}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="professional-service-image professional-service-placeholder">
                    <span>
                      {service.name?.charAt(0)?.toUpperCase() || "S"}
                    </span>
                  </div>
                )}

                <div className="professional-service-content">
                  <span className="professional-service-category">
                    {service.category || "General Service"}
                  </span>

                  <h3>{service.name}</h3>

                  <p>
                    {service.description ||
                      "Explore this service and find the right professional for your needs."}
                  </p>

                  <div className="professional-service-divider" />

                  <button
                    className="professional-service-button"
                    onClick={() =>
                      navigate(
                        `/providers?serviceId=${encodeURIComponent(
                          service._id
                        )}`
                      )
                    }
                  >
                    View Providers
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default ServiceListing;
