import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { getRedirectPathByRole } from "../utils/roleRedirect";
import { ADMIN_EMAIL } from "../config/adminConfig";

export default function ProtectedRoute({
  children,
  allowedRole,
  allowedRoles,
}) {
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      if (!user) {
        setUserRole(null);
        setIsAllowed(false);
        setLoading(false);
        return;
      }

      try {
        if (user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          const role = "admin";
          setUserRole(role);

          const roles = allowedRoles
            ? allowedRoles
            : allowedRole
            ? [allowedRole]
            : [];

          if (roles.length === 0) {
            setIsAllowed(true);
          } else {
            setIsAllowed(roles.includes(role));
          }

          setLoading(false);
          return;
        }

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          setUserRole(null);
          setIsAllowed(false);
          setLoading(false);
          return;
        }

        const role = userSnap.data().role;
        setUserRole(role);

        const roles = allowedRoles
          ? allowedRoles
          : allowedRole
          ? [allowedRole]
          : [];

        if (roles.length === 0) {
          setIsAllowed(true);
        } else {
          setIsAllowed(roles.includes(role));
        }
      } catch (error) {
        console.error("ProtectedRoute error:", error);
        setIsAllowed(false);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [allowedRole, JSON.stringify(allowedRoles)]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#f1f5f9",
          fontSize: "18px",
          fontWeight: "500",
        }}
      >
        Loading...
      </div>
    );
  }

  if (!isAllowed) {
    if (userRole) {
      return <Navigate to={getRedirectPathByRole(userRole)} replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
}