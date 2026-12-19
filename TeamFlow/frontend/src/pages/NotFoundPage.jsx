
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="login-page">
      <div className="login-panel text-center">
        <h1 style={{ fontSize: "64px", marginBottom: "10px" }}>
          404
        </h1>

        <h2>Page Not Found</h2>

        <p>
          Sorry, the page you are looking for does not exist
          or may have been moved.
        </p>

        <Link to="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
