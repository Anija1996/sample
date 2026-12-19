
import { useState } from "react";
import { Link } from "react-router-dom";
import Field from "../components/common/Field";
import { forgotPassword } from "../services/authService";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitForm = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);

    try {
      const result = await forgotPassword(trimmedEmail);

      setMessage(
        result?.message ||
          "If an account exists for this email, password reset instructions will be sent to your registered email address."
      );

      setEmail("");
    } catch (err) {
      setError(
        err.message ||
          "Unable to send password reset instructions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page">
      <div className="auth-decoration">
        <div className="auth-decoration-content">
          <div className="auth-logo-mark">✦</div>
          <h1>TeamFlow</h1>
          <p>
            Bring your projects, people and tasks together
            in one organized workspace.
          </p>

          <div className="auth-feature-list">
            <div>
              <span>✓</span>
              <p>Manage projects with clarity</p>
            </div>
            <div>
              <span>✓</span>
              <p>Stay on top of every task</p>
            </div>
            <div>
              <span>✓</span>
              <p>Keep your team aligned</p>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card login-card">
          <div className="auth-brand">
            <span className="auth-eyebrow">
              ACCOUNT RECOVERY
            </span>
            <h2>Forgot Password?</h2>
            <p>
              Enter your registered email address and
              we'll send you instructions to reset your password.
            </p>
          </div>

          <form className="form-stack" onSubmit={submitForm}>
            <Field
              label="Email Address"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your registered email"
              required
              disabled={loading}
            />

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="form-success" role="status">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary login-submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="auth-footer">
            <Link to="/login" className="auth-link">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
