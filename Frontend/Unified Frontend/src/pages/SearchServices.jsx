
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";
import "./SearchServices.css";

export default function SearchServices() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("az");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest("/services");
      setServices(result.services || []);
    } catch (err) {
      setError(err.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        services.map((service) => service.category).filter(Boolean)
      ),
    ];
  }, [services]);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();

    const results = services.filter((service) => {
      const matchesCategory =
        category === "All" || service.category === category;

      const matchesSearch =
        service.name?.toLowerCase().includes(term) ||
        service.description?.toLowerCase().includes(term) ||
        service.category?.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });

    return [...results].sort((a, b) => {
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();

      return sortOrder === "az"
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA);
    });
  }, [services, search, category, sortOrder]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSortOrder("az");
  };

  return (
    <div className="search-services-page">
      <header className="search-services-header">
        <span className="search-services-eyebrow">
          FIND THE RIGHT PROFESSIONAL
        </span>
        <h1>Search Services</h1>
        <p>
          Search local services, explore categories and find providers
          for your needs.
        </p>
      </header>

      <section className="search-services-panel">
        <div className="search-services-input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="What service are you looking for?"
            aria-label="Search services"
          />
        </div>

        <div className="search-services-filters">
          <div className="search-services-filter">
            <label htmlFor="search-category">Category</label>
            <select
              id="search-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>
          </div>

          <div className="search-services-filter">
            <label htmlFor="search-sort">Sort by</label>
            <select
              id="search-sort"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="az">Name: A to Z</option>
              <option value="za">Name: Z to A</option>
            </select>
          </div>

          <button
            type="button"
            className="search-services-clear"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      </section>

      <div className="search-services-results-heading">
        <h2>Available Services</h2>
        {!loading && !error && (
          <span>
            {filteredServices.length} result
            {filteredServices.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {loading && (
        <div className="search-services-message">
          Loading services...
        </div>
      )}

      {!loading && error && (
        <div className="search-services-message search-services-error">
          <p>{error}</p>
          <button type="button" onClick={fetchServices}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filteredServices.length === 0 && (
        <div className="search-services-message">
          <h3>No matching services found</h3>
          <p>
            Try a different keyword or select another category.
          </p>
          <button
            type="button"
            className="search-services-clear"
            onClick={clearFilters}
          >
            Clear search
          </button>
        </div>
      )}

      {!loading && !error && filteredServices.length > 0 && (
        <div className="search-services-grid">
          {filteredServices.map((service) => (
            <article
              className="search-service-card"
              key={service._id}
            >
              {service.image ? (
                <img
                  className="search-service-image"
                  src={service.image}
                  alt={service.name || "Service"}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="search-service-image search-service-placeholder">
                  {service.name?.charAt(0)?.toUpperCase() || "S"}
                </div>
              )}

              <div className="search-service-content">
                <span className="search-service-category">
                  {service.category || "General"}
                </span>

                <h3>{service.name}</h3>

                <p>
                  {service.description || "Explore available providers for this service."}
                </p>

                <button
                  type="button"
                  className="search-service-button"
                  onClick={() =>
                    navigate(
                      `/providers?serviceId=${encodeURIComponent(service._id)}`
                    )
                  }
                >
                  View Providers <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
