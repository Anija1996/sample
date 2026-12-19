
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
        err.message || "Unable to send password reset instructions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <h1>Forgot Password?</h1>
          <p>
            Enter your registered email address. We will send you a
            password reset link.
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
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <Link to="/login" className="auth-link">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
