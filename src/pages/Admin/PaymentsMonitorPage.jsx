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

export default function PaymentsMonitorPage() {
  const navigate = useNavigate();

  const [adminProfile, setAdminProfile] = useState(null);
  const [payments, setPayments] = useState([]);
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
    const unsubPayments = onSnapshot(collection(db, "payments"), (snapshot) => {
      const allPayments = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      allPayments.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setPayments(allPayments);
    });

    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const allUsers = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setUsers(allUsers);
    });

    return () => {
      unsubPayments();
      unsubUsers();
    };
  }, []);

  const getUserName = (uid) => {
    const found = users.find((u) => u.uid === uid);
    return found?.name || uid || "-";
  };

  const releasePayment = async (payment) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "payments", payment.id), {
        status: "paid",
      });

      const workerUser = users.find((u) => u.uid === payment.workerId);

      if (workerUser) {
        const currentEarnings = Number(workerUser.totalEarnings || 0);
        const currentJobs = Number(workerUser.totalJobs || 0);

        await updateDoc(doc(db, "users", workerUser.id), {
          totalEarnings: currentEarnings + Number(payment.workerReceive || 0),
          totalJobs: currentJobs + 1,
        });
      }

      setMessage("Payment released successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const markHolding = async (paymentId) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "payments", paymentId), {
        status: "holding",
      });
      setMessage("Payment set to holding.");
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
    if (status === "paid") return "#16a34a";
    if (status === "holding") return "#f59e0b";
    if (status === "unpaid") return "#dc2626";
    return "#64748b";
  };

  const filteredPayments =
    filterStatus === "all"
      ? payments
      : payments.filter((payment) => payment.status === filterStatus);

  const totalCommission = payments.reduce(
    (sum, payment) => sum + Number(payment.commission || 0),
    0
  );

  const totalHolding = payments
    .filter((payment) => payment.status === "holding")
    .reduce((sum, payment) => sum + Number(payment.workerReceive || 0), 0);

  const totalPaid = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + Number(payment.workerReceive || 0), 0);

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading payments monitor...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Payments Monitor</h1>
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
          <h2>Payment Summary</h2>
          <p><strong>Total Platform Commission:</strong> {totalCommission}</p>
          <p><strong>Total Holding to Workers:</strong> {totalHolding}</p>
          <p><strong>Total Paid to Workers:</strong> {totalPaid}</p>
        </div>

        <div style={cardStyle}>
          <h2>Filter Payments</h2>
          <select
            style={inputStyle}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Payments</option>
            <option value="unpaid">Unpaid</option>
            <option value="holding">Holding</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        <div style={cardStyle}>
          <h2>All Payments</h2>

          {filteredPayments.length === 0 && <p>No payments found.</p>}

          {filteredPayments.map((payment) => (
            <div
              key={payment.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <p><strong>Job ID:</strong> {payment.jobId || "-"}</p>
              <p><strong>Client:</strong> {getUserName(payment.clientId)}</p>
              <p><strong>Worker:</strong> {getUserName(payment.workerId)}</p>
              <p><strong>Total Amount:</strong> {payment.amount ?? 0}</p>
              <p><strong>Commission (10%):</strong> {payment.commission ?? 0}</p>
              <p><strong>Worker Receives:</strong> {payment.workerReceive ?? 0}</p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  style={{
                    color: getStatusColor(payment.status || "unpaid"),
                    fontWeight: "bold",
                  }}
                >
                  {payment.status || "unpaid"}
                </span>
              </p>

              <p><strong>Release At:</strong> {payment.releaseAt || "-"}</p>

              <p>
                <strong>Created At:</strong>{" "}
                {payment.createdAt?.seconds
                  ? new Date(payment.createdAt.seconds * 1000).toLocaleString()
                  : "-"}
              </p>

              {payment.status === "unpaid" && (
                <button
                  style={grayButtonStyle}
                  onClick={() => markHolding(payment.id)}
                >
                  Move to Holding
                </button>
              )}

              {payment.status === "holding" && (
                <button
                  style={greenButtonStyle}
                  onClick={() => releasePayment(payment)}
                >
                  Release Payment
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}