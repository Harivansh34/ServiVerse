
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAssetUrl } from "../services/api";
import "./Profile.css";

export default function Profile() {
  const { user, loading, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");
      setMessage("");

      await refreshUser();
      setMessage("Profile information refreshed successfully.");
    } catch (err) {
      setError(err.message || "Unable to refresh profile.");
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page">
        <p className="profile-error">
          User information is unavailable. Please log in again.
        </p>
      </div>
    );
  }

  const initial = user.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>View and manage your personal account information.</p>
      </div>

      {message && <div className="profile-success">{message}</div>}
      {error && <div className="profile-error">{error}</div>}

      <div className="profile-card">
        <div className="profile-user-header">
          <div className="profile-avatar">
            {user.profileImage ? (
              <img
                src={getAssetUrl(user.profileImage)}
                alt="Profile"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "50%",
                }}
              />
            ) : (
              initial
            )}
          </div>

          <div>
            <h2>{user.name || "User"}</h2>
            <span className="profile-role">
              {user.role || "customer"}
            </span>
          </div>
        </div>

        <div className="profile-divider" />

        <div className="profile-information">
          <div className="profile-information-item">
            <span className="profile-label">Full Name</span>
            <span className="profile-value">
              {user.name || "Not available"}
            </span>
          </div>

          <div className="profile-information-item">
            <span className="profile-label">Email Address</span>
            <span className="profile-value">
              {user.email || "Not available"}
            </span>
          </div>

          <div className="profile-information-item">
            <span className="profile-label">Phone Number</span>
            <span className="profile-value">
              {user.phone || "Not available"}
            </span>
          </div>

          <div className="profile-information-item">
            <span className="profile-label">Address</span>
            <span className="profile-value">
              {user.address || "Not added"}
            </span>
          </div>

          <div className="profile-information-item">
            <span className="profile-label">Account Role</span>
            <span className="profile-value profile-role-value">
              {user.role || "customer"}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "25px",
          }}
        >
          <button
            type="button"
            className="profile-refresh-button"
            onClick={() => navigate("/account/edit-profile")}
          >
            Edit Profile
          </button>

          <button
            type="button"
            className="profile-refresh-button"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "Refresh Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
