
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import apiRequest from "../services/api";
import "./BookingDetails.css";

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const fetchBooking = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest("/bookings/my");

      const foundBooking = (result.bookings || []).find(
        (item) => item._id === id
      );

      if (!foundBooking) {
        setBooking(null);
        setError("Booking not found or you do not have access to it.");
        return;
      }

      setBooking(foundBooking);
    } catch (err) {
      setError(err.message || "Unable to load booking details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  async function handleCancel() {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");

      await apiRequest(`/bookings/${encodeURIComponent(id)}/cancel`, {
        method: "PATCH",
      });

      await fetchBooking();
    } catch (err) {
      setError(err.message || "Unable to cancel this booking.");
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="booking-details-message">
        Loading booking details...
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="booking-details-message booking-details-error">
        <h2>Unable to load booking</h2>
        <p>{error}</p>
        <Link to="/my-bookings" className="booking-details-back">
          ← Back to My Bookings
        </Link>
      </div>
    );
  }

  if (!booking) return null;

  const service = booking.serviceId;
  const provider = booking.providerId;
  const providerUser = provider?.userId;

  const canCancel = ["pending", "accepted"].includes(booking.status);

  const statusText = booking.status
    ? booking.status.charAt(0).toUpperCase() + booking.status.slice(1)
    : "Unknown";

  return (
    <div className="booking-details-page">
      <div className="booking-details-heading">
        <Link to="/my-bookings" className="booking-details-back">
          ← Back to My Bookings
        </Link>

        <span className="booking-details-eyebrow">BOOKING INFORMATION</span>
        <h1>Booking Details</h1>
        <p>View the complete information about your service booking.</p>
      </div>

      {error && (
        <div className="booking-details-error">
          {error}
        </div>
      )}

      <section className="booking-details-card">
        <div className="booking-details-top">
          <div>
            <span className="booking-details-label">BOOKING ID</span>
            <h2>{booking._id}</h2>
          </div>

          <span
            className={`booking-details-status status-${booking.status || "unknown"}`}
          >
            {statusText}
          </span>
        </div>

        <div className="booking-details-section">
          <h3>Service Information</h3>

          <div className="booking-details-grid">
            <div>
              <span>Service Name</span>
              <strong>{service?.name || "Not available"}</strong>
            </div>

            <div>
              <span>Category</span>
              <strong>{service?.category || "Not available"}</strong>
            </div>
          </div>
        </div>

        <div className="booking-details-section">
          <h3>Provider Information</h3>

          <div className="booking-details-grid">
            <div>
              <span>Provider Name</span>
              <strong>{providerUser?.name || "Not available"}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{providerUser?.email || "Not available"}</strong>
            </div>

            <div>
              <span>Phone</span>
              <strong>{providerUser?.phone || "Not available"}</strong>
            </div>
          </div>
        </div>

        <div className="booking-details-section">
          <h3>Appointment Information</h3>

          <div className="booking-details-grid">
            <div>
              <span>Booking Date</span>
              <strong>{formatDate(booking.date)}</strong>
            </div>

            <div>
              <span>Booking Time</span>
              <strong>{booking.time || "Not specified"}</strong>
            </div>

            <div className="booking-details-full">
              <span>Service Address</span>
              <strong>{booking.address || "Not specified"}</strong>
            </div>
          </div>
        </div>

        <div className="booking-details-section">
          <h3>Additional Information</h3>

          <div className="booking-details-grid">
            <div>
              <span>Booking Created On</span>
              <strong>{formatDate(booking.createdAt)}</strong>
            </div>

            <div className="booking-details-full">
              <span>Problem Description</span>
              <p>
                {booking.description || "No additional description provided."}
              </p>
            </div>
          </div>
        </div>

        <div className="booking-details-actions">
          {canCancel && (
            <button
              className="booking-details-cancel"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Cancel Booking"}
            </button>
          )}

          <Link to="/my-bookings" className="booking-details-return">
            Back to My Bookings
          </Link>
        </div>
      </section>
    </div>
  );
}

export default BookingDetails;
