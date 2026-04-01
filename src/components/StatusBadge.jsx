import {
  getJobStatusColor,
  getBidStatusColor,
  getPaymentStatusColor,
  getReviewStatusColor,
  getReportStatusColor,
  getVerificationColor,
  getWorkerStageColor,
} from "../utils/statusColors";

export default function StatusBadge({ type = "job", status }) {
  const getColor = () => {
    switch (type) {
      case "job":
        return getJobStatusColor(status);
      case "bid":
        return getBidStatusColor(status);
      case "payment":
        return getPaymentStatusColor(status);
      case "review":
        return getReviewStatusColor(status);
      case "report":
        return getReportStatusColor(status);
      case "verification":
        return getVerificationColor(status);
      case "stage":
        return getWorkerStageColor(status);
      default:
        return "#334155";
    }
  };

  const color = getColor();

  const style = {
    display: "inline-block",
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
    color: color,
    background: `${color}20`, // light background
    border: `1px solid ${color}40`,
    textTransform: "capitalize",
  };

  return <span style={style}>{status || "unknown"}</span>;
}