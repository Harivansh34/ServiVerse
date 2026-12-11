
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import apiRequest from "../services/api";

function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Booking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const providerId = searchParams.get("providerId");
  const serviceId = searchParams.get("serviceId");

  const [service, setService] = useState(null);
  const [providers, setProviders] = useState([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBookingDetails() {
      if (!providerId || !serviceId) {
        setError("Please select a service and provider before booking.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [serviceResult, providerResult] = await Promise.all([
          apiRequest(`/services/${serviceId}`),
          apiRequest(`/services/${serviceId}/providers`),
        ]);

        if (!active) return;

        setService(serviceResult.service || null);
        setProviders(providerResult.providers || []);

        const selectedProvider = (providerResult.providers || []).find(
          (provider) => provider._id === providerId
        );

        if (!selectedProvider) {
          setError("The selected provider is unavailable for this service.");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load booking details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookingDetails();

    return () => {
      active = false;
    };
  }, [providerId, serviceId]);

  const selectedProvider = providers.find(
    (provider) => provider._id === providerId
  );

  async function handleSubmit(event) {
    event.preventDefault();

    if (!providerId || !serviceId || !selectedProvider) {
      setError("Please select a valid service and provider.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const result = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          providerId,
          serviceId,
          date: `${date}T12:00:00.000Z`,
          time,
          address: address.trim(),
          description: description.trim(),
        }),
      });

      if (result.success) {
        navigate("/my-bookings");
      } else {
        setError(result.message || "Unable to create your booking.");
      }
    } catch (err) {
      setError(err.message || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="booking-message">
        Loading booking details...
      </div>
    );
  }

  if (error && (!service || !selectedProvider)) {
    return (
      <div className="booking-message booking-error">
        <h2>Unable to open booking page</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/services")}>
          Browse Services
        </button>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-heading">
        <span className="booking-eyebrow">BOOK YOUR SERVICE</span>
        <h1>Complete Your Booking</h1>
        <p>Enter your details to request a service appointment.</p>
      </div>

      <div className="booking-layout">
        <section className="booking-form-card">
          <h2>Booking Details</h2>

          {error && (
            <div className="booking-form-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="booking-field">
              <label>Service</label>
              <input
                type="text"
                value={service?.name || ""}
                readOnly
              />
            </div>

            <div className="booking-field">
              <label>Booking Date</label>
              <input
                type="date"
                value={date}
                min={getTomorrowDate()}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>

            <div className="booking-field">
              <label>Preferred Time</label>
              <input
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                required
              />
            </div>

            <div className="booking-field">
              <label>Service Address</label>
              <textarea
                rows="3"
                placeholder="Enter the complete address where service is required"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                required
              />
            </div>

            <div className="booking-field">
              <label>Description (Optional)</label>
              <textarea
                rows="3"
                placeholder="Describe what service you need..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <button
              type="submit"
              className="booking-submit-button"
              disabled={submitting}
            >
              {submitting ? "Submitting Booking..." : "Confirm Booking"}
            </button>
          </form>
        </section>

        <aside className="booking-summary-card">
          <h2>Booking Summary</h2>

          <div className="booking-summary-provider">
            <div className="booking-provider-avatar">
              {(selectedProvider.userId?.name || "P").charAt(0).toUpperCase()}
            </div>

            <div>
              <h3>{selectedProvider.userId?.name || "Service Provider"}</h3>
              <span className="booking-verified-label">
                Verified Provider
              </span>
            </div>
          </div>

          <div className="booking-summary-row">
            <span>Service</span>
            <strong>{service?.name}</strong>
          </div>

          <div className="booking-summary-row">
            <span>Category</span>
            <strong>{service?.category || "Not specified"}</strong>
          </div>

          <div className="booking-summary-row">
            <span>Experience</span>
            <strong>
              {selectedProvider.experience} years
            </strong>
          </div>

          <div className="booking-summary-row">
            <span>Location</span>
            <strong>{selectedProvider.location}</strong>
          </div>

          <div className="booking-summary-row booking-price-row">
            <span>Provider's listed price</span>
            <strong>₹{selectedProvider.price}</strong>
          </div>

          <p className="booking-summary-note">
            Your booking will be sent to the provider for confirmation.
            The listed provider price is informational; payment is not
            processed on this page.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default Booking;
