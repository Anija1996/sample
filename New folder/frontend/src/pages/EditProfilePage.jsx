
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  getCurrentUser,
  updateProfile
} from "../services/authService";

function EditProfilePage() {
  const { token, updateAuthUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const result = await getCurrentUser(token);

      setName(result.data.name || "");
      setPhone(result.data.phone || "");
      setEmail(result.data.email || "");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    if (phone && phone.length !== 10) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    setSaving(true);

    try {
      const result = await updateProfile(
        {
          name: name.trim(),
          phone
        },
        token
      );

      updateAuthUser(result.data);
      navigate("/profile");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="container-fluid py-3">
      <h3>Edit Profile</h3>
      <p className="text-muted">Update your personal information.</p>

      <div className="card p-4">
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="profile-name" className="form-label">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              className="form-control"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="profile-email" className="form-label">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              className="form-control"
              value={email}
              disabled
            />
          </div>

          <div className="mb-3">
            <label htmlFor="profile-phone" className="form-label">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              className="form-control"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
              }
              maxLength={10}
              inputMode="numeric"
              placeholder="10-digit phone number"
            />
            <small className="text-muted">
              Enter exactly 10 digits, or leave blank.
            </small>
          </div>

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/profile")}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfilePage;
