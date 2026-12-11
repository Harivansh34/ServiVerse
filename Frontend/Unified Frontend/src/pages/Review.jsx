
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import "./Review.css";

export default function Review() {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCompletedBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/bookings/my");
      const allBookings = data.bookings || [];

      setBookings(
        allBookings.filter(
          (booking) => booking.status === "completed"
        )
      );
    } catch (err) {
      setError(err.message || "Unable to load your completed bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompletedBookings();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedBooking) {
      setError("Please select a completed booking.");
      return;
    }

    if (rating < 1 || rating > 5) {
      setError("Please select a rating from 1 to 5 stars.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await apiRequest("/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: selectedBooking,
          rating: Number(rating),
          comment: comment.trim(),
        }),
      });

      setSuccess("Your review has been submitted successfully.");

      setBookings((previous) =>
        previous.filter((booking) => booking._id !== selectedBooking)
      );

      setSelectedBooking("");
      setRating(0);
      setComment("");
    } catch (err) {
      setError(err.message || "Unable to submit your review.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBookingDetails = bookings.find(
    (booking) => booking._id === selectedBooking
  );

  if (loading) {
    return (
      <div className="review-page">
        <p className="review-message">Loading completed bookings...</p>
      </div>
    );
  }

  return (
    <div className="review-page">
      <div className="review-header">
        <h1>Reviews & Ratings</h1>
        <p>Share your experience with the service provider.</p>
      </div>

      {success && <div className="review-success">{success}</div>}
      {error && <div className="review-error">{error}</div>}

      {bookings.length === 0 ? (
        <div className="review-empty">
          <h2>No completed bookings available</h2>
          <p>
            Once a booking is completed, you can select it here and submit
            your rating.
          </p>
          <button
            type="button"
            className="review-refresh-button"
            onClick={loadCompletedBookings}
          >
            Refresh bookings
          </button>
        </div>
      ) : (
        <form className="review-form" onSubmit={handleSubmit}>
          <div className="review-field">
            <label htmlFor="review-booking">Select completed booking</label>
            <select
              id="review-booking"
              value={selectedBooking}
              onChange={(event) => {
                setSelectedBooking(event.target.value);
                setError("");
                setSuccess("");
              }}
              required
            >
              <option value="">Choose a booking</option>
              {bookings.map((booking) => (
                <option key={booking._id} value={booking._id}>
                  {(booking.serviceId?.name || "Service") +
                    " — " +
                    (booking.providerId?.userId?.name || "Provider")}
                </option>
              ))}
            </select>
          </div>

          {selectedBookingDetails && (
            <div className="review-booking-details">
              <h3>{selectedBookingDetails.serviceId?.name || "Service"}</h3>
              <p>
                Provider:{" "}
                {selectedBookingDetails.providerId?.userId?.name || "N/A"}
              </p>
              <p>
                Date:{" "}
                {selectedBookingDetails.date
                  ? new Date(selectedBookingDetails.date).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          )}

          <div className="review-field">
            <label>Give your rating</label>
            <div className="review-stars" aria-label="Choose a rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={star <= rating ? "review-star active" : "review-star"}
                  onClick={() => {
                    setRating(star);
                    setError("");
                    setSuccess("");
                  }}
                  aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                  aria-pressed={rating === star}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="review-rating-label">
              {rating === 0
                ? "Select your rating"
                : `${rating} out of 5 stars`}
            </p>
          </div>

          <div className="review-field">
            <label htmlFor="review-comment">Your comment (optional)</label>
            <textarea
              id="review-comment"
              rows="4"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Tell us about your experience..."
            />
          </div>

          <button
            type="submit"
            className="review-submit-button"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}
    </div>
  );
}
