import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function ReportsPage() {
  const navigate = useNavigate();

  const [adminProfile, setAdminProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [message, setMessage] = useState("");

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "20px",
  };

  const containerStyle = {
    maxWidth: "1100px",
    margin: "0 auto",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    marginTop: "8px",
    boxSizing: "border-box",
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

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setAdminProfile(userSnap.data());
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const unsubReports = onSnapshot(collection(db, "reports"), (snapshot) => {
      const allReports = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      allReports.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setReports(allReports);
    });

    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const allUsers = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setUsers(allUsers);
    });

    return () => {
      unsubReports();
      unsubUsers();
    };
  }, []);

  const getUserName = (uid) => {
    const found = users.find((u) => u.uid === uid);
    return found?.name || uid || "-";
  };

  const approveReport = async (report) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "reports", report.id), {
        approved: true,
        status: "approved",
      });

      const reportedUser = users.find((u) => u.uid === report.reportedId);

      if (reportedUser) {
        const currentRating = Number(reportedUser.rating || 0);
        const currentReports = Number(reportedUser.reports || 0);

        await updateDoc(doc(db, "users", reportedUser.id), {
          rating: currentRating > 0 ? currentRating - 1 : 0,
          reports: currentReports + 1,
        });
      }

      setMessage("Report approved and rating reduced.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const rejectReport = async (reportId) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "reports", reportId), {
        approved: false,
        status: "rejected",
      });

      setMessage("Report rejected.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = async () => {
    sessionStorage.removeItem("fixsure_admin_verified");
    await signOut(auth);
    navigate("/");
  };

  const getStatusColor = (status) => {
    if (status === "approved") return "#16a34a";
    if (status === "pending") return "#f59e0b";
    if (status === "rejected") return "#dc2626";
    return "#64748b";
  };

  const filteredReports =
    filterStatus === "all"
      ? reports
      : reports.filter((report) => report.status === filterStatus);

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading reports...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Reports Management</h1>
          <p>Welcome {adminProfile?.name || "Admin"}</p>

          <button
            style={grayButtonStyle}
            onClick={() => navigate("/admin")}
          >
            Back to Dashboard
          </button>

          <button
            style={redButtonStyle}
            onClick={logout}
          >
            Logout
          </button>

          {message && (
            <p style={{ marginTop: "12px", color: "#2563eb" }}>{message}</p>
          )}
        </div>

        <div style={cardStyle}>
          <h2>Filter Reports</h2>
          <select
            style={inputStyle}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Reports</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div style={cardStyle}>
          <h2>All Reports</h2>

          {filteredReports.length === 0 && <p>No reports found.</p>}

          {filteredReports.map((report) => (
            <div
              key={report.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <p><strong>Reporter:</strong> {getUserName(report.reporterId)}</p>
              <p><strong>Reported User:</strong> {getUserName(report.reportedId)}</p>
              <p><strong>Type:</strong> {report.type || "-"}</p>
              <p><strong>Reason:</strong> {report.reason || "-"}</p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  style={{
                    color: getStatusColor(report.status || "pending"),
                    fontWeight: "bold",
                  }}
                >
                  {report.status || "pending"}
                </span>
              </p>

              <p><strong>Approved:</strong> {report.approved ? "Yes" : "No"}</p>

              <p>
                <strong>Created At:</strong>{" "}
                {report.createdAt?.seconds
                  ? new Date(report.createdAt.seconds * 1000).toLocaleString()
                  : "-"}
              </p>

              <button
                style={greenButtonStyle}
                onClick={() => approveReport(report)}
              >
                Approve Report
              </button>

              <button
                style={redButtonStyle}
                onClick={() => rejectReport(report.id)}
              >
                Reject Report
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}