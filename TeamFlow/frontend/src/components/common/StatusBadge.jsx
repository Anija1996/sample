
function StatusBadge({ status, type = "status" }) {
  if (!status) return null;

  const className = status
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`status-badge ${type}-${className}`}>
      {status}
    </span>
  );
}

export default StatusBadge;
