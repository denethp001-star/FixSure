import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function ApproveWorkersPage() {
  const navigate = useNavigate();

  const [adminProfile, setAdminProfile] = useState(null);
  const [workers, setWorkers] = useState([]);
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
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const allUsers = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      const workerUsers = allUsers.filter((user) => user.role === "worker");

      workerUsers.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });

      setWorkers(workerUsers);
    });

    return () => unsubscribe();
  }, []);

  const approveWorker = async (workerId) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "users", workerId), {
        verificationStatus: "verified",
      });
      setMessage("Worker approved successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const rejectWorker = async (workerId) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "users", workerId), {
        verificationStatus: "rejected",
      });
      setMessage("Worker rejected successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const changeStage = async (workerId, newStage) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "users", workerId), {
        stage: newStage,
      });
      setMessage("Worker stage updated.");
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
    if (status === "verified") return "#16a34a";
    if (status === "pending") return "#f59e0b";
    if (status === "rejected") return "#dc2626";
    return "#64748b";
  };

  const getStageColor = (stage) => {
    if (stage === "expert") return "#16a34a";
    if (stage === "intermediate") return "#2563eb";
    if (stage === "beginner") return "#f59e0b";
    return "#64748b";
  };

  const filteredWorkers =
    filterStatus === "all"
      ? workers
      : workers.filter((worker) => worker.verificationStatus === filterStatus);

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading worker approvals...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Approve Workers</h1>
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
          <h2>Filter Workers</h2>
          <select
            style={inputStyle}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Workers</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div style={cardStyle}>
          <h2>Worker Applications</h2>

          {filteredWorkers.length === 0 && <p>No workers found.</p>}

          {filteredWorkers.map((worker) => (
            <div
              key={worker.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <p><strong>Name:</strong> {worker.name || "-"}</p>
              <p><strong>Email:</strong> {worker.email || "-"}</p>
              <p><strong>Phone:</strong> {worker.phone || "-"}</p>
              <p><strong>Address:</strong> {worker.address || "-"}</p>
              <p><strong>Education:</strong> {worker.educationLevel || "-"}</p>
              <p><strong>Experience:</strong> {worker.experienceYears || "-"} years</p>
              <p><strong>Skill:</strong> {worker.skillCategory || "-"}</p>

              <p>
                <strong>Verification:</strong>{" "}
                <span
                  style={{
                    color: getStatusColor(worker.verificationStatus),
                    fontWeight: "bold",
                  }}
                >
                  {worker.verificationStatus || "pending"}
                </span>
              </p>

              <p>
                <strong>Stage:</strong>{" "}
                <span
                  style={{
                    color: getStageColor(worker.stage),
                    fontWeight: "bold",
                  }}
                >
                  {worker.stage || "beginner"}
                </span>
              </p>

              <p><strong>Rating:</strong> {worker.rating ?? 0}</p>
              <p><strong>Total Jobs:</strong> {worker.totalJobs ?? 0}</p>
              <p><strong>Total Earnings:</strong> {worker.totalEarnings ?? 0}</p>
              <p><strong>Reports:</strong> {worker.reports ?? 0}</p>

              <div style={{ marginTop: "12px" }}>
                <button
                  style={greenButtonStyle}
                  onClick={() => approveWorker(worker.id)}
                >
                  Approve
                </button>

                <button
                  style={redButtonStyle}
                  onClick={() => rejectWorker(worker.id)}
                >
                  Reject
                </button>
              </div>

              <div style={{ marginTop: "12px" }}>
                <strong>Change Stage:</strong>
                <div>
                  <button
                    style={grayButtonStyle}
                    onClick={() => changeStage(worker.id, "beginner")}
                  >
                    Beginner
                  </button>
                  <button
                    style={grayButtonStyle}
                    onClick={() => changeStage(worker.id, "intermediate")}
                  >
                    Intermediate
                  </button>
                  <button
                    style={grayButtonStyle}
                    onClick={() => changeStage(worker.id, "expert")}
                  >
                    Expert
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}