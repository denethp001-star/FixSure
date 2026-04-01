import StatusBadge from "./StatusBadge";

export default function ReviewCard({
  review,
  onApprove,
  onReject,
  showActions = false,
}) {
  if (!review) return null;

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

  const numericRating = Number(review.rating || 0);
  const ratingStars =
    "★".repeat(Math.max(0, Math.min(5, Math.round(numericRating)))) +
    "☆".repeat(5 - Math.max(0, Math.min(5, Math.round(numericRating))));

  return (
    <div style={cardStyle}>
      <p><strong>Job ID:</strong> {review.jobId || "-"}</p>
      <p><strong>Client ID:</strong> {review.clientId || "-"}</p>
      <p><strong>Worker ID:</strong> {review.workerId || "-"}</p>

      <p>
        <strong>Rating:</strong> {numericRating.toFixed(1)}{" "}
        <span style={{ color: "#f59e0b" }}>{ratingStars}</span>
      </p>

      <p><strong>Comment:</strong> {review.comment || "No comment"}</p>

      <p>
        <strong>Status:</strong>{" "}
        <StatusBadge type="review" status={review.status || "pending"} />
      </p>

      <p><strong>Approved:</strong> {review.approved ? "Yes" : "No"}</p>

      <p>
        <strong>Created At:</strong>{" "}
        {review.createdAt?.seconds
          ? new Date(review.createdAt.seconds * 1000).toLocaleString()
          : "-"}
      </p>

      {showActions && (
        <div style={{ marginTop: "12px" }}>
          {onApprove && (
            <button
              style={greenButtonStyle}
              onClick={() => onApprove(review)}
            >
              Approve
            </button>
          )}

          {onReject && (
            <button
              style={redButtonStyle}
              onClick={() => onReject(review)}
            >
              Reject
            </button>
          )}
        </div>
      )}
    </div>
  );
}