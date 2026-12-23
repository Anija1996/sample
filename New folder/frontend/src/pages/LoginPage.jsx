
import { useState } from "react";
import { Link } from "react-router-dom";
import useLogin from "../hooks/useLogin";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");

  const { handleLogin, loading, error } = useLogin();

  const handleSubmit = (event) => {
    event.preventDefault();
    setEmailError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    handleLogin(cleanEmail, password);
  };

  return (
    <div className="container-fluid p-0 tf-login-page">
      <div className="row g-0 min-vh-100">

        <div className="col-lg-6 tf-login-dark text-white p-4 p-md-5 d-flex align-items-center">
          <div className="w-100 mx-auto tf-login-content">

            <Link to="/" className="text-white text-decoration-none fs-4 fw-bold">
              <span className="tf-login-icon me-2">T</span>
              TeamFlow
            </Link>

            <div className="my-5">
              <small className="tf-orange fw-bold">
                YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
              </small>

              <h1 className="display-5 fw-bold my-4">
                Work better.
                <br />
                Achieve <span className="tf-orange">together.</span>
              </h1>

              <p className="text-white-50 lh-lg">
                Bring your projects, people and tasks together
                in one organized workspace. Stay focused,
                stay connected, and move every project forward.
              </p>

              <div className="mt-4">
                <p>✓ Manage projects with clarity</p>
                <p>✓ Stay on top of every task</p>
                <p>✓ Keep your team aligned</p>
              </div>
            </div>

            <small className="text-white-50">
              Organize better. Achieve more.
            </small>

          </div>
        </div>

        <div className="col-lg-6 tf-login-light d-flex align-items-center justify-content-center p-4">
          <div className="card border-0 shadow-sm tf-login-card w-100">

            <div className="card-body p-4 p-md-5">

              <small className="tf-orange fw-bold">
                TEAMFLOW WORKSPACE
              </small>

              <h2 className="fw-bold mt-3">Welcome</h2>
              <p className="text-secondary mb-4">
                Sign in to continue to your workspace.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="email" className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    className="form-control tf-login-input"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setEmailError("");
                    }}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label fw-semibold">
                    Password
                  </label>

                  <input
                    id="password"
                    type="password"
                    className="form-control tf-login-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>

                {emailError && (
                  <div className="alert alert-danger py-2">
                    {emailError}
                  </div>
                )}

                {error && (
                  <div className="alert alert-danger py-2">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn tf-login-button w-100 mt-3"
                  disabled={loading}
                >
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </form>

              <div className="text-end mt-3">
                <Link to="/forgot-password" className="tf-login-link">
                  Forgot Password?
                </Link>
              </div>

              <hr className="my-4" />

              <p className="text-secondary text-center small mb-0">
                Secure access to your TeamFlow workspace.
              </p>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default LoginPage;
