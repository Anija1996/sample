import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="login-page teamflow-not-found">
      <div className="login-panel text-center">
        <div className="not-found-illustration">
          <span>404</span>
        </div>

        <h2>Page Not Found</h2>

        <p>
          Sorry, the page you are looking for does not exist
          or may have been moved.
        </p>

        <Link to="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </Link>
      </div>

      <style>{`
        .teamflow-not-found {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background: #f7f5ef;
        }

        .teamflow-not-found .login-panel {
          width: 100%;
          max-width: 450px;
          padding: 42px 30px;
          border: 1px solid #ebe5da;
          border-radius: 20px;
          background: #fff;
          box-shadow: 0 12px 35px rgba(35,30,20,.06);
        }

        .not-found-illustration {
          display: grid;
          place-items: center;
          width: 150px;
          height: 120px;
          margin: 0 auto 22px;
          border-radius: 22px;
          background: #fff1e4;
          color: #ce7b3c;
        }

        .not-found-illustration span {
          font-size: 48px;
          font-weight: 800;
          letter-spacing: -3px;
        }

        .teamflow-not-found h2 {
          margin-bottom: 10px;
          color: #292822;
        }

        .teamflow-not-found p {
          margin: 0 0 24px;
          color: #858178;
          font-size: 14px;
          line-height: 1.7;
        }
      `}</style>
    </div>
  );
}

export default NotFoundPage;