// ===============================
// DEADLINE UTILS
// ===============================

// Convert any input to valid Date
export const parseDate = (value) => {
  if (!value) return null;

  try {
    return new Date(value);
  } catch {
    return null;
  }
};

// ===============================
// GET TIME DIFFERENCE (ms)
// ===============================
export const getTimeRemainingMs = (deadline) => {
  const end = parseDate(deadline);
  if (!end) return 0;

  const now = new Date();
  return end.getTime() - now.getTime();
};

// ===============================
// CHECK IF EXPIRED
// ===============================
export const isExpired = (deadline) => {
  return getTimeRemainingMs(deadline) <= 0;
};

// ===============================
// FORMAT COUNTDOWN
// ===============================
export const formatCountdown = (deadline) => {
  const diff = getTimeRemainingMs(deadline);

  if (diff <= 0) return "Expired";

  const totalSeconds = Math.floor(diff / 1000);

  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
};

// ===============================
// DETAILED FORMAT
// ===============================
export const formatFullDate = (value) => {
  const date = parseDate(value);
  if (!date) return "-";

  return date.toLocaleString();
};

// ===============================
// DEADLINE STATUS COLOR
// ===============================
export const getDeadlineColor = (deadline) => {
  const diff = getTimeRemainingMs(deadline);

  if (diff <= 0) return "#dc2626"; // red (expired)

  const hours = diff / (1000 * 60 * 60);

  if (hours < 2) return "#dc2626"; // very urgent
  if (hours < 12) return "#f59e0b"; // warning
  return "#16a34a"; // safe
};