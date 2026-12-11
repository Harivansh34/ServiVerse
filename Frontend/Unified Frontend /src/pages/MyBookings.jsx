
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiRequest from "../services/api";

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest("/bookings/my");
      setBookings(result.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  async function handleCancel(bookingId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");

      await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: "PATCH",
      });

      await fetchBookings();
    } catch (err) {
      setError(err.message || "Unable to cancel this booking.");
    } finally {
      setCancellingId("");
    }
  }

  if (loading) {
    return (
      <div className="my-bookings-message">
        Loading your bookings...
      </div>
    );
  }

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-heading">
        <div>
          <span className="my-bookings-eyebrow">YOUR ACTIVITY</span>
          <h1>My Bookings</h1>
          <p>View and manage your service bookings.</p>
        </div>

        <div className="my-bookings-count">
          <strong>{bookings.length}</strong>
          <span>Total bookings</span>
        </div>
      </div>

      {error && (
        <div className="my-bookings-error">
          <p>{error}</p>
          <button onClick={fetchBookings}>Try again</button>
        </div>
      )}

      {!error && bookings.length === 0 && (
        <div className="my-bookings-empty">
          <h2>No bookings yet</h2>
          <p>
            Your service bookings will appear here after you book a provider.
          </p>
        </div>
      )}

      {bookings.length > 0 && (
        <div className="my-bookings-list">
          {bookings.map((booking) => {
            const service = booking.serviceId;
            const provider = booking.providerId?.userId;

            const canCancel = ["pending", "accepted"].includes(
              booking.status
            );

            return (
              <article className="my-booking-card" key={booking._id}>
                <div className="my-booking-top">
                  <div>
                    <span className="my-booking-category">
                      {service?.category || "Local service"}
                    </span>
                    <h2>{service?.name || "Service booking"}</h2>
                  </div>

                  <span
                    className={`my-booking-status status-${booking.status || "unknown"}`}
                  >
                    {booking.status
                      ? booking.status.charAt(0).toUpperCase() +
                        booking.status.slice(1)
                      : "Unknown"}
                  </span>
                </div>

                <div className="my-booking-details">
                  <div>
                    <span className="my-booking-label">Provider</span>
                    <strong>
                      {provider?.name || "Provider information unavailable"}
                    </strong>
                  </div>

                  <div>
                    <span className="my-booking-label">Date</span>
                    <strong>{formatDate(booking.date)}</strong>
                  </div>

                  <div>
                    <span className="my-booking-label">Time</span>
                    <strong>{booking.time || "Not specified"}</strong>
                  </div>

                  <div>
                    <span className="my-booking-label">Address</span>
                    <strong>{booking.address || "Not specified"}</strong>
                  </div>
                </div>

                {booking.description && (
                  <div className="my-booking-description">
                    <span className="my-booking-label">Description</span>
                    <p>{booking.description}</p>
                  </div>
                )}

                <div className="my-booking-footer">
                  <span>
                    Booked on {formatDate(booking.createdAt)}
                  </span>

                  <div className="my-booking-actions">
                    <Link
                      to={`/booking/${encodeURIComponent(booking._id)}`}
                      className="my-booking-details-button"
                    >
                      View Details →
                    </Link>

                    {canCancel && (
                      <button
                        className="my-booking-cancel"
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancellingId === booking._id}
                      >
                        {cancellingId === booking._id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
