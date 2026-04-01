// ===============================
// ROLE REDIRECT UTILITY
// ===============================

export const getRedirectPathByRole = (role) => {
  switch (role) {
    case "client":
      return "/client";
    case "worker":
      return "/worker";
    case "admin":
      return "/admin";
    default:
      return "/";
  }
};

// ===============================
// SAFE NAVIGATION HELPER
// ===============================

export const redirectByRole = (navigate, role) => {
  const path = getRedirectPathByRole(role);
  navigate(path);
};

// ===============================
// PROTECTED ROUTE CHECK
// ===============================

export const isAuthorizedRole = (userRole, allowedRoles = []) => {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
};