import StatusBadge from "./StatusBadge";

export default function BidCard({
  bid,
  onSelect,
  onAccept,
  onReject,
  showActions = true,
}) {
  if (!bid) return null;

  const cardStyle = {
    border: "1px solid #cbd5e1",
    borderRadius: "16px",
    padding: "16px",
    marginTop: "12px",
    background: "#ffffff",
  };

  const buttonStyle = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    marginRight: "10px",
    marginTop: "10px",
  };

  const greenButtonStyle = {
    ...buttonStyle,
    background: "#16a34a",
  };

  const redButtonStyle = {
    ...buttonStyle,
    background: "#dc2626",
  };

  return (
    <div style={cardStyle}>
      <p><strong>Worker:</strong> {bid.workerName || "-"}</p>
      <p><strong>Phone:</strong> {bid.workerPhone || "-"}</p>
      <p><strong>Skill:</strong> {bid.workerSkill || "-"}</p>
      <p><strong>Price:</strong> {bid.price ?? 0}</p>
      <p><strong>Message:</strong> {bid.message || "No message"}</p>

      <p>
        <strong>Status:</strong>{" "}
        <StatusBadge type="bid" status={bid.status || "pending"} />
      </p>

      <p>
        <strong>Created At:</strong>{" "}
        {bid.createdAt?.seconds
          ? new Date(bid.createdAt.seconds * 1000).toLocaleString()
          : "-"}
      </p>

      {showActions && (
        <div style={{ marginTop: "12px" }}>
          {onSelect && bid.status !== "accepted" && (
            <button style={buttonStyle} onClick={() => onSelect(bid)}>
              Select Worker
            </button>
          )}

          {onAccept && (
            <button style={greenButtonStyle} onClick={() => onAccept(bid)}>
              Accept
            </button>
          )}

          {onReject && (
            <button style={redButtonStyle} onClick={() => onReject(bid)}>
              Reject
            </button>
          )}
        </div>
      )}
    </div>
  );
}