// ===============================
// STATUS COLORS (GLOBAL)
// ===============================

// Job Status
export const getJobStatusColor = (status) => {
  switch (status) {
    case "open":
      return "#f59e0b"; // yellow
    case "accepted_by_worker":
      return "#2563eb"; // blue
    case "confirmed_by_client":
      return "#7c3aed"; // purple
    case "completed":
      return "#16a34a"; // green
    case "cancelled":
      return "#64748b"; // gray
    case "rejected":
      return "#dc2626"; // red
    default:
      return "#334155"; // default dark
  }
};

// Bid Status
export const getBidStatusColor = (status) => {
  switch (status) {
    case "accepted":
      return "#16a34a";
    case "rejected":
      return "#dc2626";
    case "pending":
      return "#f59e0b";
    default:
      return "#334155";
  }
};

// Payment Status
export const getPaymentStatusColor = (status) => {
  switch (status) {
    case "paid":
      return "#16a34a";
    case "holding":
      return "#f59e0b";
    case "unpaid":
      return "#dc2626";
    default:
      return "#334155";
  }
};

// Review Status
export const getReviewStatusColor = (status) => {
  switch (status) {
    case "approved":
      return "#16a34a";
    case "pending":
      return "#f59e0b";
    case "rejected":
      return "#dc2626";
    default:
      return "#334155";
  }
};

// Report Status
export const getReportStatusColor = (status) => {
  switch (status) {
    case "approved":
      return "#dc2626"; // serious
    case "pending":
      return "#f59e0b";
    case "rejected":
      return "#16a34a";
    default:
      return "#334155";
  }
};

// Worker Verification
export const getVerificationColor = (status) => {
  switch (status) {
    case "verified":
      return "#16a34a";
    case "pending":
      return "#f59e0b";
    case "rejected":
      return "#dc2626";
    default:
      return "#334155";
  }
};

// Worker Stage
export const getWorkerStageColor = (stage) => {
  switch (stage) {
    case "expert":
      return "#16a34a";
    case "intermediate":
      return "#2563eb";
    case "beginner":
      return "#f59e0b";
    default:
      return "#334155";
  }
};