function Loading({ message = "Loading..." }) {
  return (
    <div
      className="loading-screen teamflow-loading"
      role="status"
      aria-live="polite"
    >
      <div className="loading-spinner" aria-hidden="true" />

      <p>{message}</p>

      <style>{`
        .teamflow-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 220px;
          padding: 30px;
          gap: 14px;
        }

        .teamflow-loading .loading-spinner {
          width: 38px;
          height: 38px;
          border: 3px solid #f0e8dd;
          border-top-color: #d17d3f;
          border-radius: 50%;
          animation: teamflow-spin .8s linear infinite;
        }

        .teamflow-loading p {
          margin: 0;
          color: #858178;
          font-size: 13px;
        }

        @keyframes teamflow-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .teamflow-loading .loading-spinner {
            animation-duration: 2s;
          }
        }
      `}</style>
    </div>
  );
}

export default Loading;