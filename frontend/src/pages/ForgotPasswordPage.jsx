
import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authService";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const result = await forgotPassword(cleanEmail);
      setMessage(result.message);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center tf-forgot-page p-3">
      <div className="card border-0 shadow-sm tf-forgot-card w-100">
        <div className="card-body p-4 p-md-5">

          <Link to="/" className="text-decoration-none fw-bold fs-4 tf-forgot-brand">
            <span className="tf-forgot-icon me-2">T</span>
            TeamFlow
          </Link>

          <div className="mt-5 mb-4">
            <small className="tf-forgot-orange fw-bold">
              ACCOUNT RECOVERY
            </small>

            <h2 className="fw-bold mt-3">Forgot Password?</h2>

            <p className="text-secondary">
              Don't worry. Enter your registered email address
              and we'll help you reset your password.
            </p>
          </div>

          {message && (
            <div className="alert alert-success py-2">
              {message}
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="email" className="form-label fw-semibold">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                className="form-control tf-forgot-input"
                placeholder="Enter your registered email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn tf-forgot-button w-100"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="text-center mt-4">
            <Link to="/login" className="tf-forgot-link">
              ← Back to Login
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
