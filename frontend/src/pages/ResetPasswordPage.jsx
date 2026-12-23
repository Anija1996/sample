
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/authService";

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ];

  const score = checks.filter(Boolean).length;

  const strength =
    score <= 2 ? "Weak" : score <= 4 ? "Medium" : "Strong";

  const match = confirmPassword && password === confirmPassword;
  const mismatch = confirmPassword && password !== confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Invalid or missing reset link.");
      return;
    }

    if (score !== 5) {
      setError("Please enter a strong password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await resetPassword(token, password);
      setMessage(result.message);
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tf-reset-page container-fluid d-flex align-items-center justify-content-center">
      <div className="tf-reset-card shadow-sm">

        <h4 className="fw-bold mb-1">
          Team<span className="tf-reset-orange">Flow</span>
        </h4>

        <h2 className="fw-bold mt-4">Reset Password</h2>

        <p className="text-muted mb-4">
          Create a new password for your account.
        </p>

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {!message && (
          <form onSubmit={handleSubmit}>

            <label className="form-label fw-semibold">
              New Password
            </label>

            <div className="tf-password-input mb-2">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {password && (
              <div className="tf-password-strength">
                <div className="d-flex justify-content-between">
                  <span>Password strength</span>
                  <span className={`tf-strength-${strength.toLowerCase()}`}>
                    {strength}
                  </span>
                </div>

                <div className="progress my-1" style={{ height: "5px" }}>
                  <div
                    className={`progress-bar tf-bar-${strength.toLowerCase()}`}
                    style={{ width: `${score * 20}%` }}
                  />
                </div>

                <small className="text-muted">
                  Minimum 8 characters, uppercase, lowercase, number and special character.
                </small>
              </div>
            )}

            <label className="form-label fw-semibold mt-3">
              Confirm New Password
            </label>

            <div className="tf-password-input">
              <input
                type={showConfirm ? "text" : "password"}
                className="form-control"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>

            {mismatch && (
              <small className="text-danger d-block mt-2">
                Passwords do not match.
              </small>
            )}

            {match && (
              <small className="text-success d-block mt-2">
                Passwords match.
              </small>
            )}

            <button
              type="submit"
              className="btn tf-reset-button"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

          </form>
        )}

        <div className="text-center mt-4">
          <Link to="/login" className="tf-reset-link">
            Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
}

export default ResetPasswordPage;
