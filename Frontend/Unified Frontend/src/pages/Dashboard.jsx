
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  Clock3,
  CheckCircle2,
  ArrowRight,
  Wrench,
  Zap,
  Paintbrush,
  Snowflake,
  Droplets,
  Home,
  Plus,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";
import apiRequest from "../services/api";
import { useAuth } from "../context/AuthContext";

const services = [
  { name: "Plumbing", icon: Droplets, description: "Pipes, taps & repairs" },
  { name: "Electrical", icon: Zap, description: "Wiring & appliances" },
  { name: "Cleaning", icon: Home, description: "Home & office cleaning" },
  { name: "Painting", icon: Paintbrush, description: "Interior & exterior" },
  { name: "AC Repair", icon: Snowflake, description: "Cooling & maintenance" },
  { name: "Carpentry", icon: Wrench, description: "Furniture & woodwork" },
];

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Dashboard() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/bookings/my");

      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.date).getTime() -
          new Date(a.createdAt || a.date).getTime()
      )
      .slice(0, 5);
  }, [bookings]);

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const acceptedBookings = bookings.filter(
    (booking) => booking.status === "accepted"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const stats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      detail: "All your bookings",
      icon: CalendarCheck,
      color: "blue",
    },
    {
      title: "Pending",
      value: pendingBookings,
      detail: "Awaiting confirmation",
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Accepted",
      value: acceptedBookings,
      detail: "Confirmed by providers",
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Completed",
      value: completedBookings,
      detail: "Successfully completed",
      icon: CheckCircle2,
      color: "purple",
    },
  ];

  return (
    <div className="dashboard">
      <section className="dashboard-welcome">
        <div>
          <span className="welcome-tag">CUSTOMER DASHBOARD</span>

          <h1>
            Hello, {user?.name || "Customer"}! 👋
          </h1>

          <p>
            Find trusted local professionals and manage your services easily.
          </p>

          <Link to="/search" className="welcome-button">
            Explore Services <ArrowRight size={17} />
          </Link>
        </div>

        <div className="welcome-illustration">
          <Home size={82} strokeWidth={1.2} />
        </div>
      </section>

      <section className="dashboard-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p className="stat-title">{item.title}</p>
                <h2>{loading ? "..." : item.value}</h2>
                <span>{item.detail}</span>
              </div>
            </div>
          );
        })}
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Explore Services</h2>
            <p>Choose a service for your home or office.</p>
          </div>

          <Link to="/services" className="view-link">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="service-grid">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <Link
                to="/services"
                className="service-card"
                key={service.name}
              >
                <div className="service-icon">
                  <Icon size={25} />
                </div>

                <h3>{service.name}</h3>
                <p>{service.description}</p>

                <span className="service-arrow">
                  <ArrowRight size={17} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p>Your latest service requests from the backend.</p>
          </div>

          <div className="booking-actions">
            <button
              className="refresh-button"
              onClick={fetchBookings}
              disabled={loading}
              title="Refresh bookings"
            >
              <RefreshCw size={16} />
            </button>

            <Link to="/my-bookings" className="view-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="booking-message">
            Loading your bookings...
          </div>
        ) : error ? (
          <div className="booking-error">
            <p>{error}</p>
            <button onClick={fetchBookings}>Try Again</button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="booking-message">
            <h3>No bookings yet</h3>
            <p>Your bookings will appear here after you book a service.</p>

            <Link to="/search" className="welcome-button">
              Find a Service
            </Link>
          </div>
        ) : (
          <div className="booking-table-wrapper">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Service</th>
                  <th>Provider</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      {booking._id
                        ? `#${booking._id.slice(-6).toUpperCase()}`
                        : "—"}
                    </td>

                    <td>
                      {booking.serviceId?.name || "Service unavailable"}
                    </td>

                    <td>
                      {booking.providerId?.userId?.name ||
                        "Provider unavailable"}
                    </td>

                    <td>{formatDate(booking.date)}</td>

                    <td>{booking.time || "—"}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          booking.status || "unknown"
                        }`}
                      >
                        {booking.status
                          ? booking.status.charAt(0).toUpperCase() +
                            booking.status.slice(1)
                          : "Unknown"}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/booking/${encodeURIComponent(booking._id)}`}
                        className="dashboard-booking-link"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dashboard-bottom">
        <div className="dashboard-tip">
          <div className="tip-icon">
            <Plus size={24} />
          </div>

          <div>
            <h3>Need a service?</h3>
            <p>Book a trusted professional in just a few steps.</p>
          </div>

          <Link to="/search" className="tip-button">
            Book Now
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
