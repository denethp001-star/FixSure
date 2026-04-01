import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import StatusBadge from "../../components/StatusBadge";
import ReviewCard from "../../components/ReviewCard";

export default function PublicWorkerProfile() {
  const navigate = useNavigate();
  const { workerId } = useParams();

  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
  };

  const avatarStyle = {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "1px solid #cbd5e1",
    marginBottom: "12px",
  };

  const placeholderAvatarStyle = {
    ...avatarStyle,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#e2e8f0",
    color: "#334155",
    fontWeight: "bold",
    fontSize: "28px",
  };

  useEffect(() => {
    const loadProfile = async () => {
      if (!workerId) {
        setMessage("Worker ID not found.");
        setLoading(false);
        return;
      }

      try {
        const workerQuery = query(
          collection(db, "users"),
          where("uid", "==", workerId),
          where("role", "==", "worker")
        );

        const workerSnap = await getDocs(workerQuery);

        if (workerSnap.empty) {
          setMessage("Worker not found.");
          setLoading(false);
          return;
        }

        const workerDoc = workerSnap.docs[0];
        const workerData = {
          id: workerDoc.id,
          ...workerDoc.data(),
        };

        setWorker(workerData);

        const reviewsQuery = query(
          collection(db, "reviews"),
          where("workerId", "==", workerId),
          where("approved", "==", true)
        );

        const reviewsSnap = await getDocs(reviewsQuery);

        const approvedReviews = reviewsSnap.docs
          .map((docItem) => ({
            id: docItem.id,
            ...docItem.data(),
          }))
          .sort((a, b) => {
            const aTime = a.createdAt?.seconds || 0;
            const bTime = b.createdAt?.seconds || 0;
            return bTime - aTime;
          });

        setReviews(approvedReviews);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [workerId]);

  const numericRating = Number(worker?.rating || 0);
  const ratingStars =
    "★".repeat(Math.max(0, Math.min(5, Math.round(numericRating)))) +
    "☆".repeat(5 - Math.max(0, Math.min(5, Math.round(numericRating))));

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading worker profile...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (!worker) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Worker profile not found.</h2>
            {message && <p style={{ color: "red", marginTop: "12px" }}>{message}</p>}
            <button
              style={grayButtonStyle}
              onClick={() => navigate(-1)}
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Worker Public Profile</h1>

          <button
            style={grayButtonStyle}
            onClick={() => navigate(-1)}
          >
            Back
          </button>
        </div>

        <div style={cardStyle}>
          {worker.profilePhoto ? (
            <img
              src={worker.profilePhoto}
              alt={worker.name || "Worker"}
              style={avatarStyle}
            />
          ) : (
            <div style={placeholderAvatarStyle}>
              {(worker.name || "W").charAt(0).toUpperCase()}
            </div>
          )}

          <h2 style={{ marginBottom: "10px" }}>{worker.name || "-"}</h2>

          <p><strong>Email:</strong> {worker.email || "-"}</p>
          <p><strong>Phone:</strong> {worker.phone || "-"}</p>
          <p><strong>Address:</strong> {worker.address || "-"}</p>
          <p><strong>Current Location:</strong> {worker.currentLocation || "-"}</p>
          <p><strong>Education:</strong> {worker.educationLevel || "-"}</p>
          <p><strong>Experience:</strong> {worker.experienceYears || "0"} years</p>
          <p><strong>Skill:</strong> {worker.skillCategory || "-"}</p>

          <p>
            <strong>Verification:</strong>{" "}
            <StatusBadge
              type="verification"
              status={worker.verificationStatus || "pending"}
            />
          </p>

          <p>
            <strong>Stage:</strong>{" "}
            <StatusBadge
              type="stage"
              status={worker.stage || "beginner"}
            />
          </p>

          <p>
            <strong>Rating:</strong> {numericRating.toFixed(1)}{" "}
            <span style={{ color: "#f59e0b" }}>{ratingStars}</span>
          </p>

          <p><strong>Total Jobs:</strong> {worker.totalJobs ?? 0}</p>
          <p><strong>Total Earnings:</strong> {worker.totalEarnings ?? 0}</p>
          <p><strong>Reports:</strong> {worker.reports ?? 0}</p>
        </div>

        <div style={cardStyle}>
          <h2>Approved Reviews</h2>

          {reviews.length === 0 && <p>No approved reviews yet.</p>}

          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
            />
          ))}
        </div>
      </div>
    </div>
  );
}