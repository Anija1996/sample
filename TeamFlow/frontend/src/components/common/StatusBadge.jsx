function StatusBadge({ status, type = "status" }) {
  if (!status) return null;

  const className = status
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <>
      <span className={`status-badge ${type}-${className}`}>
        <span className="status-badge-dot" />
        {status}
      </span>

      <style>{`
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          width: fit-content;
          padding: 6px 11px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 650;
          white-space: nowrap;
          background: #f1f0ed;
          color: #68665f;
        }

        .status-badge-dot {
          width: 6px;
          height: 6px;
          flex: 0 0 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .status-to-do,
        .status-pending {
          background: #f1f0ed;
          color: #77736b;
        }

        .status-in-progress {
          background: #fff1df;
          color: #b96c28;
        }

        .status-completed,
        .status-active {
          background: #e8f4eb;
          color: #438454;
        }

        .status-overdue,
        .status-inactive,
        .status-cancelled {
          background: #fbeaea;
          color: #bd5151;
        }

        .priority-low {
          background: #eaf3ed;
          color: #52835e;
        }

        .priority-medium {
          background: #fff3df;
          color: #ae792e;
        }

        .priority-high {
          background: #fbeaea;
          color: #bd5151;
        }
      `}</style>
    </>
  );
}

export default StatusBadge;