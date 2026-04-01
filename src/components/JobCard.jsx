import StatusBadge from "./StatusBadge";
import { formatCountdown, formatFullDate, getDeadlineColor } from "../utils/deadlineUtils";

export default function JobCard({
  job,
  onView,
  onCancel,
  onConfirm,
  onSelectWorker,
  onChat,
  showActions = true,
}) {
  if (!job) return null;

  const cardStyle = {
    border: "1px solid #cbd5e1",
    borderRadius: "16px",
    padding: "16px",
    marginTop: "16px",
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

  const redButtonStyle = {
    ...buttonStyle,
    background: "#dc2626",
  };

  const greenButtonStyle = {
    ...buttonStyle,
    background: "#16a34a",
  };

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
  };

  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>{job.service || "Untitled Job"}</h3>

      <p><strong>Main Category:</strong> {job.mainCategory || "-"}</p>
      <p><strong>Sub Category:</strong> {job.subCategory || "-"}</p>
      <p><strong>Service Mode:</strong> {job.serviceMode || "-"}</p>
      <p><strong>Phone:</strong> {job.phone || "-"}</p>
      <p><strong>Address:</strong> {job.address || "-"}</p>
      <p><strong>Problem:</strong> {job.problem || "-"}</p>
      <p><strong>Date:</strong> {job.serviceDate || "-"}</p>
      <p><strong>Time:</strong> {job.serviceTime || "-"}</p>
      <p><strong>Pricing Type:</strong> {job.pricingType || "bidding"}</p>

      {job.pricingType === "fixed" && (
        <p><strong>Fixed Price:</strong> {job.fixedPrice ?? 0}</p>
      )}

      <p><strong>Permanent Location:</strong> {job.permanentLocation || "-"}</p>
      <p><strong>Current Location:</strong> {job.currentLocation || "-"}</p>

      <p>
        <strong>Status:</strong>{" "}
        <StatusBadge type="job" status={job.status || "open"} />
      </p>

      {job.deadline && (
        <>
          <p><strong>Deadline:</strong> {formatFullDate(job.deadline)}</p>
          <p>
            <strong>Countdown:</strong>{" "}
            <span
              style={{
                color: getDeadlineColor(job.deadline),
                fontWeight: "bold",
              }}
            >
              {formatCountdown(job.deadline)}
            </span>
          </p>
        </>
      )}

      {job.workerRequestedDeadline && (
        <p>
          <strong>Requested New Deadline:</strong>{" "}
          {formatFullDate(job.workerRequestedDeadline)}
        </p>
      )}

      {job.media?.length > 0 && (
        <div style={{ marginTop: "12px" }}>
          <strong>Media:</strong>
          {job.media.map((item, index) => (
            <div key={index}>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.type === "image" ? "View Image" : "View Video"}
              </a>
            </div>
          ))}
        </div>
      )}

      {showActions && (
        <div style={{ marginTop: "12px" }}>
          {onView && (
            <button style={buttonStyle} onClick={() => onView(job)}>
              View Details
            </button>
          )}

          {onChat && (
            <button style={grayButtonStyle} onClick={() => onChat(job)}>
              Open Chat
            </button>
          )}

          {onConfirm && job.status === "accepted_by_worker" && (
            <button style={greenButtonStyle} onClick={() => onConfirm(job)}>
              Confirm Worker
            </button>
          )}

          {onCancel &&
            (job.status === "open" || job.status === "accepted_by_worker") && (
              <button style={redButtonStyle} onClick={() => onCancel(job)}>
                Cancel Job
              </button>
            )}

          {onSelectWorker && job.status === "open" && (
            <button style={buttonStyle} onClick={() => onSelectWorker(job)}>
              Select Worker
            </button>
          )}
        </div>
      )}
    </div>
  );
}