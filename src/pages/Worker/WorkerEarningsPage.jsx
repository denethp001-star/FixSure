import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function WorkerEarningsPage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "20px",
  };

  const containerStyle = {
    maxWidth: "1000px",
    margin: "0 auto",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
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
          setProfile(userSnap.data());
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
    const unsubscribe = onSnapshot(collection(db, "payments"), (snapshot) => {
      const allPayments = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      const myPayments = allPayments.filter(
        (payment) => payment.workerId === auth.currentUser?.uid
      );

      myPayments.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setPayments(myPayments);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const getPaymentStatusColor = (status) => {
    if (status === "paid") return "#16a34a";
    if (status === "holding") return "#f59e0b";
    if (status === "unpaid") return "#dc2626";
    return "#64748b";
  };

  const totalPaidToWorker = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + Number(payment.workerReceive || 0), 0);

  const totalHoldingForWorker = payments
    .filter((payment) => payment.status === "holding")
    .reduce((sum, payment) => sum + Number(payment.workerReceive || 0), 0);

  const totalCommission = payments.reduce(
    (sum, payment) => sum + Number(payment.commission || 0),
    0
  );

  const totalCompletedPaidJobs = payments.filter(
    (payment) => payment.status === "paid"
  ).length;

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading earnings...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Worker Earnings</h1>
          <p>Welcome {profile?.name || "Worker"}</p>

          <button
            style={grayButtonStyle}
            onClick={() => navigate("/worker")}
          >
            Back to Dashboard
          </button>

          <button
            style={redButtonStyle}
            onClick={logout}
          >
            Logout
          </button>
        </div>

        <div style={cardStyle}>
          <h2>Earnings Summary</h2>
          <p><strong>Total Paid to You:</strong> {totalPaidToWorker}</p>
          <p><strong>Total Holding:</strong> {totalHoldingForWorker}</p>
          <p><strong>Total Platform Commission:</strong> {totalCommission}</p>
          <p><strong>Completed Paid Jobs:</strong> {totalCompletedPaidJobs}</p>
          <p><strong>Total Jobs (Profile):</strong> {profile?.totalJobs ?? 0}</p>
          <p><strong>Total Earnings (Profile):</strong> {profile?.totalEarnings ?? 0}</p>
        </div>

        <div style={cardStyle}>
          <h2>Payment Records</h2>

          {payments.length === 0 && <p>No payment records yet.</p>}

          {payments.map((payment) => (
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
              <p><strong>Client ID:</strong> {payment.clientId || "-"}</p>
              <p><strong>Total Amount:</strong> {payment.amount ?? 0}</p>
              <p><strong>Commission (10%):</strong> {payment.commission ?? 0}</p>
              <p><strong>You Receive:</strong> {payment.workerReceive ?? 0}</p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  style={{
                    color: getPaymentStatusColor(payment.status),
                    fontWeight: "bold",
                  }}
                >
                  {payment.status || "unpaid"}
                </span>
              </p>

              <p><strong>Created At:</strong> {payment.createdAt?.seconds ? new Date(payment.createdAt.seconds * 1000).toLocaleString() : "-"}</p>
              <p><strong>Release At:</strong> {payment.releaseAt || "-"}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}