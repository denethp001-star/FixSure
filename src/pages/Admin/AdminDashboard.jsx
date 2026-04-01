import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import Navbar from "../../components/Navbar";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
  };

  const containerStyle = {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "20px",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
  };

  const summaryGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  };

  const summaryCardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "16px",
    padding: "16px",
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

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(
        snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
      );
      setLoading(false);
    });

    const unsubJobs = onSnapshot(collection(db, "jobs"), (snapshot) => {
      setJobs(
        snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
      );
    });

    const unsubPayments = onSnapshot(collection(db, "payments"), (snapshot) => {
      setPayments(
        snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
      );
    });

    const unsubReviews = onSnapshot(collection(db, "reviews"), (snapshot) => {
      setReviews(
        snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
      );
    });

    const unsubReports = onSnapshot(collection(db, "reports"), (snapshot) => {
      setReports(
        snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
      );
    });

    return () => {
      unsubUsers();
      unsubJobs();
      unsubPayments();
      unsubReviews();
      unsubReports();
    };
  }, []);

  const handleLogout = async () => {
    sessionStorage.removeItem("fixsure_admin_verified");
    await signOut(auth);
    navigate("/");
  };

  const totalWorkers = users.filter((u) => u.role === "worker").length;
  const totalClients = users.filter((u) => u.role === "client").length;
  const pendingWorkers = users.filter(
    (u) => u.role === "worker" && u.verificationStatus === "pending"
  ).length;
  const verifiedWorkers = users.filter(
    (u) => u.role === "worker" && u.verificationStatus === "verified"
  ).length;

  const openJobs = jobs.filter((j) => j.status === "open").length;
  const activeJobs = jobs.filter(
    (j) =>
      j.status === "accepted_by_worker" ||
      j.status === "confirmed_by_client"
  ).length;
  const completedJobs = jobs.filter((j) => j.status === "completed").length;

  const pendingReviews = reviews.filter((r) => r.approved === false).length;
  const pendingReports = reports.filter(
    (r) => r.status === "pending" || r.approved === false
  ).length;

  const holdingPayments = payments.filter((p) => p.status === "holding").length;
  const paidPayments = payments.filter((p) => p.status === "paid").length;
  const totalCommission = payments.reduce(
    (sum, p) => sum + Number(p.commission || 0),
    0
  );

  if (loading) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading admin dashboard...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Navbar />

      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Admin Dashboard</h1>
          <p>Welcome Admin</p>

          <button
            style={buttonStyle}
            onClick={() => navigate("/admin/approve-workers")}
          >
            Approve Workers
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
            Reviews Approval
          </button>

          <button
            style={buttonStyle}
            onClick={() => navigate("/admin/payments")}
          >
            Payments Monitor
          </button>

          <button
            style={buttonStyle}
            onClick={() => navigate("/admin/users")}
          >
            Users Management
          </button>

          <button style={redButtonStyle} onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div style={summaryGridStyle}>
          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Users</h3>
            <p><strong>Clients:</strong> {totalClients}</p>
            <p><strong>Workers:</strong> {totalWorkers}</p>
            <p><strong>Verified Workers:</strong> {verifiedWorkers}</p>
            <p><strong>Pending Workers:</strong> {pendingWorkers}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Jobs</h3>
            <p><strong>Open:</strong> {openJobs}</p>
            <p><strong>Active:</strong> {activeJobs}</p>
            <p><strong>Completed:</strong> {completedJobs}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Moderation</h3>
            <p><strong>Pending Reviews:</strong> {pendingReviews}</p>
            <p><strong>Pending Reports:</strong> {pendingReports}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Payments</h3>
            <p><strong>Holding:</strong> {holdingPayments}</p>
            <p><strong>Paid:</strong> {paidPayments}</p>
            <p><strong>Total Commission:</strong> {totalCommission}</p>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>Quick Admin Notes</h2>
          <ul style={{ marginBottom: 0 }}>
            <li>Approve or reject new worker registrations.</li>
            <li>Review client/worker reports and decide whether to apply penalties.</li>
            <li>Approve reviews before they become visible publicly.</li>
            <li>Monitor payments, platform commission, and worker release amounts.</li>
            <li>Update or correct ratings manually when needed.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}