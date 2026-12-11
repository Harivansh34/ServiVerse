
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import apiRequest, { getAssetUrl } from "../services/api";
import "./ProviderDetails.css";

function ProviderDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const serviceId = searchParams.get("serviceId");

  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchProvider() {
      if (!serviceId || !id) {
        setError("Provider or service information is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const result = await apiRequest(
          `/services/${encodeURIComponent(serviceId)}/providers`
        );

        const foundProvider = (result.providers || []).find(
          (item) => item._id === id
        );

        if (!foundProvider) {
          throw new Error("Verified provider not found for this service.");
        }

        if (active) {
          setProvider(foundProvider);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load provider details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    async function fetchReviews() {
      try {
        setReviewLoading(true);
        setReviewError("");

        const result = await apiRequest(
          `/reviews/provider/${encodeURIComponent(id)}`
        );

        if (active) {
          setReviews(result.reviews || []);
          setAverageRating(Number(result.averageRating) || 0);
          setTotalReviews(Number(result.totalReviews) || 0);
        }
      } catch (err) {
        if (active) {
          setReviewError(err.message || "Unable to load reviews.");
        }
      } finally {
        if (active) setReviewLoading(false);
      }
    }

    fetchProvider();
    fetchReviews();

    return () => {
      active = false;
    };
  }, [id, serviceId]);

  const handleBooking = () => {
    const bookingUrl = `/booking?providerId=${encodeURIComponent(
      id
    )}&serviceId=${encodeURIComponent(serviceId)}`;

    if (!user) {
      navigate("/login", {
        state: { from: bookingUrl },
      });
      return;
    }

    navigate(bookingUrl);
  };

  const renderStars = (rating) => {
    const value = Math.max(0, Math.min(5, Number(rating) || 0));

    return (
      <span
        className="provider-detail-stars"
        aria-label={`${value} out of 5 stars`}
      >
        {"★".repeat(value)}
        <span className="provider-detail-empty-stars">
          {"★".repeat(5 - value)}
        </span>
      </span>
    );
  };

  if (loading) {
    return (
      <div className="provider-details-message">
        Loading provider details...
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="provider-details-message provider-details-error">
        <h2>Unable to load provider</h2>
        <p>{error || "Provider information is unavailable."}</p>
        <button onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const providerName = provider.userId?.name || "Service Provider";

  return (
    <div className="provider-details-page">
      <div className="provider-details-heading">
        <Link
          to={`/providers?serviceId=${encodeURIComponent(serviceId)}`}
          className="provider-details-back"
        >
          ← Back to Providers
        </Link>

        <span className="provider-details-eyebrow">PROVIDER PROFILE</span>
      </div>

      <section className="provider-profile-card">
        <div className="provider-profile-top">
          <div
            className="provider-profile-avatar"
            style={{ position: "relative", overflow: "hidden" }}
          >
            <span>{providerName.charAt(0).toUpperCase()}</span>

            {provider.userId?.profileImage && (
              <img
                src={getAssetUrl(provider.userId.profileImage)}
                alt={`${providerName} profile`}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "inherit",
                }}
              />
            )}
          </div>

          <div className="provider-profile-heading">
            <h1>{providerName}</h1>
            <span className="provider-profile-verified">
              ✓ Verified Provider
            </span>
            <p>📍 {provider.location || "Location not provided"}</p>
          </div>
        </div>

        <div className="provider-profile-rating">
          {renderStars(Math.round(averageRating))}
          <strong>{averageRating.toFixed(1)} / 5</strong>
          <span>({totalReviews} customer reviews)</span>
        </div>

        <div className="provider-profile-information">
          <div>
            <span>Experience</span>
            <strong>{provider.experience ?? 0} years</strong>
          </div>

          <div>
            <span>Listed Price</span>
            <strong>
              ₹{Number(provider.price || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div>
            <span>Services Offered</span>
            <strong>{provider.services?.length || 0}</strong>
          </div>
        </div>

        <div className="provider-profile-section">
          <h2>About the Provider</h2>
          <p>{provider.description || "No description available."}</p>
        </div>

        <div className="provider-profile-section">
          <h2>Services Offered</h2>
          {provider.services?.length > 0 ? (
            <div className="provider-detail-service-list">
              {provider.services.map((service) => (
                <span key={service._id}>
                  {service.name}
                  {service.category ? ` · ${service.category}` : ""}
                </span>
              ))}
            </div>
          ) : (
            <p>No services listed.</p>
          )}
        </div>

        <div className="provider-profile-section provider-contact-section">
          <h2>Contact Information</h2>
          <p>
            <strong>Email:</strong>{" "}
            {provider.userId?.email || "Not provided"}
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            {provider.userId?.phone || "Not provided"}
          </p>
          {provider.userId?.address && (
            <p>
              <strong>Address:</strong> {provider.userId.address}
            </p>
          )}
        </div>

        <button
          className="provider-details-book-button"
          onClick={handleBooking}
        >
          Book This Provider →
        </button>
      </section>

      <section className="provider-reviews-section">
        <div className="provider-reviews-heading">
          <div>
            <span className="provider-details-eyebrow">CUSTOMER FEEDBACK</span>
            <h2>Reviews & Ratings</h2>
          </div>

          <div className="provider-reviews-summary">
            <strong>{averageRating.toFixed(1)}</strong>
            {renderStars(Math.round(averageRating))}
            <span>{totalReviews} reviews</span>
          </div>
        </div>

        {reviewLoading && (
          <div className="provider-details-message">
            Loading customer reviews...
          </div>
        )}

        {!reviewLoading && reviewError && (
          <div className="provider-details-message provider-details-error">
            {reviewError}
          </div>
        )}

        {!reviewLoading && !reviewError && reviews.length === 0 && (
          <div className="provider-no-reviews">
            <h3>No reviews yet</h3>
            <p>This provider has not received any customer reviews yet.</p>
          </div>
        )}

        {!reviewLoading && !reviewError && reviews.length > 0 && (
          <div className="provider-reviews-list">
            {reviews.map((review) => {
              const customerName = review.customerId?.name || "Customer";

              return (
                <article className="provider-review-card" key={review._id}>
                  <div className="provider-review-top">
                    <div
                      className="provider-review-avatar"
                      style={{
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <span>
                        {customerName.charAt(0).toUpperCase()}
                      </span>

                      {review.customerId?.profileImage && (
                        <img
                          src={getAssetUrl(review.customerId.profileImage)}
                          alt={`${customerName} profile`}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: "inherit",
                          }}
                        />
                      )}
                    </div>

                    <div className="provider-review-customer">
                      <h3>{customerName}</h3>
                      <span>
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Date unavailable"}
                      </span>
                    </div>

                    <div className="provider-review-rating">
                      {renderStars(review.rating)}
                    </div>
                  </div>

                  <p className="provider-review-comment">
                    {review.comment || "No written comment provided."}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProviderDetails;
