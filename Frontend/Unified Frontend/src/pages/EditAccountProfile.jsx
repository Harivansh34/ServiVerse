
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  UserRound,
  ArrowLeft,
  Save,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import apiRequest, { getAssetUrl, updateUserProfile } from "../services/api";
import "./EditAccountProfile.css";

export default function EditAccountProfile() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setPhone(user?.phone || "");
    setAddress(user?.address || "");
  }, [user]);

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(photo);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [photo]);

  const currentPhoto = preview || getAssetUrl(user?.profileImage);
  const showPhoto = currentPhoto && !photoError;

  const handlePhotoChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 4 * 1024 * 1024) {
      setError("Image size must be less than 4 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setMessage("");
    setPhotoError(false);
    setPhoto(selectedFile);
  };

  const handleRemovePhoto = async () => {
    setError("");
    setMessage("");

    // If a new photo has only been selected locally, discard that selection.
    if (photo) {
      setPhoto(null);
      setPhotoError(false);
      setMessage("Selected photo has been removed.");
      return;
    }

    if (!user?.profileImage) {
      setMessage("There is no profile photo to remove.");
      return;
    }

    try {
      setRemoving(true);

      await apiRequest("/auth/profile-image", {
        method: "DELETE",
      });

      await refreshUser();

      setPhoto(null);
      setPhotoError(false);
      setMessage("Profile photo removed successfully.");
    } catch (err) {
      setError(err.message || "Unable to remove profile photo.");
    } finally {
      setRemoving(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim() || !phone.trim()) {
      setError("Name and phone number are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("phone", phone.trim());
      formData.append("address", address.trim());

      if (photo) {
        formData.append("profileImage", photo);
      }

      await updateUserProfile(formData);
      await refreshUser();

      setPhoto(null);
      setPhotoError(false);
      setMessage("Your profile has been updated successfully.");

      setTimeout(() => {
        navigate("/profile");
      }, 900);
    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const initials = (name || "U")
    .trim()
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="account-edit-page">
      <div className="account-edit-heading">
        <button
          type="button"
          className="account-back-button"
          onClick={() => navigate("/profile")}
        >
          <ArrowLeft size={17} />
          Back to Profile
        </button>

        <span className="account-edit-eyebrow">ACCOUNT SETTINGS</span>
        <h1>Edit Your Profile</h1>
        <p>Keep your personal information up to date.</p>
      </div>

      <form className="account-edit-card" onSubmit={handleSubmit}>
        <div className="account-photo-section">
          <div className="account-photo-preview">
            {showPhoto ? (
              <img
                src={currentPhoto}
                alt="Profile preview"
                onError={() => setPhotoError(true)}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="account-photo-details">
            <h2>Profile Photo</h2>
            <p>Choose a clear photo so people can recognise you.</p>

            <div className="account-photo-actions">
              <label className="account-upload-button">
                <Camera size={17} />
                {user?.profileImage || photo ? "Change Photo" : "Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePhotoChange}
                  disabled={saving || removing}
                />
              </label>

              {(user?.profileImage || photo) && (
                <button
                  type="button"
                  className="account-remove-photo-button"
                  onClick={handleRemovePhoto}
                  disabled={saving || removing}
                >
                  <Trash2 size={16} />
                  {removing ? "Removing..." : "Remove Photo"}
                </button>
              )}
            </div>

            <small>JPG, PNG, WEBP or GIF. Maximum size: 4 MB.</small>
          </div>
        </div>

        <div className="account-edit-divider" />

        <div className="account-form-heading">
          <UserRound size={19} />
          <h2>Personal Information</h2>
        </div>

        {error && <div className="account-form-error">{error}</div>}
        {message && <div className="account-form-success">{message}</div>}

        <div className="account-form-grid">
          <label className="account-form-field">
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              required
            />
          </label>

          <label className="account-form-field">
            <span>Email Address</span>
            <input
              type="email"
              value={user?.email || ""}
              readOnly
              disabled
            />
            <small>Email address cannot be changed here.</small>
          </label>

          <label className="account-form-field">
            <span>Phone Number</span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Enter your phone number"
              required
            />
          </label>

          <label className="account-form-field">
            <span>Account Role</span>
            <input
              type="text"
              value={user?.role || "customer"}
              readOnly
              disabled
            />
          </label>

          <label className="account-form-field account-address-field">
            <span>Address</span>
            <textarea
              rows="3"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Enter your address"
            />
          </label>
        </div>

        <div className="account-edit-actions">
          <button
            type="button"
            className="account-cancel-button"
            onClick={() => navigate("/profile")}
            disabled={saving || removing}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="account-save-button"
            disabled={saving || removing}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
