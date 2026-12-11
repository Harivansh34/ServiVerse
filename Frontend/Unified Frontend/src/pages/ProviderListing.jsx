
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import apiRequest, { getAssetUrl } from "../services/api";

function ProviderListing() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const serviceId = searchParams.get("serviceId");

  const [providers, setProviders] = useState([]);
  const [serviceName, setServiceName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("recommended");

  const handleBooking = (providerId, providerServiceId) => {
    const selectedServiceId = serviceId || providerServiceId;

    if (!selectedServiceId) {
      alert("This provider does not have a service assigned yet.");
      return;
    }

    const bookingUrl = `/booking?providerId=${encodeURIComponent(
      providerId
    )}&serviceId=${encodeURIComponent(selectedServiceId)}`;

    if (!user) {
      navigate("/login", {
        state: { from: bookingUrl },
      });
      return;
    }

    navigate(bookingUrl);
  };

  useEffect(() => {
    let active = true;

    async function fetchProviders() {
      try {
        setLoading(true);
        setError("");

        const endpoint = serviceId
          ? `/services/${encodeURIComponent(serviceId)}/providers`
          : "/services/providers";

        const result = await apiRequest(endpoint);

        if (active) {
          setProviders(result.providers || []);
          setServiceName(result.service || "");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load providers.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProviders();

    return () => {
      active = false;
    };
  }, [serviceId]);

  const filteredProviders = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = providers.filter((provider) => {
      const name = provider.userId?.name || "";
      const location = provider.location || "";
      const description = provider.description || "";
      const services =
        provider.services?.map((service) => service.name || "").join(" ") ||
        "";

      return (
        !query ||
        name.toLowerCase().includes(query) ||
        location.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query) ||
        services.toLowerCase().includes(query)
      );
    });

    if (sortBy === "price-low") {
      result = [...result].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    } else if (sortBy === "price-high") {
      result = [...result].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    } else if (sortBy === "experience") {
      result = [...result].sort(
        (a, b) => Number(b.experience || 0) - Number(a.experience || 0)
      );
    }

    return result;
  }, [providers, search, sortBy]);

  return (
    <div className="providers-page">
      <style>{`
        .providers-page {
          --provider-primary: #155eef;
          --provider-dark: #15243b;
          --provider-muted: #68778d;
          --provider-border: #e7ebf1;
          background: #f7f9fc;
          color: var(--provider-dark);
          min-height: 100vh;
          padding-bottom: 72px;
        }

        .providers-hero {
          background: #fff;
          border-bottom: 1px solid var(--provider-border);
          padding: 66px 24px 42px;
        }

        .providers-hero-inner {
          max-width: 1180px;
          margin: 0 auto;
        }

        .providers-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--provider-primary);
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 15px;
        }

        .providers-eyebrow::before {
          content: "";
          height: 2px;
          width: 23px;
          background: var(--provider-primary);
        }

        .providers-hero h1 {
          font-size: clamp(32px, 5vw, 48px);
          letter-spacing: -1.8px;
          line-height: 1.12;
          margin: 0;
          font-weight: 800;
          color: #172b4d;
        }

        .providers-hero p {
          max-width: 620px;
          color: var(--provider-muted);
          font-size: 16px;
          line-height: 1.7;
          margin: 15px 0 0;
        }

        .providers-hero-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-top: 28px;
        }

        .providers-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #34445c;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          border: 1px solid var(--provider-border);
          border-radius: 9px;
          padding: 11px 16px;
          transition: 0.2s ease;
        }

        .providers-back:hover {
          border-color: var(--provider-primary);
          color: var(--provider-primary);
          background: #f5f8ff;
        }

        .providers-trust {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #52647c;
          font-size: 13px;
          font-weight: 600;
        }

        .providers-trust-icon {
          display: grid;
          place-items: center;
          height: 32px;
          width: 32px;
          border-radius: 50%;
          color: #087a50;
          background: #e7f7ef;
          font-weight: 900;
        }

        .providers-container {
          max-width: 1180px;
          padding: 0 24px;
          margin: 34px auto 0;
        }

        .providers-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .providers-count h2 {
          font-size: 21px;
          letter-spacing: -0.5px;
          margin: 0 0 5px;
          color: #172b4d;
        }

        .providers-count p {
          font-size: 13px;
          color: var(--provider-muted);
          margin: 0;
        }

        .providers-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .providers-search {
          width: min(290px, 100%);
          position: relative;
        }

        .providers-search input {
          box-sizing: border-box;
          width: 100%;
          height: 44px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          padding: 0 14px 0 39px;
          outline: none;
          background: #fff;
          color: #172b4d;
          font-size: 13px;
        }

        .providers-search input:focus {
          border-color: var(--provider-primary);
          box-shadow: 0 0 0 3px rgba(21, 94, 239, 0.09);
        }

        .providers-search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #8997aa;
          font-size: 17px;
          pointer-events: none;
        }

        .providers-sort {
          height: 44px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #fff;
          padding: 0 32px 0 12px;
          color: #34445c;
          font-size: 13px;
          outline: none;
          cursor: pointer;
        }

        .providers-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .professional-card {
          background: #fff;
          border: 1px solid var(--provider-border);
          border-radius: 15px;
          padding: 22px;
          min-width: 0;
          box-shadow: 0 3px 12px rgba(20, 38, 65, 0.035);
          transition: transform 0.2s ease, box-shadow 0.2s ease,
            border-color 0.2s ease;
          display: flex;
          flex-direction: column;
        }

        .professional-card:hover {
          transform: translateY(-4px);
          border-color: #cbd9f4;
          box-shadow: 0 13px 30px rgba(20, 38, 65, 0.09);
        }

        .professional-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .professional-avatar {
          width: 58px;
          height: 58px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #eaf1ff, #dce8ff);
          color: #155eef;
          font-size: 24px;
          font-weight: 800;
          text-transform: uppercase;
          flex-shrink: 0;
          position: relative;
          overflow: hidden;
        }

        .professional-avatar img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: inherit;
        }

        .professional-verified {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #087a50;
          background: #eaf8f1;
          border: 1px solid #d5f0e2;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .professional-verified span {
          font-size: 13px;
        }

        .professional-card h3 {
          color: #172b4d;
          font-size: 19px;
          font-weight: 800;
          margin: 0 0 8px;
          letter-spacing: -0.4px;
          overflow-wrap: anywhere;
        }

        .professional-location {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #718096;
          font-size: 13px;
          margin: 0 0 15px;
        }

        .professional-description {
          color: #617086;
          font-size: 13px;
          line-height: 1.65;
          margin: 0 0 18px;
          min-height: 43px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .professional-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          padding: 14px 0;
          border-top: 1px solid #edf0f5;
          border-bottom: 1px solid #edf0f5;
          margin-bottom: 16px;
        }

        .professional-stat span {
          display: block;
          color: #8793a5;
          font-size: 11px;
          margin-bottom: 5px;
        }

        .professional-stat strong {
          color: #263b59;
          font-size: 16px;
          font-weight: 800;
        }

        .professional-stat.price strong {
          color: #155eef;
        }

        .professional-services {
          margin-bottom: 19px;
          flex: 1;
        }

        .professional-services-label {
          display: block;
          color: #8995a6;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          margin-bottom: 9px;
        }

        .professional-tags {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .professional-tag {
          color: #40536e;
          background: #f2f5f9;
          border: 1px solid #e8edf3;
          border-radius: 6px;
          padding: 6px 9px;
          font-size: 11px;
          font-weight: 600;
        }

        .professional-tag-more {
          color: #155eef;
          background: #edf3ff;
        }

        .professional-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin-top: auto;
        }

        .professional-actions button {
          min-height: 42px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .professional-details {
          color: #34445c;
          background: #fff;
          border: 1px solid #dce3ed;
        }

        .professional-details:hover {
          color: #155eef;
          border-color: #155eef;
          background: #f7f9ff;
        }

        .professional-book {
          color: #fff;
          background: #155eef;
          border: 1px solid #155eef;
        }

        .professional-book:hover {
          background: #104dcc;
          border-color: #104dcc;
        }

        .providers-message {
          background: #fff;
          border: 1px solid var(--provider-border);
          border-radius: 14px;
          padding: 48px 22px;
          text-align: center;
          box-shadow: 0 3px 12px rgba(20, 38, 65, 0.03);
        }

        .providers-message-icon {
          width: 54px;
          height: 54px;
          margin: 0 auto 15px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #edf3ff;
          color: #155eef;
          font-size: 23px;
        }

        .providers-message h3 {
          color: #172b4d;
          font-size: 20px;
          margin: 0 0 8px;
        }

        .providers-message p {
          color: #718096;
          font-size: 14px;
          margin: 0 auto 18px;
          max-width: 450px;
          line-height: 1.6;
        }

        .providers-retry {
          border: 0;
          border-radius: 8px;
          background: #155eef;
          color: white;
          padding: 11px 20px;
          font-weight: 700;
          cursor: pointer;
        }

        .providers-retry:hover {
          background: #104dcc;
        }

        .providers-skeleton {
          min-height: 310px;
          background: linear-gradient(90deg, #fff 25%, #f1f4f8 50%, #fff 75%);
          background-size: 200% 100%;
          animation: provider-loading 1.3s infinite;
          border: 1px solid var(--provider-border);
          border-radius: 15px;
        }

        @keyframes provider-loading {
          to { background-position: -200% 0; }
        }

        .providers-empty-link {
          display: inline-flex;
          color: #155eef;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
        }

        @media (max-width: 950px) {
          .providers-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .providers-hero {
            padding: 43px 18px 30px;
          }

          .providers-container {
            padding: 0 16px;
            margin-top: 24px;
          }

          .providers-hero h1 {
            letter-spacing: -1px;
          }

          .providers-hero p {
            font-size: 14px;
          }

          .providers-grid {
            grid-template-columns: 1fr;
          }

          .providers-toolbar {
            align-items: stretch;
          }

          .providers-controls {
            width: 100%;
          }

          .providers-search {
            flex: 1;
            width: auto;
            min-width: 0;
          }

          .providers-sort {
            max-width: 145px;
          }

          .professional-card {
            padding: 19px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .professional-card,
          .providers-back {
            transition: none;
          }

          .providers-skeleton {
            animation: none;
          }
        }
      `}</style>

      <section className="providers-hero">
        <div className="providers-hero-inner">
          <span className="providers-eyebrow">
            SERVIVERSE PROFESSIONAL DIRECTORY
          </span>

          <h1>
            {serviceName || "Find the Right Professional"}
          </h1>

          <p>
            Connect with verified local service providers. Explore their
            experience, services and pricing to find the right professional
            for your needs.
          </p>

          <div className="providers-hero-bottom">
            <div className="providers-trust">
              <span className="providers-trust-icon">✓</span>
              Verified professionals listed on ServiVerse
            </div>

            <Link to="/services" className="providers-back">
              ← Explore Services
            </Link>
          </div>
        </div>
      </section>

      <main className="providers-container">
        <div className="providers-toolbar">
          <div className="providers-count">
            <h2>Available Professionals</h2>
            <p>
              {loading
                ? "Finding available professionals..."
                : `${filteredProviders.length} professional${filteredProviders.length === 1 ? "" : "s"} found`}
            </p>
          </div>

          {!loading && !error && providers.length > 0 && (
            <div className="providers-controls">
              <div className="providers-search">
                <span className="providers-search-icon">⌕</span>
                <input
                  type="search"
                  placeholder="Search name, service or location"
                  aria-label="Search providers"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                className="providers-sort"
                aria-label="Sort providers"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="experience">Most experienced</option>
              </select>
            </div>
          )}
        </div>

        {loading && (
          <div className="providers-grid">
            {[1, 2, 3].map((item) => (
              <div className="providers-skeleton" key={item} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="providers-message">
            <div className="providers-message-icon">!</div>
            <h3>We couldn't load providers</h3>
            <p>{error}</p>
            <button
              className="providers-retry"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && providers.length === 0 && (
          <div className="providers-message">
            <div className="providers-message-icon">⌕</div>
            <h3>No verified providers available yet</h3>
            <p>
              There are currently no verified providers
              {serviceName ? ` for ${serviceName}` : ""}. Please check back
              later or explore our available services.
            </p>
            <Link to="/services" className="providers-empty-link">
              Explore available services →
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          providers.length > 0 &&
          filteredProviders.length === 0 && (
            <div className="providers-message">
              <div className="providers-message-icon">⌕</div>
              <h3>No matching professionals</h3>
              <p>
                Try another name, service or location to find a provider.
              </p>
              <button
                className="providers-retry"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            </div>
          )}

        {!loading && !error && filteredProviders.length > 0 && (
          <div className="providers-grid">
            {filteredProviders.map((provider) => {
              const providerName =
                provider.userId?.name || "Service Provider";

              const providerServices = provider.services || [];
              const firstServiceId = providerServices[0]?._id;
              const profileImage = provider.userId?.profileImage;

              return (
                <article className="professional-card" key={provider._id}>
                  <div className="professional-top">
                    <div className="professional-avatar">
                      {providerName.charAt(0).toUpperCase()}

                      {profileImage && (
                        <img
                          src={getAssetUrl(profileImage)}
                          alt={`${providerName} profile`}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    <span className="professional-verified">
                      <span>✓</span> Verified
                    </span>
                  </div>

                  <h3>{providerName}</h3>

                  <p className="professional-location">
                    <span aria-hidden="true">⌖</span>
                    {provider.location || "Location not specified"}
                  </p>

                  <p className="professional-description">
                    {provider.description ||
                      "Professional local service provider available on ServiVerse."}
                  </p>

                  <div className="professional-stats">
                    <div className="professional-stat">
                      <span>Experience</span>
                      <strong>{provider.experience ?? 0} years</strong>
                    </div>

                    <div className="professional-stat price">
                      <span>Starting price</span>
                      <strong>₹{provider.price ?? "—"}</strong>
                    </div>
                  </div>

                  <div className="professional-services">
                    <span className="professional-services-label">
                      Services offered
                    </span>

                    <div className="professional-tags">
                      {providerServices.length > 0 ? (
                        <>
                          {providerServices.slice(0, 3).map((service) => (
                            <span
                              className="professional-tag"
                              key={service._id}
                            >
                              {service.name}
                            </span>
                          ))}

                          {providerServices.length > 3 && (
                            <span className="professional-tag professional-tag-more">
                              +{providerServices.length - 3} more
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="professional-tag">
                          Not specified
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="professional-actions">
                    <button
                      type="button"
                      className="professional-details"
                      onClick={() =>
                        handleBooking(provider._id, firstServiceId)
                      }
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      className="professional-book"
                      onClick={() =>
                        handleBooking(provider._id, firstServiceId)
                      }
                    >
                      Book Now →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default ProviderListing;
