const INDIA_TIME_ZONE = "Asia/Kolkata";

export const formatAttendanceDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

export const formatAttendanceTime = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
};
