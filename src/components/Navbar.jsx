import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

export default function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  const navStyle = {
    width: "100%",
    background: "#ffffff",
    borderBottom: "1px solid #cbd5e1",
    padding: "10px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  };

  const leftStyle = {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  };

  const rightStyle = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  };

  const buttonStyle = {
    padding: "8px 14px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontSize: "13px",
  };

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
  };

  const redButtonStyle = {
    ...buttonStyle,
    background: "#dc2626",
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setUser(null);
        setRole(null);
        return;
      }

      setUser(user);

      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setRole(userSnap.data().role);
        }
      } catch (error) {
        console.log(error);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const goDashboard = () => {
    if (role === "client") navigate("/client");
    else if (role === "worker") navigate("/worker");
    else if (role === "admin") navigate("/admin");
  };

  return (
    <div style={navStyle}>
      {/* LEFT */}
      <div style={leftStyle}>
        <h2 style={{ cursor: "pointer" }} onClick={goDashboard}>
          FixSure
        </h2>

        {role && (
          <span style={{ fontSize: "13px", color: "#64748b" }}>
            ({role})
          </span>
        )}
      </div>

      {/* RIGHT */}
      <div style={rightStyle}>
        {!user ? (
          <>
            <button
              style={buttonStyle}
              onClick={() => navigate("/")}
            >
              Login
            </button>
          </>
        ) : (
          <>
            {role === "client" && (
              <>
                <button
                  style={buttonStyle}
                  onClick={() => navigate("/client")}
                >
                  Dashboard
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/client/create-job")}
                >
                  Create Job
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/client/payments")}
                >
                  Payments
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/client/reviews")}
                >
                  Reviews
                </button>

                <button
                  style={grayButtonStyle}
                  onClick={() => navigate("/client/profile")}
                >
                  Profile
                </button>
              </>
            )}

            {role === "worker" && (
              <>
                <button
                  style={buttonStyle}
                  onClick={() => navigate("/worker")}
                >
                  Dashboard
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/worker/jobs")}
                >
                  Jobs
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/worker/earnings")}
                >
                  Earnings
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/worker/reviews")}
                >
                  Reviews
                </button>

                <button
                  style={grayButtonStyle}
                  onClick={() => navigate("/worker/profile")}
                >
                  Profile
                </button>
              </>
            )}

            {role === "admin" && (
              <>
                <button
                  style={buttonStyle}
                  onClick={() => navigate("/admin")}
                >
                  Dashboard
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/admin/approve-workers")}
                >
                  Workers
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/admin/reports")}
                >
                  Reports
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/admin/reviews")}
                >
                  Reviews
                </button>

                <button
                  style={buttonStyle}
                  onClick={() => navigate("/admin/payments")}
                >
                  Payments
                </button>
              </>
            )}

            <button style={redButtonStyle} onClick={logout}>
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}