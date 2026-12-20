
import { Link } from "react-router-dom";
import Field from "../components/common/Field";
import { useState } from "react";
import { forgotPassword } from "../services/authService";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await forgotPassword(email.trim());
      setMessage(response.message || "Password reset instructions have been sent.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to process your request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page teamflow-login">
      <div className="auth-decoration">
        <div className="auth-decoration-content">
          <Link to="/" className="login-brand">
            <span className="login-brand-icon">T</span>
            <span>TeamFlow</span>
          </Link>

          <span className="login-eyebrow">
            YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
          </span>

          <h1>
            Work better.
            <br />
            Achieve <span>together.</span>
          </h1>

          <p className="login-description">
            Bring your projects, people and tasks together
            in one organized workspace. Stay focused,
            stay connected, and move every project forward.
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

          <div className="login-decoration-footer">
            Organize better. Achieve more.
          </div>
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card login-card">
          <div className="auth-brand">
            <span className="auth-eyebrow">
              TEAMFLOW WORKSPACE
            </span>

            <h2>Forgot Password?</h2>

            <p>
              Enter your registered email address to reset your password.
            </p>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <Field
              label="Email Address"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            {message && (
              <p className="form-success" role="status">
                {message}
              </p>
            )}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary login-submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-footer">
            <Link to="/login" className="auth-link">
              ← Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
